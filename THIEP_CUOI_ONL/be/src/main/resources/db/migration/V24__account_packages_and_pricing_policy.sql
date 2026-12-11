-- Additive commercial rollout. Historical orders, versions and purchased benefits stay untouched.
ALTER TABLE pricing_plans DROP CONSTRAINT pricing_plans_code_check;
ALTER TABLE pricing_plans ADD CONSTRAINT pricing_plans_code_check CHECK(code IN ('FREE','BASIC','VIP','PREMIUM'));

ALTER TABLE entitlement_grants ALTER COLUMN order_id DROP NOT NULL;
ALTER TABLE entitlement_grants ADD COLUMN status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'
    CHECK(status IN ('ACTIVE','EXPIRED','SUSPENDED','REVOKED','LEGACY_REVIEW_REQUIRED'));
ALTER TABLE entitlement_grants ADD COLUMN activated_at TIMESTAMPTZ;
ALTER TABLE entitlement_grants ADD COLUMN purchased_at TIMESTAMPTZ;
ALTER TABLE entitlement_grants ADD COLUMN first_published_at TIMESTAMPTZ;
ALTER TABLE entitlement_grants ADD COLUMN previous_grant_id UUID REFERENCES entitlement_grants(id);
ALTER TABLE entitlement_grants ADD COLUMN plan_version_id UUID REFERENCES pricing_plan_versions(id);
ALTER TABLE entitlement_grants ADD COLUMN price_snapshot NUMERIC(12,0);
ALTER TABLE entitlement_grants ADD COLUMN legacy_terms BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE users ADD COLUMN current_entitlement_id UUID REFERENCES entitlement_grants(id);
ALTER TABLE users ADD COLUMN first_free_published_at TIMESTAMPTZ;
ALTER TABLE wedding_invitations ADD COLUMN entitlement_grant_id UUID REFERENCES entitlement_grants(id);
CREATE UNIQUE INDEX unique_initial_free_package ON entitlement_grants(user_id)
    WHERE order_id IS NULL AND plan_code='FREE' AND previous_grant_id IS NULL;
CREATE INDEX idx_entitlement_grants_lifecycle ON entitlement_grants(status,expires_at);
UPDATE entitlement_grants SET activated_at=granted_at;

ALTER TABLE pricing_orders ADD COLUMN expires_at TIMESTAMPTZ;
ALTER TABLE pricing_orders ADD COLUMN source_grant_id UUID REFERENCES entitlement_grants(id);
ALTER TABLE pricing_orders ADD COLUMN previous_plan VARCHAR(30);
ALTER TABLE pricing_orders ADD COLUMN order_type VARCHAR(30) NOT NULL DEFAULT 'PURCHASE';
ALTER TABLE pricing_orders ADD COLUMN currency VARCHAR(3) NOT NULL DEFAULT 'VND';
ALTER TABLE pricing_orders ADD COLUMN original_amount_vnd NUMERIC(12,0);
ALTER TABLE pricing_orders ADD COLUMN upgrade_amount_vnd NUMERIC(12,0);
CREATE INDEX idx_pricing_orders_pending_expiry ON pricing_orders(expires_at) WHERE payment_status='PENDING';

-- Retain the historical Premium definition and all its immutable versions; only retire new sales.
UPDATE pricing_plans SET configuration=configuration||'{"active":false,"legacy":true}'::jsonb,
    version=version+1,updated_at=CURRENT_TIMESTAMP WHERE code='PREMIUM';
INSERT INTO pricing_plan_versions(id,plan_code,version,configuration)
SELECT md5('lovea-retired-premium-v'||version)::uuid,code,version,configuration FROM pricing_plans WHERE code='PREMIUM';

