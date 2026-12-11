-- Preserve all historical orders. No historical receipt, entitlement or revenue is invented.
CREATE TABLE pricing_plans (
    code VARCHAR(30) PRIMARY KEY CHECK (code IN ('FREE','BASIC','PREMIUM')),
    version BIGINT NOT NULL DEFAULT 1,
    configuration JSONB NOT NULL CHECK (jsonb_typeof(configuration)='object'),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE pricing_plan_versions (
    id UUID PRIMARY KEY,
    plan_code VARCHAR(30) NOT NULL REFERENCES pricing_plans(code),
    version BIGINT NOT NULL,
    configuration JSONB NOT NULL,
    actor_id UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(plan_code,version)
);
INSERT INTO pricing_plans(code,configuration) VALUES
('FREE','{"code":"FREE","name":"Free","badge":"Dùng thử miễn phí","subtitle":"Dành cho các cặp đôi muốn trải nghiệm trình thiết kế và tạo thiệp nhanh chóng.","priceVnd":0,"originalPriceVnd":0,"storageDuration":"6 tháng","maxPhotos":10,"maxInvitations":1,"maxViews":300,"templateAccess":"Các mẫu Miễn phí trong kho thiệp","isPopular":false,"removeWatermark":false,"customMusic":false,"giftQrEnabled":false,"rsvpExport":false,"validMonths":6,"active":true,"features":["Trình thiết kế thiệp trực quan, dễ dùng trên điện thoại","Đổi mẫu tự do không cần nhập lại thông tin","Thư viện nhạc nền đám cưới phổ biến","Hiển thị đếm ngược, lịch trình & bản đồ Google Maps","Gửi link hoặc mã QR qua Zalo, Messenger không giới hạn"]}'),
('BASIC','{"code":"BASIC","name":"Basic","badge":"Lựa chọn phổ biến nhất","subtitle":"Phù hợp cho hầu hết các cặp đôi muốn thiệp cưới chỉn chu, quản lý RSVP & mừng cưới.","priceVnd":199000,"originalPriceVnd":0,"storageDuration":"2 năm","maxPhotos":50,"maxInvitations":3,"maxViews":10000,"templateAccess":"Mẫu Miễn phí + Mẫu Basic","isPopular":true,"removeWatermark":true,"customMusic":false,"giftQrEnabled":true,"rsvpExport":true,"validMonths":24,"active":true,"features":["Bao gồm toàn bộ tính năng gói Free","Xóa hoàn toàn dòng chữ watermark chân trang","Hộp mừng cưới tinh tế (Tự động tạo mã VietQR ngân hàng)","Sổ lưu bút lời chúc & xác nhận tham dự (RSVP) trực tuyến","Thống kê chi tiết số khách đi / vắng để chốt bàn tiệc","Hỗ trợ hiển thị song ngữ song song (Việt - Anh / Hoa / Hàn...)"]}'),
('PREMIUM','{"code":"PREMIUM","name":"Premium","badge":"Cao cấp & Toàn diện","subtitle":"Giải pháp đặc biệt với toàn bộ 188+ mẫu độc quyền và cá nhân hóa tên từng vị khách mời.","priceVnd":299000,"originalPriceVnd":0,"storageDuration":"5 năm","maxPhotos":100,"maxInvitations":5,"maxViews":50000,"templateAccess":"Mở khóa TẤT CẢ 188+ mẫu thiết kế độc quyền","isPopular":false,"removeWatermark":true,"customMusic":true,"giftQrEnabled":true,"rsvpExport":true,"validMonths":60,"active":true,"features":["Bao gồm toàn bộ tính năng gói Basic","Mỗi khách mời 1 đường dẫn riêng, tự động in tên & vai vế lên phong bì","Theo dõi trạng thái khách đã mở xem thiệp bao nhiêu lần","Tải lên nhạc nền kỷ niệm riêng & font chữ tùy chỉnh","Đầy đủ hiệu ứng mở màn: Phong bì 3D, Cửa trượt Hỷ, Photobooth, Điện ảnh","Đội ngũ hỗ trợ chỉnh sửa 1-1 phản hồi dưới 1 phút"]}');
INSERT INTO pricing_plan_versions(id,plan_code,version,configuration)
SELECT md5('lovea-plan-v1-'||code)::uuid,code,version,configuration FROM pricing_plans;

ALTER TABLE pricing_orders ADD COLUMN plan_version_id UUID REFERENCES pricing_plan_versions(id);
ALTER TABLE pricing_orders ADD COLUMN plan_snapshot JSONB;
ALTER TABLE pricing_orders ADD COLUMN receiver_snapshot JSONB;
ALTER TABLE pricing_orders ADD COLUMN paid_at TIMESTAMPTZ;
ALTER TABLE pricing_orders ADD COLUMN refunded_amount_vnd NUMERIC(12,0) NOT NULL DEFAULT 0 CHECK(refunded_amount_vnd>=0 AND refunded_amount_vnd<=amount_vnd);
ALTER TABLE pricing_orders ADD COLUMN version BIGINT NOT NULL DEFAULT 0;
CREATE INDEX idx_pricing_orders_status_created ON pricing_orders(payment_status,created_at DESC);

CREATE TABLE commerce_evidence_refs (
    transaction_ref VARCHAR(120) PRIMARY KEY,
    kind VARCHAR(20) NOT NULL CHECK(kind IN ('PAYMENT','REFUND')),
    resource_id UUID NOT NULL
);
CREATE TABLE order_payments (
    id UUID PRIMARY KEY,
    order_id UUID NOT NULL UNIQUE REFERENCES pricing_orders(id),
    transaction_ref VARCHAR(120) NOT NULL UNIQUE REFERENCES commerce_evidence_refs(transaction_ref),
    amount_vnd NUMERIC(12,0) NOT NULL CHECK(amount_vnd>0),
    fee_vnd NUMERIC(12,0) NOT NULL DEFAULT 0 CHECK(fee_vnd>=0 AND fee_vnd<=amount_vnd),
    receiver_account VARCHAR(50) NOT NULL,
    evidence VARCHAR(1000) NOT NULL,
    reason VARCHAR(500) NOT NULL,
    channel VARCHAR(20) NOT NULL CHECK(channel IN ('MANUAL_BANK','SEPAY_AUTO')),
    actor_id UUID REFERENCES users(id),
    paid_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE order_refunds (
    id UUID PRIMARY KEY,
    order_id UUID NOT NULL REFERENCES pricing_orders(id),
    transaction_ref VARCHAR(120) NOT NULL UNIQUE REFERENCES commerce_evidence_refs(transaction_ref),
    amount_vnd NUMERIC(12,0) NOT NULL CHECK(amount_vnd>0),
    evidence VARCHAR(1000) NOT NULL,
    reason VARCHAR(500) NOT NULL,
    actor_id UUID NOT NULL REFERENCES users(id),
    refunded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_order_refunds_order ON order_refunds(order_id);
CREATE TABLE entitlement_grants (
    id UUID PRIMARY KEY,
    order_id UUID NOT NULL UNIQUE REFERENCES pricing_orders(id),
    user_id UUID NOT NULL REFERENCES users(id),
    invitation_id UUID REFERENCES wedding_invitations(id) ON DELETE SET NULL,
    plan_code VARCHAR(30) NOT NULL,
    benefits JSONB NOT NULL,
    granted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ
);
CREATE INDEX idx_entitlement_grants_user ON entitlement_grants(user_id,expires_at);
CREATE TABLE operating_expenses (
    id UUID PRIMARY KEY,
    request_id UUID NOT NULL UNIQUE,
    request_hash VARCHAR(64) NOT NULL,
    title VARCHAR(200) NOT NULL,
    category VARCHAR(30) NOT NULL CHECK(category IN ('INFRASTRUCTURE','DOMAIN_EMAIL','MARKETING','LICENSE_MEDIA','OTHER')),
    amount_vnd NUMERIC(12,0) NOT NULL CHECK(amount_vnd>0),
    occurred_on DATE NOT NULL,
    status VARCHAR(20) NOT NULL CHECK(status IN ('SCHEDULED','PAID','VOIDED')),
    note VARCHAR(1000) NOT NULL DEFAULT '',
    evidence VARCHAR(1000) NOT NULL DEFAULT '',
    actor_id UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    voided_at TIMESTAMPTZ,
    reversal_reason VARCHAR(500)
);
CREATE TABLE capital_fundings (
    id UUID PRIMARY KEY,
    request_id UUID NOT NULL UNIQUE,
    request_hash VARCHAR(64) NOT NULL,
    title VARCHAR(200) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK(type IN ('CAPITAL_IN','CAPITAL_RETURN')),
    amount_vnd NUMERIC(12,0) NOT NULL CHECK(amount_vnd>0),
    occurred_on DATE NOT NULL,
    source VARCHAR(200) NOT NULL,
    note VARCHAR(1000) NOT NULL DEFAULT '',
    evidence VARCHAR(1000) NOT NULL,
    actor_id UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    voided_at TIMESTAMPTZ,
    reversal_reason VARCHAR(500)
);
CREATE TABLE finance_ledger (
    id UUID PRIMARY KEY,
    source_id UUID NOT NULL,
    order_id UUID REFERENCES pricing_orders(id),
    type VARCHAR(30) NOT NULL CHECK(type IN ('REVENUE','REFUND','PAYMENT_FEE','EXPENSE','CAPITAL_IN','CAPITAL_RETURN','REVERSAL')),
    label VARCHAR(300) NOT NULL,
    amount_vnd NUMERIC(12,0) NOT NULL CHECK(amount_vnd>0),
    cash_direction SMALLINT NOT NULL CHECK(cash_direction IN (-1,1)),
    reference VARCHAR(120) NOT NULL,
    reverses_id UUID UNIQUE REFERENCES finance_ledger(id),
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(source_id,type)
);
CREATE INDEX idx_finance_ledger_created ON finance_ledger(created_at DESC);
CREATE TABLE platform_settings (
    id SMALLINT PRIMARY KEY CHECK(id=1),
    version BIGINT NOT NULL DEFAULT 1,
    general JSONB NOT NULL,
    payments JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO platform_settings(id,general,payments) VALUES (1,
'{"brandName":"Lovea","tagline":"","publicDomain":"","supportPhone":"","supportEmail":"","zaloOaUrl":"","freeWatermarkText":"Tạo bởi Lovea","maintenanceMode":false}',
'{"bankName":"","bankBin":"","accountNumber":"","accountHolder":"","transferPrefix":"TC","sepayEnabled":false,"webhookUrl":"","gatewayFeePercent":0,"refundWindowDays":7}');
CREATE TABLE sepay_webhook_events (
    transaction_id BIGINT PRIMARY KEY CHECK(transaction_id>0),
    payload_hash VARCHAR(64) NOT NULL,
    bank_reference VARCHAR(120) NOT NULL,
    order_id UUID REFERENCES pricing_orders(id),
    amount_vnd NUMERIC(12,0) NOT NULL,
    outcome VARCHAR(30) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
-- Applications correct financial history by new postings; never overwrite posted evidence.
CREATE FUNCTION reject_commerce_history_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Posted commerce history is immutable'; END;
$$;
CREATE TRIGGER immutable_plan_versions BEFORE UPDATE OR DELETE ON pricing_plan_versions FOR EACH ROW EXECUTE FUNCTION reject_commerce_history_mutation();
CREATE TRIGGER immutable_order_payments BEFORE UPDATE OR DELETE ON order_payments FOR EACH ROW EXECUTE FUNCTION reject_commerce_history_mutation();
CREATE TRIGGER immutable_order_refunds BEFORE UPDATE OR DELETE ON order_refunds FOR EACH ROW EXECUTE FUNCTION reject_commerce_history_mutation();
CREATE TRIGGER immutable_finance_ledger BEFORE UPDATE OR DELETE ON finance_ledger FOR EACH ROW EXECUTE FUNCTION reject_commerce_history_mutation();
CREATE TRIGGER immutable_webhook_events BEFORE UPDATE OR DELETE ON sepay_webhook_events FOR EACH ROW EXECUTE FUNCTION reject_commerce_history_mutation();
CREATE FUNCTION reject_order_terms_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.amount_vnd IS DISTINCT FROM OLD.amount_vnd OR NEW.plan_code IS DISTINCT FROM OLD.plan_code
       OR NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.plan_snapshot IS DISTINCT FROM OLD.plan_snapshot
       OR NEW.plan_version_id IS DISTINCT FROM OLD.plan_version_id
       OR (OLD.receiver_snapshot IS NOT NULL AND OLD.receiver_snapshot <> '{}'::jsonb
           AND NEW.receiver_snapshot IS DISTINCT FROM OLD.receiver_snapshot) THEN
        RAISE EXCEPTION 'Purchased order terms are immutable';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER immutable_order_terms BEFORE UPDATE ON pricing_orders FOR EACH ROW EXECUTE FUNCTION reject_order_terms_mutation();
