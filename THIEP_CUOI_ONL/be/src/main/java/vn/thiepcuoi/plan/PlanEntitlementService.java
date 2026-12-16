package vn.thiepcuoi.plan;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.scheduling.annotation.Scheduled;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.sql.Timestamp;
import java.time.*;
import java.util.*;

/** Account packages use existing immutable grant benefits, never mutable user plan labels. */
@Service
public class PlanEntitlementService {
    public static final Set<String> FEATURE_KEYS=Set.of(
        "invitation.create","invitation.publish","template.all","template.switch","invitation.edit","invitation.preview",
        "invitation.autosave","invitation.animation.cover","invitation.animation.content","media.photo.bulk-replace",
        "media.album","media.music","media.music.external","media.video","maps.google","guest.create","analytics.rsvp.basic",
        "invitation.export.image","invitation.slug.custom","guest.import.excel","guest.export.excel","analytics.view.basic",
        "version.history","version.history.advanced","version.restore","guest.link.personal","guest.link.bulk",
        "guest.personalization.advanced","invitation.customization.advanced","analytics.view.advanced","analytics.rsvp.advanced","support.ticket.create");
    private static final Set<String> UNIVERSAL=Set.of("invitation.create","invitation.publish","template.all","template.switch",
        "invitation.edit","invitation.preview","invitation.autosave","invitation.animation.cover","invitation.animation.content",
        "media.photo.bulk-replace","media.album","media.music","media.video","maps.google","guest.create","analytics.rsvp.basic");
    private static final Set<String> PAID=Set.of("invitation.export.image","invitation.slug.custom","guest.import.excel","guest.export.excel","analytics.view.basic","version.history");
    private static final ZoneId CALENDAR_ZONE=ZoneId.of("Asia/Ho_Chi_Minh");
    private static final long MAX_DRAFT_STORAGE_BYTES=512L*1024*1024;
    private static final long DRAFT_SNAPSHOT_RESERVE_BYTES=64L*1024;
    private static final int MAX_UNPUBLISHED_DRAFTS=200;
    private final JdbcTemplate jdbc;
    private final ObjectMapper json;
    private final Clock clock;
    public PlanEntitlementService(JdbcTemplate jdbc,ObjectMapper json,Clock clock) {this.jdbc=jdbc;this.json=json;this.clock=clock;}
    private Map<String,Object> parse(String value) {return json.readValue(value,new TypeReference<LinkedHashMap<String,Object>>(){});}
    private String encode(Object value) {return json.writeValueAsString(value);}
    private static PlanFeatureException fail(int status,String code,String message) {return new PlanFeatureException(status,code,message);}
    private static Instant instant(Object value) {return value==null?null:value instanceof Timestamp t?t.toInstant():value instanceof Instant i?i:Instant.parse(value.toString());}
    private static UUID uuid(Object value) {return value==null?null:UUID.fromString(value.toString());}
    private static int integer(Object value,int fallback) {return value instanceof Number n?n.intValue():fallback;}
    private static BigDecimal money(Object value) {return value instanceof BigDecimal b?b:new BigDecimal(Objects.toString(value,"0"));}
    private Map<String,Object> lockedUser(UUID user) {
        if(user==null)throw fail(401,"AUTHENTICATION_REQUIRED","Vui lòng đăng nhập.");
        var rows=jdbc.queryForList("SELECT id,plan_tier,current_entitlement_id,first_free_published_at,account_status FROM users WHERE id=? FOR UPDATE",user);
        if(rows.isEmpty())throw fail(401,"AUTHENTICATION_REQUIRED","Vui lòng đăng nhập lại.");
        var row=rows.getFirst();if(!"ACTIVE".equals(row.get("account_status")))throw fail(403,"ACCOUNT_UNAVAILABLE","Tài khoản hiện không thể thực hiện thao tác này.");return row;
    }
    private Map<String,Object> configured(String code) {
        var rows=jdbc.query("SELECT (configuration||jsonb_build_object('version',version))::text FROM pricing_plans WHERE code=?",(r,n)->parse(r.getString(1)),code);
        if(rows.isEmpty())throw fail(422,"INVALID_PLAN","Không tìm thấy cấu hình dịch vụ.");return rows.getFirst();
    }
    private Map<String,Object> grant(UUID id) {
        var rows=jdbc.queryForList("SELECT * FROM entitlement_grants WHERE id=?",id);
        if(rows.isEmpty())throw fail(409,"PACKAGE_REVIEW_REQUIRED","Thông tin dịch vụ cần được kiểm tra.");return rows.getFirst();
    }
    private UUID initialize(UUID user,Map<String,Object> account) {
        var grants=jdbc.queryForList("SELECT id FROM entitlement_grants WHERE user_id=? ORDER BY (status='ACTIVE' AND (expires_at IS NULL OR expires_at>?)) DESC,CASE plan_code WHEN 'VIP' THEN 3 WHEN 'PREMIUM' THEN 3 WHEN 'BASIC' THEN 2 ELSE 1 END DESC,granted_at DESC,id LIMIT 1",user,Timestamp.from(clock.instant()));
        if(!grants.isEmpty())return uuid(grants.getFirst().get("id"));
        String code=Objects.toString(account.get("plan_tier"),"FREE");boolean legacy=!"FREE".equals(code);
        Map<String,Object> benefits;
        if(legacy) {
            var historical=jdbc.query("SELECT configuration::text FROM pricing_plan_versions WHERE plan_code=? ORDER BY version LIMIT 1",(r,n)->parse(r.getString(1)),code);
            benefits=historical.isEmpty()?new LinkedHashMap<>(Map.of("code",code,"maxInvitations",1)):historical.getFirst();
            benefits.put("legacyTermsUnverified",true);
        } else benefits=configured("FREE");
        UUID id=UUID.randomUUID();Instant first=instant(account.get("first_free_published_at"));
        Instant expiry=!legacy&&first!=null?first.plus(Duration.ofHours(integer(benefits.get("durationValue"),72))):null;
        jdbc.update("INSERT INTO entitlement_grants(id,user_id,plan_code,benefits,status,activated_at,first_published_at,expires_at,legacy_terms) VALUES(?,?,?,?::jsonb,?,?,?,?,?)",
            id,user,code,encode(benefits),legacy?"LEGACY_REVIEW_REQUIRED":"ACTIVE",Timestamp.from(clock.instant()),first==null?null:Timestamp.from(first),expiry==null?null:Timestamp.from(expiry),legacy);
        return id;
    }
    @Transactional
    public Map<String,Object> current(UUID user) {
        var account=lockedUser(user);UUID id=uuid(account.get("current_entitlement_id"));
        if(id==null) {id=initialize(user,account);jdbc.update("UPDATE users SET current_entitlement_id=? WHERE id=?",id,user);}
        var row=grant(id);Map<String,Object> benefits=parse(row.get("benefits").toString());
        var result=new LinkedHashMap<>(benefits);String code=Objects.toString(row.get("plan_code"));
        Instant expiry=instant(row.get("expires_at"));String status=Objects.toString(row.get("status"),"ACTIVE");
        if("ACTIVE".equals(status)&&expiry!=null&&!expiry.isAfter(clock.instant()))status="EXPIRED";
        result.put("code",code);result.put("grantId",id.toString());result.put("status",status);
        result.put("expiresAt",expiry);result.put("activatedAt",instant(row.get("activated_at")));
        result.put("firstPublishedAt",instant(account.get("first_free_published_at")));
        result.put("legacyTerms",Boolean.TRUE.equals(row.get("legacy_terms")));
        result.put("planVersion",benefits.getOrDefault("version",benefits.getOrDefault("planVersion",1)));
        result.put("maxInvitations",integer(benefits.get("maxInvitations"),"FREE".equals(code)?1:1));
        result.put("maxGuests",benefits.containsKey("maxGuests")?benefits.get("maxGuests"):"FREE".equals(code)?20:null);
        result.put("features",permissions(benefits,code));
        boolean remove=Boolean.TRUE.equals(benefits.get("removeWatermark"));
        result.put("removeWatermark",remove);result.put("showBrandLogo",!remove);return result;
    }
    Map<String,Boolean> permissions(Map<String,Object> benefits,String code) {
        var result=new LinkedHashMap<String,Boolean>();for(String key:FEATURE_KEYS)result.put(key,false);
        if(benefits.get("features") instanceof Map<?,?> featureMap) {
            for(String key:FEATURE_KEYS)result.put(key,Boolean.TRUE.equals(featureMap.get(key)));
        } else {
            // Explicit compatibility for stored legacy contracts; never substitute the new sale quota/duration.
            for(String key:UNIVERSAL)result.put(key,true);
            if(!"FREE".equals(code))for(String key:PAID)result.put(key,true);
            if(Set.of("VIP","PREMIUM").contains(code))for(String key:FEATURE_KEYS)result.put(key,true);
            if(Boolean.TRUE.equals(benefits.get("legacyTermsUnverified")))for(String key:FEATURE_KEYS)if(!UNIVERSAL.contains(key))result.put(key,false);
        }
        // New capability projection does not rewrite immutable purchased benefits.
        // Old VIP contracts inherit it; an explicit denial is respected.
        Object explicit = benefits.get("features") instanceof Map<?,?> map ? map.get("media.music.external") : null;
        result.put("media.music.external",Set.of("VIP","PREMIUM").contains(code)
            && !Boolean.TRUE.equals(benefits.get("legacyTermsUnverified")) && !Boolean.FALSE.equals(explicit));
        return result;
    }
    private void active(Map<String,Object> plan) {
        if("EXPIRED".equals(plan.get("status")))throw fail(403,"PACKAGE_EXPIRED","Dịch vụ đã hết hạn. Dữ liệu của bạn vẫn được lưu giữ.");
        if(!"ACTIVE".equals(plan.get("status")))throw fail(403,"PACKAGE_REVIEW_REQUIRED","Dịch vụ cần được chủ sở hữu kiểm tra trước khi sử dụng thêm quyền lợi.");
    }
    @Transactional
    public Map<String,Object> account(UUID user) {
        var plan=current(user);long used=Objects.requireNonNull(jdbc.queryForObject("SELECT count(*) FROM wedding_invitations WHERE user_id=? AND is_published=true",Long.class,user));
        int limit=integer(plan.get("maxInvitations"),1);var value=new LinkedHashMap<String,Object>();
        value.put("planCode",plan.get("code"));value.put("name",plan.getOrDefault("name",plan.get("code")));
        for(String key:List.of("status","activatedAt","firstPublishedAt","expiresAt","legacyTerms"))value.put(key,plan.get(key));
        value.put("usage",Map.of("invitations",used,"maxInvitations",limit,"remainingInvitations",Math.max(0,limit-used)));
        var limits=new LinkedHashMap<String,Object>();limits.put("maxGuests",plan.get("maxGuests"));limits.put("storageDuration",plan.get("storageDuration"));limits.put("durationUnit",plan.get("durationUnit"));value.put("limits",limits);
        var features=new LinkedHashMap<String,Object>();Map<?,?> raw=(Map<?,?>)plan.get("features");
        for(String key:FEATURE_KEYS)features.put(key,"ACTIVE".equals(plan.get("status"))&&Boolean.TRUE.equals(raw.get(key)));
        value.put("features",features);return value;
    }
    @Transactional
    public void requireFeature(UUID user,String feature) {
        if(!FEATURE_KEYS.contains(feature))throw fail(422,"UNKNOWN_FEATURE","Quyền sử dụng chưa được hệ thống hỗ trợ.");
        var plan=current(user);active(plan);
        if(!Boolean.TRUE.equals(((Map<?,?>)plan.get("features")).get(feature)))throw fail(403,"PLAN_FEATURE_REQUIRED","Tính năng này chưa có trong quyền lợi dịch vụ hiện tại.");
    }
    @Transactional
    public void requireCreate(UUID user) {
        active(current(user));
        requireDraftCapacity(user,null,null);
    }
    @Transactional
    public void requireDraftCapacity(UUID user,UUID invitation,String editorData) {
        current(user); // Acquire the account row lock so concurrent draft writes share one storage budget.
        if(invitation==null) {
            long drafts=Objects.requireNonNull(jdbc.queryForObject("SELECT count(*) FROM wedding_invitations WHERE user_id=? AND is_published=false",Long.class,user));
            if(drafts>=MAX_UNPUBLISHED_DRAFTS)throw fail(409,"DRAFT_LIMIT_REACHED","Bạn đã đạt giới hạn lưu nháp kỹ thuật của tài khoản. Xóa các bản nháp không dùng để tiếp tục; giới hạn gói chỉ tính thiệp đã xuất bản.");
        }
        long stored=Objects.requireNonNull(jdbc.queryForObject("SELECT COALESCE((SELECT sum(octet_length(editor_data::text)) FROM wedding_invitations WHERE user_id=?),0)+COALESCE((SELECT sum(octet_length(published_snapshot::text)) FROM wedding_invitations WHERE user_id=?),0)+COALESCE((SELECT sum(r.size_bytes) FROM invitation_revisions r JOIN wedding_invitations i ON i.id=r.invitation_id WHERE i.user_id=?),0)",Long.class,user,user,user));
        long previous=0;
        if(invitation!=null) {
            var bytes=jdbc.queryForList("SELECT COALESCE(octet_length(editor_data::text),0) AS bytes FROM wedding_invitations WHERE id=? AND user_id=?",invitation,user);
            if(bytes.isEmpty())throw fail(404,"RESOURCE_OWNERSHIP_REQUIRED","Không tìm thấy thiệp của bạn.");
            previous=((Number)bytes.getFirst().get("bytes")).longValue();
        }
        long next=editorData==null?previous:editorData.getBytes(StandardCharsets.UTF_8).length;
        long snapshotReserve=Math.max(DRAFT_SNAPSHOT_RESERVE_BYTES,Math.addExact(Math.multiplyExact(next,3L),DRAFT_SNAPSHOT_RESERVE_BYTES));
        long projected=Math.addExact(Math.max(0,stored-previous),Math.addExact(next,Math.multiplyExact(snapshotReserve,2L)));
        if(projected>MAX_DRAFT_STORAGE_BYTES)throw fail(409,"DRAFT_STORAGE_LIMIT_REACHED","Dung lượng bản nháp của tài khoản đã gần giới hạn kỹ thuật. Xóa bản nháp hoặc nội dung không dùng rồi thử lại; đây không phải hạn mức xuất bản của gói.");
    }
    @Transactional
    public void requirePublishSlot(UUID user,UUID invitation) {
        var plan=current(user);active(plan);
        var owned=jdbc.queryForList("SELECT is_published FROM wedding_invitations WHERE id=? AND user_id=? FOR UPDATE",invitation,user);
        if(owned.isEmpty())throw fail(404,"RESOURCE_OWNERSHIP_REQUIRED","Không tìm thấy thiệp của bạn.");
        if(Boolean.TRUE.equals(owned.getFirst().get("is_published")))return;
        long published=Objects.requireNonNull(jdbc.queryForObject("SELECT count(*) FROM wedding_invitations WHERE user_id=? AND is_published=true AND id<>?",Long.class,user,invitation));
        if(published>=integer(plan.get("maxInvitations"),1))throw fail(409,"INVITATION_LIMIT_REACHED","Bạn đã xuất bản đủ số thiệp của gói hiện tại. Hãy ngừng xuất bản một thiệp khác hoặc nâng cấp gói.");
    }
    @Transactional
    public void requireGuests(UUID user,UUID invitation,int additional) {
        if(additional<0||additional>500)throw fail(422,"INVALID_GUEST_BATCH","Mỗi lượt chỉ nhận tối đa 500 khách mời.");
        var plan=current(user);active(plan);var owned=jdbc.queryForList("SELECT id FROM wedding_invitations WHERE id=? AND user_id=? FOR UPDATE",invitation,user);
        if(owned.isEmpty())throw fail(404,"RESOURCE_OWNERSHIP_REQUIRED","Không tìm thấy thiệp của bạn.");
        if(plan.get("maxGuests") instanceof Number cap) {
            long used=Objects.requireNonNull(jdbc.queryForObject("SELECT count(*) FROM guests WHERE invitation_id=?",Long.class,invitation));
            if(used+additional>cap.longValue())throw fail(409,"GUEST_LIMIT_REACHED","Bạn đã đạt giới hạn khách mời của dịch vụ hiện tại.");
        }
    }
    @Transactional
    public void requirePublic(UUID user) {
        var plan=current(user);
        // Unverified historical paid labels are review-only for new writes, but never cause an invented retroactive outage.
        if("LEGACY_REVIEW_REQUIRED".equals(plan.get("status")))return;
        active(plan);
    }
    @Transactional
    public void firstPublish(UUID user) {
        var plan=current(user);active(plan);if(!"FREE".equals(plan.get("code")))return;
        var account=lockedUser(user);Instant first=instant(account.get("first_free_published_at"));
        if(Boolean.TRUE.equals(plan.get("legacyTerms"))) {
            if(first==null)jdbc.update("UPDATE users SET first_free_published_at=? WHERE id=?",Timestamp.from(clock.instant()),user);
            return;
        }
        long hours=integer(plan.get("durationValue"),72);
        if(first==null) {
            first=clock.instant();jdbc.update("UPDATE users SET first_free_published_at=? WHERE id=?",Timestamp.from(first),user);
            jdbc.update("UPDATE entitlement_grants SET first_published_at=?,expires_at=? WHERE id=? AND first_published_at IS NULL",Timestamp.from(first),Timestamp.from(first.plus(Duration.ofHours(hours))),uuid(plan.get("grantId")));
        } else if(!first.plus(Duration.ofHours(hours)).isAfter(clock.instant()))throw fail(403,"PACKAGE_EXPIRED","Thời gian xuất bản dùng thử đã kết thúc. Dữ liệu của bạn vẫn được lưu giữ.");
    }
    @Transactional
    public void requireSlug(UUID user,String oldSlug,String requestedSlug) {
        if(requestedSlug==null||requestedSlug.isBlank()||Objects.equals(oldSlug,requestedSlug))return;
        requireFeature(user,"invitation.slug.custom");
    }
    public static Instant expiry(Instant activated,Map<String,Object> snapshot) {
        String unit=Objects.toString(snapshot.get("durationUnit"),"");
        int value=integer(snapshot.get("durationValue"),0);
        return switch(unit) {
            case "UNLIMITED"->null;
            case "HOURS"->null; // Trial starts on first publication, never at purchase/registration.
            case "CALENDAR_YEARS"->activated.atZone(CALENDAR_ZONE).plusYears(value).toInstant();
            default->snapshot.get("validMonths") instanceof Number months&&months.longValue()>0?activated.atZone(CALENDAR_ZONE).plusMonths(months.longValue()).toInstant():snapshot.get("validDays") instanceof Number days&&days.longValue()>0?activated.plus(Duration.ofDays(days.longValue())):null;
        };
    }
    @Transactional
    public void activate(UUID orderId,UUID user,String code,Map<String,Object> snapshot,Instant paidAt) {
        lockedUser(user);if(Boolean.TRUE.equals(jdbc.queryForObject("SELECT EXISTS(SELECT 1 FROM entitlement_grants WHERE order_id=?)",Boolean.class,orderId)))return;
        var previous=current(user);UUID source=jdbc.queryForObject("SELECT source_grant_id FROM pricing_orders WHERE id=? AND user_id=?",UUID.class,orderId,user);
        if(source!=null&&!source.equals(uuid(previous.get("grantId"))))throw fail(409,"INVALID_UPGRADE","Dịch vụ đã thay đổi sau khi tạo đơn. Giao dịch cần được đối soát.");
        Instant now=clock.instant(),expiry=expiry(now,snapshot);UUID id=UUID.randomUUID();
        Map<String,Object> terms=new LinkedHashMap<>(snapshot);terms.put("code",code);
        UUID version=jdbc.queryForObject("SELECT plan_version_id FROM pricing_orders WHERE id=?",UUID.class,orderId);
        if(version!=null)terms.put("planVersion",jdbc.queryForObject("SELECT version FROM pricing_plan_versions WHERE id=?",Long.class,version));
        BigDecimal amount=jdbc.queryForObject("SELECT amount_vnd FROM pricing_orders WHERE id=?",BigDecimal.class,orderId);
        jdbc.update("INSERT INTO entitlement_grants(id,order_id,user_id,plan_code,benefits,expires_at,status,activated_at,purchased_at,previous_grant_id,plan_version_id,price_snapshot,legacy_terms) VALUES(?,?,?,?,?::jsonb,?,'ACTIVE',?,?,?,?,?,?)",
            id,orderId,user,code,encode(terms),expiry==null?null:Timestamp.from(expiry),Timestamp.from(now),Timestamp.from(paidAt==null?now:paidAt),uuid(previous.get("grantId")),version,amount,integer(snapshot.get("policyVersion"),0)!=2);
        jdbc.update("UPDATE users SET current_entitlement_id=?,plan_tier=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",id,code,user);
    }
    @Transactional
    public Map<String,Object> quote(UUID user,String target) {
        if(target==null||!Set.of("BASIC","VIP").contains(target.toUpperCase(Locale.ROOT)))throw fail(422,"INVALID_UPGRADE","Hãy chọn gói Basic hoặc VIP.");
        target=target.toUpperCase(Locale.ROOT);var from=current(user);String previous=Objects.toString(from.get("code"));
        if(!("FREE".equals(previous)&&"EXPIRED".equals(from.get("status"))))active(from);
        if(Boolean.TRUE.equals(from.get("legacyTerms"))&&!"FREE".equals(previous))throw fail(409,"INVALID_UPGRADE","Gói đã mua theo điều khoản cũ cần được hỗ trợ đối chiếu trước khi nâng cấp.");
        if(previous.equals(target)||Set.of("VIP","PREMIUM").contains(previous)||"BASIC".equals(previous)&&!"VIP".equals(target))throw fail(409,"INVALID_UPGRADE","Không thể mua lại hoặc hạ cấp dịch vụ hiện tại.");
        var next=configured(target);if(!Boolean.TRUE.equals(next.get("active")))throw fail(409,"PLAN_NOT_FOR_SALE","Gói này đang tạm ngừng bán.");
        BigDecimal price=money(next.get("priceVnd")),credit="BASIC".equals(previous)?money(configured("BASIC").get("priceVnd")):BigDecimal.ZERO;
        BigDecimal amount=price.subtract(credit);if(amount.signum()<0)throw fail(409,"INVALID_UPGRADE","Chính sách giá cần được kiểm tra trước khi nâng cấp.");
        var result=new LinkedHashMap<String,Object>();result.put("planCode",target);result.put("currentPlanCode",previous);result.put("amountVnd",amount);result.put("originalAmountVnd",price);result.put("upgradeAmountVnd",credit);result.put("orderType",credit.signum()>0?"UPGRADE":"PURCHASE");result.put("currency","VND");result.put("planVersion",next.get("version"));return result;
    }
    public Map<String,Object> publicPlan(Map<String,Object> config) {
        var value=new LinkedHashMap<String,Object>();
        for(String key:List.of("code","name","subtitle","priceVnd","currency","billingType","storageDuration","maxInvitations","maxGuests","publicFeatures","active","displayOrder","recommended","cta"))if(config.containsKey(key))value.put(key,config.get(key));
        var permissions=permissions(config,Objects.toString(config.get("code")));var compare=new LinkedHashMap<String,Object>();
        compare.put("allTemplates",permissions.get("template.all"));compare.put("unlimitedEditing",permissions.get("invitation.edit"));compare.put("mediaEffects",permissions.get("invitation.animation.content"));compare.put("guestManagement",permissions.get("guest.create"));compare.put("imageExport",permissions.get("invitation.export.image"));compare.put("removeLogo",Boolean.TRUE.equals(config.get("removeWatermark")));compare.put("personalGuestLink",permissions.get("guest.link.personal"));compare.put("externalMusic",permissions.get("media.music.external"));compare.put("advancedCustomization",permissions.get("invitation.customization.advanced"));compare.put("technicalSupport",permissions.get("support.ticket.create"));value.put("comparison",compare);return value;
    }
    public void validateConfiguration(Map<String,Object> config) {
        String code=Objects.toString(config.get("code"),"");
        if(!Set.of("FREE","BASIC","VIP").contains(code))throw fail(422,"INVALID_PLAN","Chỉ có thể cấu hình Free, Basic và VIP cho giao dịch mới.");
        if("FREE".equals(code)?Boolean.TRUE.equals(config.get("removeWatermark")):!Boolean.TRUE.equals(config.get("removeWatermark")))throw fail(422,"INVALID_PLAN","Free phải hiển thị logo Lovea; Basic và VIP tự bỏ logo.");
        BigDecimal price;try{price=money(config.get("priceVnd"));}catch(RuntimeException e){throw fail(422,"INVALID_PLAN","Giá dịch vụ không hợp lệ.");}
        if(price.signum()<0||price.scale()>0||price.compareTo(new BigDecimal("999999999999"))>0||"FREE".equals(code)&&price.signum()!=0)throw fail(422,"INVALID_PLAN","Giá dịch vụ không hợp lệ.");
        if(!(config.get("maxInvitations") instanceof Number invitations)||invitations.doubleValue()!=invitations.intValue()||invitations.intValue()<1||invitations.intValue()>10000)throw fail(422,"INVALID_PLAN","Hạn mức thiệp không hợp lệ.");
        if(config.get("maxGuests")!=null&&(!(config.get("maxGuests") instanceof Number guests)||guests.doubleValue()!=guests.longValue()||guests.longValue()<1||guests.longValue()>1000000))throw fail(422,"INVALID_PLAN","Hạn mức khách mời không hợp lệ.");
        String unit=Objects.toString(config.get("durationUnit"),"");if(!Set.of("HOURS","CALENDAR_YEARS","UNLIMITED").contains(unit)||!"UNLIMITED".equals(unit)&&integer(config.get("durationValue"),0)<1)throw fail(422,"INVALID_PLAN","Thời hạn dịch vụ không hợp lệ.");
        if(!unit.equals(switch(code){case "FREE"->"HOURS";case "BASIC"->"CALENDAR_YEARS";default->"UNLIMITED";}))throw fail(422,"INVALID_PLAN","Đơn vị thời hạn không đúng chính sách của gói.");
        if(!"UNLIMITED".equals(unit)&&(!(config.get("durationValue") instanceof Number duration)||duration.doubleValue()!=duration.intValue()||duration.intValue()>("HOURS".equals(unit)?876000:100)))throw fail(422,"INVALID_PLAN","Giá trị thời hạn không hợp lệ.");
        if(!(config.get("features") instanceof Map<?,?> features))throw fail(422,"INVALID_PLAN","Thiếu quyền lợi dịch vụ.");
        if(!"VIP".equals(code)&&Boolean.TRUE.equals(features.get("media.music.external")))throw fail(422,"INVALID_PLAN","Nhạc riêng chỉ dành cho gói VIP.");
        for(var entry:features.entrySet())if(!FEATURE_KEYS.contains(Objects.toString(entry.getKey()))||!(entry.getValue() instanceof Boolean))throw fail(422,"UNKNOWN_FEATURE","Quyền lợi chưa được hệ thống hỗ trợ.");
        for(String key:UNIVERSAL)if(!Boolean.TRUE.equals(features.get(key)))throw fail(422,"INVALID_PLAN","Các chức năng nội dung cơ bản phải có ở tất cả gói.");
        if(!(config.get("publicFeatures") instanceof List<?> contents)||contents.size()>12||contents.stream().anyMatch(v->!(v instanceof String s)||s.isBlank()||s.length()>300))throw fail(422,"INVALID_PLAN","Nội dung bảng giá không hợp lệ.");
    }
    @Scheduled(fixedDelayString="${app.packages.expiration-sync-ms:60000}")
    @Transactional
    public void synchronizeExpiration() {
        jdbc.update("UPDATE entitlement_grants SET status='EXPIRED' WHERE status='ACTIVE' AND expires_at IS NOT NULL AND expires_at<=?",Timestamp.from(clock.instant()));
        jdbc.update("UPDATE pricing_orders SET payment_status='EXPIRED',version=version+1 WHERE payment_status='PENDING' AND expires_at IS NOT NULL AND expires_at<=?",Timestamp.from(clock.instant()));
    }
}