WITH policy AS (
 SELECT code, price,quota,guests,unit,duration,sort,label,subtitle,cta,recommended,public_features
 FROM (VALUES
 ('FREE',0,1,20,'HOURS',72,0,'Free','Khởi đầu câu chuyện của bạn.','Tạo thiệp miễn phí',false,
  '["Tất cả mẫu thiệp","1 thiệp cưới online","Sử dụng trong 3 ngày","Tối đa 20 khách mời","Chỉnh sửa không giới hạn","Logo nhỏ Lovea trên thiệp"]'::jsonb),
 ('BASIC',149000,2,NULL,'CALENDAR_YEARS',2,1,'Basic','Trọn vẹn ngày trọng đại.','Chọn gói Basic',true,
  '["Tất cả mẫu thiệp","2 thiệp cưới online","Sử dụng trong 2 năm","Không giới hạn khách mời","Quản lý khách mời và tải ảnh","Không có logo Lovea"]'::jsonb),
 ('VIP',259000,3,NULL,'UNLIMITED',NULL,2,'VIP','Trải nghiệm cưới hoàn hảo.','Chọn gói VIP',false,
  '["Toàn bộ quyền lợi Basic","3 thiệp cưới online","Thời hạn không giới hạn","Link riêng từng khách mời","Cá nhân hóa nâng cao","Hỗ trợ kỹ thuật"]'::jsonb)
 ) AS p(code,price,quota,guests,unit,duration,sort,label,subtitle,cta,recommended,public_features)
), configs AS (
 SELECT code,jsonb_build_object(
   'policyVersion',2,'code',code,'name',label,'priceVnd',price,'originalPriceVnd',0,
   'currency','VND','billingType','ONE_TIME','active',true,'displayOrder',sort,
   'subtitle',subtitle,'cta',cta,'recommended',recommended,'isPopular',false,
   'publicFeatures',public_features,'maxInvitations',quota,'maxGuests',guests,
   'durationUnit',unit,'durationValue',duration,
   'storageDuration',CASE code WHEN 'FREE' THEN '3 ngày' WHEN 'BASIC' THEN '2 năm' ELSE 'Không giới hạn' END,
   'removeWatermark',code<>'FREE','showBrandLogo',code='FREE',
   'features',jsonb_build_object(
      'invitation.create',true,'invitation.publish',true,'template.all',true,'template.switch',true,
      'invitation.edit',true,'invitation.preview',true,'invitation.autosave',true,
      'invitation.animation.cover',true,'invitation.animation.content',true,
      'media.photo.bulk-replace',true,'media.album',true,'media.music',true,'media.video',true,'maps.google',true,
      'guest.create',true,'analytics.rsvp.basic',true,
      'invitation.export.image',code<>'FREE','invitation.slug.custom',code<>'FREE',
      'guest.import.excel',code<>'FREE','guest.export.excel',code<>'FREE','analytics.view.basic',code<>'FREE',
      'version.history',code<>'FREE','version.history.advanced',code='VIP','version.restore',code='VIP',
      'guest.link.personal',code='VIP','guest.link.bulk',code='VIP','guest.personalization.advanced',code='VIP',
      'invitation.customization.advanced',code='VIP','analytics.view.advanced',code='VIP',
      'analytics.rsvp.advanced',code='VIP','support.ticket.create',code='VIP')) configuration
 FROM policy
)
INSERT INTO pricing_plans(code,version,configuration) SELECT code,1,configuration FROM configs
ON CONFLICT(code) DO UPDATE SET version=pricing_plans.version+1,
 configuration=EXCLUDED.configuration,updated_at=CURRENT_TIMESTAMP;
INSERT INTO pricing_plan_versions(id,plan_code,version,configuration)
SELECT md5('lovea-policy2-'||code||'-'||version)::uuid,code,version,configuration
FROM pricing_plans WHERE code IN ('FREE','BASIC','VIP');

-- First publication known from existing records is retained, never reset by later deletes.
UPDATE users u SET first_free_published_at=t.first_published
FROM (SELECT user_id,min(published_at) first_published FROM wedding_invitations
      WHERE published_at IS NOT NULL GROUP BY user_id) t WHERE u.id=t.user_id;

CREATE TABLE support_tickets (
 id UUID PRIMARY KEY,user_id UUID NOT NULL REFERENCES users(id),
 subject VARCHAR(180) NOT NULL,body VARCHAR(6000) NOT NULL,
 status VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN','IN_PROGRESS','RESOLVED')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_support_tickets_user ON support_tickets(user_id,created_at DESC);

CREATE TABLE package_adjustments (
 id UUID PRIMARY KEY,user_id UUID NOT NULL REFERENCES users(id),actor_id UUID NOT NULL REFERENCES users(id),
 action VARCHAR(30) NOT NULL,reason VARCHAR(500) NOT NULL,previous_grant_id UUID REFERENCES entitlement_grants(id),
 next_grant_id UUID REFERENCES entitlement_grants(id),snapshot JSONB NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TRIGGER immutable_package_adjustments BEFORE UPDATE OR DELETE ON package_adjustments
 FOR EACH ROW EXECUTE FUNCTION reject_commerce_history_mutation();

CREATE FUNCTION protect_package_terms() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.order_id IS DISTINCT FROM OLD.order_id
 OR NEW.plan_code IS DISTINCT FROM OLD.plan_code OR NEW.benefits IS DISTINCT FROM OLD.benefits
 OR NEW.price_snapshot IS DISTINCT FROM OLD.price_snapshot OR NEW.plan_version_id IS DISTINCT FROM OLD.plan_version_id THEN
   RAISE EXCEPTION 'Package commercial terms are immutable';
 END IF;
 IF OLD.first_published_at IS NOT NULL AND NEW.first_published_at IS DISTINCT FROM OLD.first_published_at THEN
   RAISE EXCEPTION 'First publication cannot be reset';
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER immutable_package_terms BEFORE UPDATE ON entitlement_grants FOR EACH ROW EXECUTE FUNCTION protect_package_terms();
CREATE FUNCTION protect_account_trial() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF OLD.first_free_published_at IS NOT NULL AND NEW.first_free_published_at IS DISTINCT FROM OLD.first_free_published_at THEN
  RAISE EXCEPTION 'Free first publication cannot be reset';
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER persistent_account_trial BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION protect_account_trial();
