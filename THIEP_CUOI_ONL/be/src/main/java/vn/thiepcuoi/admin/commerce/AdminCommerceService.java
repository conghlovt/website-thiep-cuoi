package vn.thiepcuoi.admin.commerce;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.admin.AdminOperationsSupport;
import vn.thiepcuoi.auth.admin.AdminAuthFailure;
import vn.thiepcuoi.order.dto.CreateOrderRequest;
import vn.thiepcuoi.order.dto.OrderResponse;
import vn.thiepcuoi.order.dto.PricingPlanResponse;
import vn.thiepcuoi.order.entity.PricingOrderEntity;
import vn.thiepcuoi.plan.PlanEntitlementService;

import java.math.BigDecimal;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.*;
import java.util.*;
import java.util.regex.Pattern;

/** Persistent commerce. Bank evidence and posted history are append-only; no money is sent here. */
@Service
public class AdminCommerceService {
    private static final BigDecimal MAX_MONEY = new BigDecimal("999999999999");
    private static final Set<String> PLAN_CODES=Set.of("FREE","BASIC","VIP");
    private static final Set<String> CATEGORIES=Set.of("INFRASTRUCTURE","DOMAIN_EMAIL","MARKETING","LICENSE_MEDIA","OTHER");
    private final JdbcTemplate jdbc;
    private final ObjectMapper json;
    private final AdminOperationsSupport operations;
    private final String webhookKey;
    private final PlanEntitlementService packages;
    @Value("${app.payments.order-expiration-minutes:30}") private long orderExpirationMinutes=30;
    public AdminCommerceService(JdbcTemplate jdbc,ObjectMapper json,AdminOperationsSupport operations,
            @Value("${app.payments.sepay-webhook-key:${SEPAY_WEBHOOK_API_KEY:}}") String webhookKey,
            PlanEntitlementService packages) {
        this.jdbc=jdbc;this.json=json;this.operations=operations;this.webhookKey=webhookKey;this.packages=Objects.requireNonNull(packages);
    }
    private static AdminAuthFailure bad(String message) { return new AdminAuthFailure(400,message); }
    private static AdminAuthFailure conflict(String message) { return new AdminAuthFailure(409,message); }
    static String text(Map<String,?> input,String key,int max,boolean required) {
        Object raw=input.get(key);
        if(raw!=null && !(raw instanceof String)) throw bad("Trường "+key+" phải là văn bản.");
        String value=raw==null?"":((String)raw).strip();
        if(value.length()>max || value.codePoints().anyMatch(c->Character.isISOControl(c) && c!='\n') || required && value.isBlank()) throw bad("Trường "+key+" không hợp lệ.");
        return value;
    }
    static BigDecimal money(Map<String,?> input,String key,boolean zeroAllowed) {
        try {
            Object raw=input.get(key); if(raw==null || raw instanceof Boolean) throw new NumberFormatException();
            BigDecimal value=new BigDecimal(raw.toString()).setScale(0,java.math.RoundingMode.UNNECESSARY);
            if(value.compareTo(MAX_MONEY)>0 || value.signum()<0 || !zeroAllowed && value.signum()==0) throw new NumberFormatException();
            return value;
        } catch(RuntimeException invalid) { throw bad("Số tiền "+key+" phải là số nguyên VND hợp lệ."); }
    }
    private static boolean bool(Map<String,?> input,String key,boolean fallback) {
        if(!input.containsKey(key)) return fallback;
        if(!(input.get(key) instanceof Boolean value)) throw bad("Trường "+key+" phải là đúng hoặc sai.");
        return value;
    }
    private static long integer(Map<String,?> input,String key,long min,long max,long fallback) {
        if(!input.containsKey(key)) return fallback;
        try { long n=new BigDecimal(input.get(key).toString()).longValueExact(); if(n<min || n>max) throw new ArithmeticException(); return n; }
        catch(RuntimeException invalid) { throw bad("Giới hạn "+key+" không hợp lệ."); }
    }
    private static UUID requestId(Map<String,?> input) {
        try { return UUID.fromString(text(input,"requestId",36,true)); }
        catch(IllegalArgumentException invalid) { throw bad("Cần requestId UUID để chống ghi nhận trùng."); }
    }
    private static LocalDate date(Map<String,?> input,String key,boolean futureAllowed) {
        try { LocalDate value=LocalDate.parse(text(input,key,10,true));
            if(value.getYear()<1900 || value.getYear()>2100 || !futureAllowed && value.isAfter(LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")))) throw new IllegalArgumentException();
            return value;
        } catch(RuntimeException invalid) { throw bad("Ngày ghi nhận không hợp lệ."); }
    }
    private static String reference(Map<String,?> body) {
        String value=text(body,"transactionRef",120,true).toUpperCase(Locale.ROOT);
        if(!value.matches("[A-Z0-9][A-Z0-9_./: -]{1,119}")) throw bad("Mã tham chiếu ngân hàng không hợp lệ.");
        return value;
    }
    private static Instant occurredAt(Map<String,?> body,String key) {
        String value=text(body,key,60,false);if(value.isEmpty())return Instant.now().truncatedTo(java.time.temporal.ChronoUnit.MICROS);
        try{Instant instant=Instant.parse(value);if(instant.isBefore(Instant.parse("2000-01-01T00:00:00Z")) || instant.isAfter(Instant.now().plusSeconds(300)))throw new IllegalArgumentException();return instant.truncatedTo(java.time.temporal.ChronoUnit.MICROS);}
        catch(RuntimeException invalid){throw bad("Thời điểm giao dịch không hợp lệ.");}
    }
    private Map<String,Object> read(String value) { return json.readValue(value,new TypeReference<LinkedHashMap<String,Object>>() { }); }
    private String write(Object value) { return json.writeValueAsString(value); }
    private String hash(Object value) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(write(value).getBytes(StandardCharsets.UTF_8))); }
        catch(java.security.NoSuchAlgorithmException impossible) { throw new IllegalStateException(impossible); }
    }
    private Map<String,Object> one(String sql,Object...args) {
        var values=jdbc.query(sql,(r,n)->read(r.getString(1)),args);
        if(values.isEmpty()) throw new AdminAuthFailure(404,"Không tìm thấy bản ghi.");
        return values.getFirst();
    }
    private List<Map<String,Object>> list(String sql,Object...args) { return jdbc.query(sql,(r,n)->read(r.getString(1)),args); }
    private Map<String,Object> settings(String section,boolean lock) { return one("SELECT "+section+"::text FROM platform_settings WHERE id=1"+(lock?" FOR UPDATE":"")); }
    private Map<String,Object> plan(String code,boolean lock) {
        return one("SELECT (configuration || jsonb_build_object('version',version))::text FROM pricing_plans WHERE code=?"+(lock?" FOR UPDATE":""),code);
    }
    @Transactional(readOnly=true)
    public List<Map<String,Object>> publicCatalogPlans() { return list("SELECT configuration::text FROM pricing_plans WHERE code IN ('FREE','BASIC','VIP') AND COALESCE((configuration->>'active')::boolean,true) ORDER BY COALESCE((configuration->>'displayOrder')::integer,0),code").stream().map(packages::publicPlan).toList(); }
    @Transactional(readOnly=true)
    public Map<String,Object> publicGeneral() {
        // Expose only the customer-facing policy from the private payment configuration.
        return one("SELECT (general || jsonb_build_object('refundWindowDays', COALESCE(payments->'refundWindowDays','7'::jsonb)))::text FROM platform_settings WHERE id=1");
    }
    @Transactional(readOnly=true)
    public List<PricingPlanResponse> publicPricingPlans() {
        return publicCatalogPlans().stream().map(p->new PricingPlanResponse((String)p.get("code"),(String)p.get("name"),money(p,"priceVnd",true),
                "0đ",(String)p.get("storageDuration"),Boolean.TRUE.equals(p.get("recommended")),(String)p.get("subtitle"),strings(p.get("publicFeatures")))).toList();
    }
    private static List<String> strings(Object raw) {
        if(!(raw instanceof List<?> values) || values.size()>50) throw bad("Danh sách quyền lợi không hợp lệ.");
        List<String> result=new ArrayList<>();
        for(Object value:values) { if(!(value instanceof String s) || s.isBlank() || s.length()>500 || s.codePoints().anyMatch(Character::isISOControl)) throw bad("Nội dung quyền lợi không hợp lệ."); result.add(s.strip()); }
        return result;
    }
    private static String orderSql() {
        return """
                SELECT jsonb_build_object(
                    'id',o.id,'orderCode',o.transaction_ref,'customerId',o.user_id,'invitationId',o.invitation_id,
                    'planCode',o.plan_code,'amountVnd',o.amount_vnd,'paymentFeeVnd',COALESCE(p.fee_vnd,0),
                    'estimatedFeeVnd',round(o.amount_vnd * (o.receiver_snapshot->>'gatewayFeePercent')::numeric / 100),
                    'refundedAmountVnd',o.refunded_amount_vnd,'paymentStatus',o.payment_status,
                    'channel',COALESCE(p.channel,'VIETQR'),'transactionRef',COALESCE(p.transaction_ref,''),
                    'transferContent',o.transaction_ref,'bankName',COALESCE(o.receiver_snapshot->>'bankName',''),
                    'createdAt',o.created_at,'paidAt',o.paid_at,'expiresAt',o.expires_at,'currency',o.currency,'orderType',o.order_type,'previousPlan',o.previous_plan,'originalAmountVnd',o.original_amount_vnd,'upgradeAmountVnd',o.upgrade_amount_vnd,'refundRequested',false,'version',o.version,
                    'planSnapshot',o.plan_snapshot,'receiverAccount',COALESCE(o.receiver_snapshot->>'accountNumber',''),
                    'paymentEvidence',p.evidence,
                    'refundedAt',(SELECT max(refunded_at) FROM order_refunds WHERE order_id=o.id),
                    'refundReason',(SELECT reason FROM order_refunds WHERE order_id=o.id ORDER BY created_at DESC,id LIMIT 1),
                    'refunds',(SELECT COALESCE(jsonb_agg(jsonb_build_object(
                        'id',r.id,'amountVnd',r.amount_vnd,'reason',r.reason,'transactionRef',r.transaction_ref,
                        'evidence',r.evidence,'createdAt',r.refunded_at,'recordedAt',r.created_at) ORDER BY r.created_at),'[]'::jsonb)
                        FROM order_refunds r WHERE r.order_id=o.id))::text
                FROM pricing_orders o LEFT JOIN order_payments p ON p.order_id=o.id
                """;
    }
    @Transactional(readOnly=true)
    public Map<String,Object> snapshot() {
        operations.actor(); var general=settings("general",false); var payments=settings("payments",false);
        payments.put("sepayConfigured",webhookKey!=null && webhookKey.length()>=24);payments.put("receiverConfigured",receiverReady(payments));
        return Map.of("orders",list(orderSql()+" ORDER BY o.created_at DESC,o.id"),"plans",list("SELECT (configuration || jsonb_build_object('version',version))::text FROM pricing_plans WHERE code IN ('FREE','BASIC','VIP') ORDER BY COALESCE((configuration->>'displayOrder')::integer,0),code"),
                "ledgerEntries",ledger(),"expenses",expenses(),"fundings",fundings(),"settings",Map.of("general",general,"payments",payments,"security",Map.of()));
    }
    @Transactional(readOnly=true)
    public Map<String,Object> getOrder(UUID id) { operations.actor();return one(orderSql()+" WHERE o.id=?",id); }
    @Transactional(readOnly=true)
    public Map<String,Object> orders(int page,int size,String query,String status) {
        operations.actor(); if(page<0 || size<1 || size>100 || query.length()>120) throw bad("Phân trang không hợp lệ.");
        String where=" WHERE (?='' OR lower(COALESCE(o.transaction_ref,'')||' '||u.email||' '||u.full_name) LIKE ?) AND (?='' OR o.payment_status=?)";
        String q=query.strip().toLowerCase(Locale.ROOT),s=status.strip();
        Long total=jdbc.queryForObject("SELECT count(*) FROM pricing_orders o JOIN users u ON u.id=o.user_id"+where,Long.class,q,"%"+q+"%",s,s);
        // The list DTO deliberately contains only explicit operational fields.
        String sql=orderSql();
        var rows=list(sql+" JOIN users u ON u.id=o.user_id"+where+" ORDER BY o.created_at DESC,o.id LIMIT ? OFFSET ?",q,"%"+q+"%",s,s,size,(long)page*size);
        return Map.of("items",rows,"total",Objects.requireNonNull(total),"page",page,"size",size);
    }
    private List<Map<String,Object>> ledger() { return list("SELECT jsonb_build_object('id',id,'orderId',order_id,'type',type,'label',label,'amountVnd',amount_vnd,'cashDirection',cash_direction,'reference',reference,'reversesEntryId',reverses_id,'createdAt',occurred_at,'recordedAt',created_at)::text FROM finance_ledger ORDER BY occurred_at DESC,id"); }
    private List<Map<String,Object>> expenses() { return list("SELECT jsonb_build_object('id',id,'title',title,'category',category,'amountVnd',amount_vnd,'date',occurred_on,'status',status,'note',note,'evidence',evidence)::text FROM operating_expenses WHERE voided_at IS NULL ORDER BY occurred_on DESC,id"); }
    private List<Map<String,Object>> fundings() { return list("SELECT jsonb_build_object('id',id,'title',title,'type',type,'amountVnd',amount_vnd,'date',occurred_on,'source',source,'note',note,'evidence',evidence)::text FROM capital_fundings WHERE voided_at IS NULL ORDER BY occurred_on DESC,id"); }
    private Map<String,Object> lockedOrder(UUID id) { return one("SELECT row_to_json(o)::text FROM pricing_orders o WHERE id=? FOR UPDATE",id); }
    private void evidenceLock(String reference) { jdbc.execute("SELECT pg_advisory_xact_lock(122022)"); }
    private void entry(UUID source,UUID order,String type,String label,BigDecimal amount,int direction,String reference,UUID reverses) {
        entry(source,order,type,label,amount,direction,reference,reverses,Instant.now());
    }
    private void entry(UUID source,UUID order,String type,String label,BigDecimal amount,int direction,String reference,UUID reverses,Instant occurred) {
        if(amount.signum()==0)return;
        jdbc.update("INSERT INTO finance_ledger(id,source_id,order_id,type,label,amount_vnd,cash_direction,reference,reverses_id,occurred_at) VALUES(?,?,?,?,?,?,?,?,?,?)",UUID.randomUUID(),source,order,type,label,amount,direction,reference,reverses,java.sql.Timestamp.from(occurred));
    }
    private static boolean receiverReady(Map<String,?> receiver) {
        return receiver.get("accountNumber") instanceof String account && account.matches("[0-9]{5,34}") && receiver.get("bankName") instanceof String bank && !bank.isBlank() && receiver.get("accountHolder") instanceof String holder && !holder.isBlank();
    }
    private Map<String,Object> orderReceiver(Map<String,Object> order) {
        Object raw=order.get("receiver_snapshot");
        if(raw instanceof Map<?,?> receiver && !receiver.isEmpty()) return read(write(receiver));
        return settings("payments",false);
    }
    private void grant(UUID orderId,Map<String,Object> order) {
        UUID userId=UUID.fromString(order.get("user_id").toString());String code=order.get("plan_code").toString();
        Map<String,Object> benefits=order.get("plan_snapshot") instanceof Map<?,?> map?read(write(map)):Map.of("code",code,"legacyTermsUnverified",true);
        Instant paidAt=order.get("paid_at")==null?Instant.now():Instant.parse(order.get("paid_at").toString());
        packages.activate(orderId,userId,code,benefits,paidAt);
    }
    @Transactional
    public void confirm(UUID orderId,Map<String,Object> body) {
        operations.requireRecentMfa();confirmPayment(orderId,body,"MANUAL_BANK",operations.actor());
    }
    private void confirmPayment(UUID orderId,Map<String,Object> body,String channel,UUID actor) {
        String ref=reference(body),evidence=text(body,"evidence",1000,true),reason=text(body,"reason",500,true),account=text(body,"receiverAccount",50,true);
        BigDecimal amount=money(body,"receivedAmountVnd",false),fee=body.containsKey("paymentFeeVnd")?money(body,"paymentFeeVnd",true):BigDecimal.ZERO;
        Instant paidAt=occurredAt(body,"paidAt");
        if(fee.compareTo(amount)>0)throw bad("Phí thanh toán vượt số tiền nhận.");
        evidenceLock(ref);lockOrderCustomer(orderId);var order=lockedOrder(orderId);
        var matches=jdbc.queryForList("SELECT order_id,amount_vnd,receiver_account,evidence,reason,fee_vnd,paid_at FROM order_payments WHERE transaction_ref=?",ref);
        if(!matches.isEmpty()) { var found=matches.getFirst();
            if(orderId.equals(found.get("order_id")) && amount.compareTo((BigDecimal)found.get("amount_vnd"))==0 && account.equals(found.get("receiver_account")) && (channel.equals("SEPAY_AUTO") || fee.compareTo((BigDecimal)found.get("fee_vnd"))==0 && evidence.equals(found.get("evidence")) && reason.equals(found.get("reason")) && (!body.containsKey("paidAt") || paidAt.equals(((java.sql.Timestamp)found.get("paid_at")).toInstant()))))return;
            throw conflict("Mã tham chiếu đã được dùng cho giao dịch khác.");
        }
        boolean reviewResolution=channel.equals("MANUAL_BANK") && Boolean.TRUE.equals(body.get("resolveReview"));
        if(!"PENDING".equals(order.get("payment_status")) && !(reviewResolution && "REVIEW_REQUIRED".equals(order.get("payment_status"))))throw conflict("Chỉ đối soát đơn đang chờ hoặc đơn cần kiểm tra đã được xác nhận xử lý.");
        if(instant(order.get("expires_at"))!=null && !instant(order.get("expires_at")).isAfter(Instant.now()) && !reviewResolution)throw conflict("PAYMENT_VERIFICATION_FAILED: Đơn đã hết hạn, cần đối soát thủ công.");
        if(staleTerms(order)!=null)throw conflict("INVALID_UPGRADE: Quyền lợi đã thay đổi; cần kiểm tra lại giao dịch.");
        if(amount.compareTo(money(order,"amount_vnd",false))!=0)throw conflict("Số tiền nhận chưa khớp chính xác giá trị đơn hàng.");
        var receiver=orderReceiver(order);
        if(!receiverReady(receiver) || !account.equals(receiver.get("accountNumber")))throw conflict("Tài khoản nhận chưa được cấu hình hoặc không khớp ảnh chụp đơn hàng.");
        UUID payment=UUID.randomUUID();jdbc.update("INSERT INTO commerce_evidence_refs(transaction_ref,kind,resource_id) VALUES(?,'PAYMENT',?)",ref,payment);
        jdbc.update("INSERT INTO order_payments(id,order_id,transaction_ref,amount_vnd,fee_vnd,receiver_account,evidence,reason,channel,actor_id,paid_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)",payment,orderId,ref,amount,fee,account,evidence,reason,channel,actor,java.sql.Timestamp.from(paidAt));
        jdbc.update("UPDATE pricing_orders SET payment_status='PAID',paid_at=?,receiver_snapshot=COALESCE(NULLIF(receiver_snapshot,'{}'::jsonb),?::jsonb),updated_at=CURRENT_TIMESTAMP,version=version+1 WHERE id=?",java.sql.Timestamp.from(paidAt),write(receiver),orderId);
        entry(payment,orderId,"REVENUE","Thu đơn "+order.get("transaction_ref"),amount,1,ref,null,paidAt);
        entry(payment,orderId,"PAYMENT_FEE","Phí thực tế đơn "+order.get("transaction_ref"),fee,-1,ref,null,paidAt);
        order.put("paid_at",paidAt.toString());grant(orderId,order);
        if(actor==null)operations.auditSystem("PAYMENT_CONFIRMED",orderId.toString(),"SEPAY_VERIFIED_EVENT");else operations.audit("PAYMENT_CONFIRMED",orderId.toString(),reason);
    }
    @Transactional
    public void refund(UUID orderId,Map<String,Object> body) {
        operations.requireRecentMfa();String ref=reference(body),reason=text(body,"reason",500,true),evidence=text(body,"evidence",1000,true);BigDecimal amount=money(body,"amountVnd",false);Instant refundedAt=occurredAt(body,"refundedAt");
        evidenceLock(ref);var order=lockedOrder(orderId);
        var matches=jdbc.queryForList("SELECT order_id,amount_vnd,evidence,reason,refunded_at FROM order_refunds WHERE transaction_ref=?",ref);
        if(!matches.isEmpty()) {var old=matches.getFirst();if(orderId.equals(old.get("order_id")) && amount.compareTo((BigDecimal)old.get("amount_vnd"))==0 && evidence.equals(old.get("evidence")) && reason.equals(old.get("reason")) && (!body.containsKey("refundedAt") || refundedAt.equals(((java.sql.Timestamp)old.get("refunded_at")).toInstant())))return;throw conflict("Mã tham chiếu đã được ghi nhận với nội dung khác.");}
        if(!Set.of("PAID","PARTIALLY_REFUNDED").contains(order.get("payment_status")))throw conflict("Đơn hàng chưa đủ điều kiện ghi nhận hoàn tiền.");
        BigDecimal total=money(order,"refunded_amount_vnd",true).add(amount),paid=money(order,"amount_vnd",false);
        if(total.compareTo(paid)>0)throw conflict("Tổng tiền hoàn vượt số tiền đã thanh toán.");
        UUID refund=UUID.randomUUID();jdbc.update("INSERT INTO commerce_evidence_refs(transaction_ref,kind,resource_id) VALUES(?,'REFUND',?)",ref,refund);
        jdbc.update("INSERT INTO order_refunds(id,order_id,transaction_ref,amount_vnd,evidence,reason,actor_id,refunded_at) VALUES(?,?,?,?,?,?,?,?)",refund,orderId,ref,amount,evidence,reason,operations.actor(),java.sql.Timestamp.from(refundedAt));
        jdbc.update("UPDATE pricing_orders SET payment_status=?,refunded_amount_vnd=?,updated_at=CURRENT_TIMESTAMP,version=version+1 WHERE id=?",total.compareTo(paid)==0?"REFUNDED":"PARTIALLY_REFUNDED",total,orderId);
        entry(refund,orderId,"REFUND","Hoàn đơn "+order.get("transaction_ref"),amount,-1,ref,null,refundedAt);
        operations.audit("REFUND_RECORDED",orderId.toString(),reason);
        // A refund is an evidenced outgoing transfer record, never an automatic transfer or destructive entitlement change.
    }
    @Transactional
    public void cancel(UUID id,Map<String,Object> body) {
        operations.actor();String reason=text(body,"reason",500,true);var order=lockedOrder(id);
        if("CANCELLED".equals(order.get("payment_status")))return;
        if(!"PENDING".equals(order.get("payment_status")))throw conflict("Chỉ có thể hủy đơn chưa thanh toán.");
        jdbc.update("UPDATE pricing_orders SET payment_status='CANCELLED',updated_at=CURRENT_TIMESTAMP,version=version+1 WHERE id=?",id);operations.audit("ORDER_CANCELLED",id.toString(),reason);
    }
    @Transactional
    public void updatePlan(String code,Map<String,Object> body) {
        operations.requireRecentMfa();
        if(!PLAN_CODES.contains(code))throw bad("Gói dịch vụ không còn được bán.");
        String reason=text(body,"reason",500,true);
        var previous=plan(code,true);
        if(!body.containsKey("version") || integer(body,"version",1,Long.MAX_VALUE,0)!=((Number)previous.get("version")).longValue())throw conflict("Gói đã thay đổi. Hãy tải lại trước khi lưu.");
        var next=new LinkedHashMap<String,Object>(previous);next.remove("version");next.put("policyVersion",2);next.put("code",code);
        for(String key:List.of("name","subtitle","storageDuration","cta"))if(body.containsKey(key))next.put(key,text(body,key,key.equals("subtitle")?1000:200,true));
        if(body.containsKey("priceVnd"))next.put("priceVnd",money(body,"priceVnd",true));
        for(String key:List.of("maxInvitations","displayOrder"))if(body.containsKey(key))next.put(key,integer(body,key,key.equals("displayOrder")?0:1,10000,0));
        if(body.containsKey("maxGuests"))next.put("maxGuests",body.get("maxGuests")==null?null:integer(body,"maxGuests",1,100000000,20));
        if(body.containsKey("durationUnit"))next.put("durationUnit",text(body,"durationUnit",30,true));
        if(body.containsKey("durationValue"))next.put("durationValue",body.get("durationValue")==null?null:integer(body,"durationValue",1,10000,1));
        for(String key:List.of("recommended","removeWatermark","active"))if(body.containsKey(key))next.put(key,bool(body,key,false));
        if(body.containsKey("publicFeatures"))next.put("publicFeatures",strings(body.get("publicFeatures")));
        if(body.containsKey("features")) {
            if(!(body.get("features") instanceof Map<?,?> features))throw bad("Quyền lợi phải là danh sách quyền đã được hỗ trợ.");
            next.put("features",read(write(features)));
        }
        next.put("currency","VND");next.put("billingType","ONE_TIME");
        for(String obsolete:List.of("originalPriceVnd","giftQrEnabled","rsvpExport","customMusic","validMonths","validDays","isPopular","templateAccess","maxPhotos","maxViews","badge"))next.remove(obsolete);
        packages.validateConfiguration(next);
        long version=((Number)previous.get("version")).longValue()+1;
        jdbc.update("UPDATE pricing_plans SET version=?,configuration=?::jsonb,updated_at=CURRENT_TIMESTAMP WHERE code=?",version,write(next),code);
        jdbc.update("INSERT INTO pricing_plan_versions(id,plan_code,version,configuration,actor_id) VALUES(?,?,?,?::jsonb,?)",UUID.randomUUID(),code,version,write(next),operations.actor());
        operations.audit("PLAN_UPDATED",code,reason);
    }
    @Transactional
    public void addExpense(Map<String,Object> body) {
        UUID actor=operations.actor(),request=requestId(body);String title=text(body,"title",200,true),category=text(body,"category",30,true),status=text(body,"status",20,true),note=text(body,"note",1000,false),evidence=text(body,"evidence",1000,status.equals("PAID")),reason=text(body,"reason",500,true);
        if(!CATEGORIES.contains(category) || !Set.of("PAID","SCHEDULED").contains(status))throw bad("Loại khoản chi không hợp lệ.");
        BigDecimal amount=money(body,"amountVnd",false);LocalDate day=date(body,"date",status.equals("SCHEDULED"));String hash=hash(new TreeMap<>(body));
        evidenceLock(request.toString());var old=jdbc.queryForList("SELECT request_hash FROM operating_expenses WHERE request_id=?",request);if(!old.isEmpty()){if(hash.equals(old.getFirst().get("request_hash")))return;throw conflict("requestId đã được dùng với nội dung khác.");}
        UUID id=UUID.randomUUID();jdbc.update("INSERT INTO operating_expenses(id,request_id,request_hash,title,category,amount_vnd,occurred_on,status,note,evidence,actor_id) VALUES(?,?,?,?,?,?,?,?,?,?,?)",id,request,hash,title,category,amount,day,status,note,evidence,actor);
        if(status.equals("PAID"))entry(id,null,"EXPENSE",title,amount,-1,id.toString(),null,day.atStartOfDay(ZoneId.of("Asia/Ho_Chi_Minh")).toInstant());operations.audit("EXPENSE_CREATED",id.toString(),reason);
    }
    @Transactional
    public void updateExpense(UUID id,Map<String,Object> body) {
        operations.actor();String status=text(body,"status",20,true),reason=text(body,"reason",500,true);var expense=one("SELECT row_to_json(e)::text FROM operating_expenses e WHERE id=? FOR UPDATE",id);
        if(expense.get("voided_at")!=null)throw conflict("Khoản chi đã được điều chỉnh.");
        if(status.equals(expense.get("status")))return;
        if(!status.equals("PAID") || !expense.get("status").equals("SCHEDULED"))throw conflict("Khoản đã chi phải được đảo bút toán với lý do; không đổi thành chưa chi.");
        String evidence=text(body,"evidence",1000,true);LocalDate paidDate=date(Map.of("date",expense.get("occurred_on")),"date",false);
        jdbc.update("UPDATE operating_expenses SET status='PAID',evidence=? WHERE id=?",evidence,id);entry(id,null,"EXPENSE",expense.get("title").toString(),money(expense,"amount_vnd",false),-1,id.toString(),null,paidDate.atStartOfDay(ZoneId.of("Asia/Ho_Chi_Minh")).toInstant());operations.audit("EXPENSE_PAID",id.toString(),reason);
    }
    private void reverseSource(UUID source,String reason) {
        var postings=jdbc.queryForList("SELECT id,order_id,label,amount_vnd,cash_direction,reference FROM finance_ledger WHERE source_id=? AND type<>'REVERSAL'",source);
        for(var posting:postings)entry(source,(UUID)posting.get("order_id"),"REVERSAL","Điều chỉnh: "+posting.get("label"),(BigDecimal)posting.get("amount_vnd"),-((Number)posting.get("cash_direction")).intValue(),posting.get("reference").toString(),(UUID)posting.get("id"));
    }
    @Transactional
    public void voidExpense(UUID id,Map<String,Object> body) {
        operations.actor();String reason=text(body,"reason",500,true);var value=one("SELECT row_to_json(e)::text FROM operating_expenses e WHERE id=? FOR UPDATE",id);if(value.get("voided_at")!=null)return;
        reverseSource(id,reason);jdbc.update("UPDATE operating_expenses SET status='VOIDED',voided_at=CURRENT_TIMESTAMP,reversal_reason=? WHERE id=?",reason,id);operations.audit("EXPENSE_REVERSED",id.toString(),reason);
    }
    @Transactional
    public void addFunding(Map<String,Object> body) {
        UUID actor=operations.actor(),request=requestId(body);String title=text(body,"title",200,true),type=text(body,"type",20,true),source=text(body,"source",200,true),note=text(body,"note",1000,false),evidence=text(body,"evidence",1000,true),reason=text(body,"reason",500,true);
        if(!Set.of("CAPITAL_IN","CAPITAL_RETURN").contains(type))throw bad("Loại nguồn vốn không hợp lệ.");BigDecimal amount=money(body,"amountVnd",false);LocalDate day=date(body,"date",false);String hash=hash(new TreeMap<>(body));
        evidenceLock(request.toString());var old=jdbc.queryForList("SELECT request_hash FROM capital_fundings WHERE request_id=?",request);if(!old.isEmpty()){if(hash.equals(old.getFirst().get("request_hash")))return;throw conflict("requestId đã được dùng với nội dung khác.");}
        if(type.equals("CAPITAL_RETURN") && amount.compareTo(capitalBalance())>0)throw conflict("Tiền hoàn vốn vượt vốn còn trong dự án.");
        UUID id=UUID.randomUUID();jdbc.update("INSERT INTO capital_fundings(id,request_id,request_hash,title,type,amount_vnd,occurred_on,source,note,evidence,actor_id) VALUES(?,?,?,?,?,?,?,?,?,?,?)",id,request,hash,title,type,amount,day,source,note,evidence,actor);
        entry(id,null,type,title,amount,type.equals("CAPITAL_IN")?1:-1,id.toString(),null,day.atStartOfDay(ZoneId.of("Asia/Ho_Chi_Minh")).toInstant());operations.audit("FUNDING_RECORDED",id.toString(),reason);
    }
    private BigDecimal capitalBalance() { return jdbc.queryForObject("SELECT COALESCE(sum(CASE type WHEN 'CAPITAL_IN' THEN amount_vnd ELSE -amount_vnd END),0) FROM capital_fundings WHERE voided_at IS NULL",BigDecimal.class); }
    @Transactional
    public void voidFunding(UUID id,Map<String,Object> body) {
        operations.actor();String reason=text(body,"reason",500,true);evidenceLock(id.toString());var value=one("SELECT row_to_json(f)::text FROM capital_fundings f WHERE id=? FOR UPDATE",id);if(value.get("voided_at")!=null)return;
        if(value.get("type").equals("CAPITAL_IN") && money(value,"amount_vnd",false).compareTo(capitalBalance())>0)throw conflict("Không thể đảo vốn đã hoàn; hãy điều chỉnh khoản hoàn vốn trước.");
        reverseSource(id,reason);jdbc.update("UPDATE capital_fundings SET voided_at=CURRENT_TIMESTAMP,reversal_reason=? WHERE id=?",reason,id);operations.audit("FUNDING_REVERSED",id.toString(),reason);
    }
    @Transactional
    public void updateGeneral(Map<String,Object> body) {
        operations.actor();String reason=text(body,"reason",500,true);var next=new LinkedHashMap<String,Object>();
        for(String key:List.of("brandName","tagline","publicDomain","supportPhone","supportEmail","zaloOaUrl","freeWatermarkText"))next.put(key,text(body,key,key.equals("tagline")?500:255,key.equals("brandName")));
        String email=next.get("supportEmail").toString();if(!email.isEmpty() && !email.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+"))throw bad("Email hỗ trợ không hợp lệ.");
        String zalo = next.get("zaloOaUrl").toString();
        if (zalo.matches("0[0-9]{9}")) zalo = "https://zalo.me/" + zalo;
        if (!zalo.isEmpty() && !zalo.matches("(?i)https://zalo\\.me/[a-z0-9._-]+/?(?:\\?[^#]*)?"))
            throw bad("Nhập số Zalo 10 chữ số hoặc liên kết https://zalo.me/…");
        validateUrl(zalo,false);
        next.put("zaloOaUrl",zalo);
        String domain = next.get("publicDomain").toString();
        if (!domain.isEmpty()) {
            String origin = domain.contains("://") ? domain : "https://" + domain;
            validateUrl(origin,true);
            var uri = URI.create(origin);
            if (!Set.of("", "/").contains(uri.getRawPath()) || uri.getRawQuery()!=null || uri.getRawFragment()!=null
                    || uri.getPort()==0 || uri.getPort()>65535)
                throw bad("Chỉ nhập tên miền xuất bản, không kèm đường dẫn hoặc tham số.");
        }
        next.put("maintenanceMode",bool(body,"maintenanceMode",false));settings("general",true);jdbc.update("UPDATE platform_settings SET general=?::jsonb,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=1",write(next));operations.audit("GENERAL_SETTINGS_UPDATED","general",reason);
    }
    private static void validateUrl(String value,boolean allowLocal) {
        if(value.isEmpty())return;
        try {var uri=URI.create(value);if(uri.getHost()==null || uri.getUserInfo()!=null || !(uri.getScheme().equals("https") || allowLocal && uri.getScheme().equals("http") && Set.of("localhost","127.0.0.1","[::1]").contains(uri.getHost())))throw new IllegalArgumentException();}
        catch(IllegalArgumentException invalid){throw bad("Đường dẫn phải dùng HTTPS hợp lệ.");}
    }
    @Transactional
    public void updatePayments(Map<String,Object> body) {
        operations.requireRecentMfa();String reason=text(body,"reason",500,true);var next=new LinkedHashMap<String,Object>();
        for(String key:List.of("bankName","bankBin","accountNumber","accountHolder","transferPrefix","webhookUrl"))next.put(key,text(body,key,key.equals("webhookUrl")?500:100,false));
        if(!next.get("accountNumber").toString().isEmpty() && !next.get("accountNumber").toString().matches("[0-9]{5,34}"))throw bad("Số tài khoản chỉ gồm 5 đến 34 chữ số.");
        if(!next.get("bankBin").toString().isEmpty() && !next.get("bankBin").toString().matches("[0-9]{6}"))throw bad("Mã BIN ngân hàng phải gồm 6 chữ số.");
        if(!next.get("transferPrefix").toString().matches("[A-Za-z][A-Za-z0-9]{0,7}"))throw bad("Tiền tố chuyển khoản cần 1 đến 8 ký tự chữ/số.");
        next.put("transferPrefix",next.get("transferPrefix").toString().toUpperCase(Locale.ROOT));
        BigDecimal fee;try{fee=new BigDecimal(Objects.toString(body.get("gatewayFeePercent"),"0"));if(fee.signum()<0 || fee.compareTo(BigDecimal.TEN)>0 || fee.scale()>2)throw new IllegalArgumentException();}catch(RuntimeException invalid){throw bad("Tỷ lệ phí phải từ 0 đến 10%, tối đa hai số lẻ.");}
        next.put("gatewayFeePercent",fee);next.put("refundWindowDays",integer(body,"refundWindowDays",1,365,7));boolean enabled=bool(body,"sepayEnabled",false);
        validateUrl(next.get("webhookUrl").toString(),false);
        if(enabled && (webhookKey==null || webhookKey.length()<24 || !receiverReady(next) || next.get("bankBin").toString().isEmpty() || next.get("webhookUrl").toString().isEmpty()))throw bad("Chưa thể bật SePay: cần secret môi trường, tài khoản nhận, BIN và webhook HTTPS đã cấu hình.");
        next.put("sepayEnabled",enabled);settings("payments",true);jdbc.update("UPDATE platform_settings SET payments=?::jsonb,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=1",write(next));operations.audit("PAYMENT_SETTINGS_UPDATED","payments",reason);
    }

    private void lockCustomer(UUID user) {
        if(user==null)throw new org.springframework.security.authentication.InsufficientAuthenticationException("Vui lòng đăng nhập.");
        if(jdbc.queryForList("SELECT id FROM users WHERE id=? AND account_status='ACTIVE' FOR UPDATE",user).isEmpty())throw new AdminAuthFailure(403,"Tài khoản không hoạt động.");
    }
    private void lockOrderCustomer(UUID order) {
        var users=jdbc.queryForList("SELECT user_id FROM pricing_orders WHERE id=?",UUID.class,order);
        if(users.isEmpty())throw new AdminAuthFailure(404,"Không tìm thấy đơn hàng.");
        lockCustomer(users.getFirst());
    }
    private static UUID grantId(Map<String,Object> current) {
        Object value=current.get("grantId");return value==null?null:UUID.fromString(value.toString());
    }
    private static Instant instant(Object value) {return value==null?null:Instant.parse(value.toString());}
    private void expireOrders(UUID user) {
        jdbc.update("UPDATE pricing_orders SET payment_status='EXPIRED',version=version+1,updated_at=CURRENT_TIMESTAMP WHERE user_id=? AND payment_status='PENDING' AND expires_at IS NOT NULL AND expires_at<=CURRENT_TIMESTAMP",user);
    }
    @Transactional
    public Map<String,Object> quoteCustomerOrder(UUID user,String target) {
        lockCustomer(user);return packages.quote(user,target);
    }
    @Transactional
    public OrderResponse createCustomerOrder(UUID user,CreateOrderRequest request) {
        lockCustomer(user);
        if(request.invitationId()!=null && jdbc.queryForObject("SELECT count(*) FROM wedding_invitations WHERE id=? AND user_id=?",Integer.class,request.invitationId(),user)!=1)throw new AdminAuthFailure(404,"Không tìm thấy thiệp cưới của bạn.");
        String code=request.planCode()==null?"":request.planCode().strip().toUpperCase(Locale.ROOT);
        if(!PLAN_CODES.contains(code))throw bad("Gói dịch vụ không còn được bán hoặc không hợp lệ.");
        if(code.equals("FREE"))throw conflict("INVALID_UPGRADE: Bạn có thể tạo thiệp Free mà không cần thanh toán.");
        var quote=packages.quote(user,code);var current=packages.current(user);var selected=plan(code,false);
        if(Boolean.FALSE.equals(selected.get("active")))throw conflict("Gói dịch vụ đang ngừng bán.");
        if(!Objects.equals(quote.get("planVersion").toString(),selected.get("version").toString()))throw conflict("Giá đã thay đổi. Vui lòng lấy báo giá mới.");
        expireOrders(user);
        var pending=jdbc.queryForList("SELECT id,plan_code,source_grant_id FROM pricing_orders WHERE user_id=? AND payment_status='PENDING' ORDER BY created_at DESC",user);
        if(!pending.isEmpty()) {
            var previous=pending.getFirst();
            if(code.equals(previous.get("plan_code")) && Objects.equals(grantId(current),previous.get("source_grant_id")))return customerOrder((UUID)previous.get("id"));
            throw conflict("PAYMENT_PENDING: Hãy hoàn tất hoặc hủy đơn đang chờ thanh toán.");
        }
        BigDecimal amount=money(quote,"amountVnd",false);var receiver=settings("payments",false);
        if(!receiverReady(receiver) || !(receiver.get("bankBin") instanceof String bin) || !bin.matches("[0-9]{6}"))throw conflict("PAYMENT_VERIFICATION_FAILED: Cần đủ ngân hàng, mã BIN, số tài khoản và tên chủ tài khoản để tạo VietQR.");
        UUID id=UUID.randomUUID();String ref=Objects.toString(receiver.get("transferPrefix"),"TC")+id.toString().replace("-","").toUpperCase(Locale.ROOT);
        UUID version=jdbc.queryForObject("SELECT id FROM pricing_plan_versions WHERE plan_code=? AND version=?",UUID.class,code,((Number)selected.get("version")).longValue());
        selected.remove("version");Instant expires=Instant.now().plus(Duration.ofMinutes(Math.max(1,Math.min(120,orderExpirationMinutes))));
        jdbc.update("INSERT INTO pricing_orders(id,user_id,invitation_id,plan_code,amount_vnd,payment_status,transaction_ref,plan_version_id,plan_snapshot,receiver_snapshot,expires_at,source_grant_id,previous_plan,order_type,currency,original_amount_vnd,upgrade_amount_vnd) VALUES(?,?,?,?,?,'PENDING',?,?,?::jsonb,?::jsonb,?,?,?,?,?,?,?)",id,user,request.invitationId(),code,amount,ref,version,write(selected),write(receiver),java.sql.Timestamp.from(expires),grantId(current),quote.get("currentPlanCode"),quote.get("orderType"),"VND",money(quote,"originalAmountVnd",true),money(quote,"upgradeAmountVnd",true));
        return customerOrder(id);
    }
    @Transactional
    public OrderResponse customerOrder(PricingOrderEntity entity) {expireOrders(entity.getUserId());return customerOrder(entity.getId());}
    @Transactional
    public OrderResponse cancelCustomerOrder(UUID user,UUID id) {
        lockCustomer(user);
        var owned=jdbc.queryForList("SELECT id FROM pricing_orders WHERE id=? AND user_id=? FOR UPDATE",UUID.class,id,user);
        if(owned.isEmpty())throw new AdminAuthFailure(404,"Không tìm thấy đơn hàng.");
        expireOrders(user);var order=lockedOrder(id);
        if(!Set.of("PENDING","CANCELLED","EXPIRED").contains(order.get("payment_status")))throw conflict("Chỉ có thể hủy đơn chưa thanh toán.");
        if(order.get("payment_status").equals("PENDING"))jdbc.update("UPDATE pricing_orders SET payment_status='CANCELLED',version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=?",id);
        return customerOrder(id);
    }
    private OrderResponse customerOrder(UUID id) {
        var row=one("SELECT row_to_json(o)::text FROM pricing_orders o WHERE id=?",id);
        Map<String,Object> receiver=row.get("receiver_snapshot") instanceof Map<?,?> map?read(write(map)):Map.of();
        boolean ready=receiverReady(receiver);String ref=Objects.toString(row.get("transaction_ref"),"");BigDecimal amount=money(row,"amount_vnd",true);
        String qr=null;if(ready && receiver.get("bankBin") instanceof String bin && bin.matches("[0-9]{6}") && amount.signum()>0 && row.get("payment_status").equals("PENDING"))qr="https://img.vietqr.io/image/"+bin+"-"+receiver.get("accountNumber")+"-compact2.png?amount="+amount.toPlainString()+"&addInfo="+encode(ref)+"&accountName="+encode(receiver.get("accountHolder").toString());
        return new OrderResponse(id,UUID.fromString(row.get("user_id").toString()),row.get("invitation_id")==null?null:UUID.fromString(row.get("invitation_id").toString()),row.get("plan_code").toString(),amount,row.get("payment_status").toString(),ref,qr,ready?receiver.get("bankName").toString():null,ready?receiver.get("accountNumber").toString():null,ready?receiver.get("accountHolder").toString():null,ready?ref:null,instant(row.get("created_at")),instant(row.get("expires_at")),Objects.toString(row.get("order_type"),"PURCHASE"),Objects.toString(row.get("previous_plan"),null),Objects.toString(row.get("currency"),"VND"),
                receiver.get("refundWindowDays") instanceof Number days ? days.intValue() : null,
                Boolean.FALSE.equals(receiver.get("sepayEnabled")));
    }
    private static String encode(String value){return URLEncoder.encode(value,StandardCharsets.UTF_8);}
    private String staleTerms(Map<String,Object> order) {
        if(!(order.get("plan_snapshot") instanceof Map<?,?> snapshot) || !(snapshot.get("policyVersion") instanceof Number policy) || policy.intValue()!=2)return "LEGACY_TERMS_REVIEW";
        UUID user=UUID.fromString(order.get("user_id").toString());var current=packages.current(user);
        UUID source=order.get("source_grant_id")==null?null:UUID.fromString(order.get("source_grant_id").toString());
        if(!Objects.equals(source,grantId(current)))return "STALE_PACKAGE";
        if("UPGRADE".equals(order.get("order_type")) && !"ACTIVE".equals(current.get("status")))return "PACKAGE_EXPIRED";
        return null;
    }
    private void review(UUID id,String status) {
        jdbc.update("UPDATE pricing_orders SET payment_status='REVIEW_REQUIRED',version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND payment_status NOT IN ('PAID','REFUNDED','PARTIALLY_REFUNDED')",id);
        operations.auditSystem("PAYMENT_REVIEW_REQUIRED",id.toString(),status);
    }
    @Transactional
    public void webhook(String authorization,Map<String,Object> body) {
        byte[] expected=("Apikey "+Objects.toString(webhookKey,"")).getBytes(StandardCharsets.UTF_8),actual=Objects.toString(authorization,"").getBytes(StandardCharsets.UTF_8);
        if(webhookKey==null || webhookKey.length()<24 || !MessageDigest.isEqual(expected,actual))throw new AdminAuthFailure(401,"Webhook chưa được xác thực.");
        var settings=settings("payments",false);if(!Boolean.TRUE.equals(settings.get("sepayEnabled")))throw new AdminAuthFailure(503,"Kênh SePay đang tắt.");
        if(write(body).length()>16384)throw bad("Webhook quá lớn.");long event=integer(body,"id",1,Long.MAX_VALUE,0);if(event==0)throw bad("Thiếu mã giao dịch SePay.");
        BigDecimal amount=money(body,"transferAmount",false);
        String content=text(body,"content",1000,false).toUpperCase(Locale.ROOT),receiver=text(body,"accountNumber",50,true),direction=text(body,"transferType",10,true),ref=text(body,"referenceCode",120,false).toUpperCase(Locale.ROOT);
        if(ref.isEmpty())ref="SEPAY:"+event;
        String payloadHash=hash(new TreeMap<>(body));evidenceLock(ref);
        var existing=jdbc.queryForList("SELECT payload_hash FROM sepay_webhook_events WHERE transaction_id=?",event);
        if(!existing.isEmpty()){if(payloadHash.equals(existing.getFirst().get("payload_hash")))return;throw conflict("Mã giao dịch SePay đã được ghi nhận với nội dung khác.");}
        UUID orderId=null;String outcome="UNMATCHED";var tokens=new HashSet<String>();var matcher=Pattern.compile("[A-Z0-9]{8,80}").matcher(content);while(matcher.find())tokens.add(matcher.group());
        String code=text(body,"code",120,false).toUpperCase(Locale.ROOT);if(code.matches("[A-Z0-9]{8,80}"))tokens.add(code);
        Set<UUID> candidates=new HashSet<>();for(String token:tokens)candidates.addAll(jdbc.queryForList("SELECT id FROM pricing_orders WHERE transaction_ref=?",UUID.class,token));
        if(candidates.size()==1) {
            orderId=candidates.iterator().next();lockOrderCustomer(orderId);var order=lockedOrder(orderId);var target=orderReceiver(order);
            var payment=jdbc.queryForList("SELECT transaction_ref FROM order_payments WHERE order_id=?",orderId);
            if(!direction.equals("in"))outcome="NOT_INCOMING";
            else if(body.containsKey("currency") && !"VND".equals(text(body,"currency",3,true)))outcome="CURRENCY_MISMATCH";
            else if(!receiverReady(target) || !receiver.equals(target.get("accountNumber")))outcome="RECEIVER_MISMATCH";
            else if(amount.compareTo(money(order,"amount_vnd",true))!=0)outcome="AMOUNT_MISMATCH";
            else if(!payment.isEmpty())outcome=ref.equals(payment.getFirst().get("transaction_ref"))?"DUPLICATE_PAYMENT":"ALREADY_PAID";
            else if(!"PENDING".equals(order.get("payment_status")))outcome="ORDER_NOT_PENDING";
            else if(instant(order.get("expires_at"))!=null && !instant(order.get("expires_at")).isAfter(Instant.now()))outcome="ORDER_EXPIRED";
            else if(Boolean.FALSE.equals(target.get("sepayEnabled")))outcome="MANUAL_REVIEW";
            else if(staleTerms(order)!=null)outcome=staleTerms(order);
            else {
                var confirmation=new LinkedHashMap<String,Object>();confirmation.put("transactionRef",ref);confirmation.put("receivedAmountVnd",amount);confirmation.put("receiverAccount",receiver);confirmation.put("evidence","SePay verified event "+event);confirmation.put("reason","SEPAY_VERIFIED_EVENT");
                try{confirmation.put("paidAt",LocalDateTime.parse(text(body,"transactionDate",30,true),java.time.format.DateTimeFormatter.ofPattern("uuuu-MM-dd HH:mm:ss").withResolverStyle(java.time.format.ResolverStyle.STRICT)).atZone(ZoneId.of("Asia/Ho_Chi_Minh")).toInstant().toString());}catch(RuntimeException invalid){throw bad("Thời điểm giao dịch SePay không hợp lệ.");}
                confirmPayment(orderId,confirmation,"SEPAY_AUTO",null);outcome="APPLIED";
            }
            if(!Set.of("APPLIED","DUPLICATE_PAYMENT","ALREADY_PAID","NOT_INCOMING").contains(outcome))review(orderId,outcome);
        } else if(candidates.size()>1)outcome="AMBIGUOUS_REFERENCE";
        jdbc.update("INSERT INTO sepay_webhook_events(transaction_id,payload_hash,bank_reference,order_id,amount_vnd,outcome) VALUES(?,?,?,?,?,?)",event,payloadHash,ref,orderId,amount,outcome);
        operations.auditSystem("SEPAY_EVENT",Long.toString(event),outcome);
    }
}
