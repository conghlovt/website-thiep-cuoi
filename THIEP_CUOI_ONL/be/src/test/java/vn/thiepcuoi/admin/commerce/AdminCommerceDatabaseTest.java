package vn.thiepcuoi.admin.commerce;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.ObjectMapper;
import vn.thiepcuoi.admin.AdminOperationsSupport;
import vn.thiepcuoi.auth.admin.AdminAuthFailure;
import vn.thiepcuoi.order.dto.CreateOrderRequest;
import vn.thiepcuoi.order.dto.OrderResponse;
import vn.thiepcuoi.plan.PlanEntitlementService;
import java.time.Clock;

import java.math.BigDecimal;
import java.sql.DriverManager;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.*;
import java.util.function.Supplier;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/** PostgreSQL-only business invariants; unique throwaway schemas, never the working database schema. */
@EnabledIfEnvironmentVariable(named="LOVEA_DB_QA",matches="true")
class AdminCommerceDatabaseTest {
    private static final String LOCAL="jdbc:postgresql://127.0.0.1:15433/wedding_invitation";
    private static final String PROVIDER_KEY="isolated-sepay-qa-key-never-production";

    @Test void migrationPreservesLegacy399000AndNewOrdersUseImmutableVersionsAndReceivers() throws Exception {
        inSchema(f->{
            assertEquals(new BigDecimal("399000"),f.jdbc.queryForObject("SELECT amount_vnd FROM pricing_orders WHERE id=?",BigDecimal.class,f.legacy));
            assertEquals(0,f.count("order_payments"));assertEquals(0,f.count("finance_ledger"));assertEquals(0,f.paidGrants());
            assertEquals(3,f.service.publicCatalogPlans().size());assertFalse(f.service.publicCatalogPlans().stream().anyMatch(item->item.get("code").equals("PREMIUM")));
            int initialVersions=f.count("pricing_plan_versions");
            f.payments(true,"1234567890");
            OrderResponse first=f.create("VIP",f.invitation);assertEquals(new BigDecimal("259000"),first.amountVnd());assertTrue(first.vietQrUrl().contains("970422-1234567890"));assertFalse(f.published());
            assertEquals(first.id(),f.create("VIP",null).id());
            var changed=new LinkedHashMap<>(f.plan());changed.put("priceVnd",349000);changed.put("maxInvitations",4);changed.put("reason","Approved test offer update");f.run(()->f.service.updatePlan("VIP",changed));
            f.payments(true,"9876543210");OrderResponse retry=f.create("VIP",null);assertEquals(first.id(),retry.id());assertEquals(new BigDecimal("259000"),retry.amountVnd());
            assertEquals(259000,f.jdbc.queryForObject("SELECT (plan_snapshot->>'priceVnd')::int FROM pricing_orders WHERE id=?",Integer.class,first.id()));
            assertEquals(3,f.jdbc.queryForObject("SELECT (plan_snapshot->>'maxInvitations')::int FROM pricing_orders WHERE id=?",Integer.class,first.id()));
            assertEquals("1234567890",f.jdbc.queryForObject("SELECT receiver_snapshot->>'accountNumber' FROM pricing_orders WHERE id=?",String.class,first.id()));
            assertEquals(initialVersions+1,f.count("pricing_plan_versions"));
            assertThrows(org.springframework.dao.DataAccessException.class,()->f.jdbc.update("UPDATE pricing_plan_versions SET configuration='{}'::jsonb"));
            assertThrows(org.springframework.dao.DataAccessException.class,()->f.jdbc.update("UPDATE pricing_orders SET amount_vnd=1 WHERE id=?",first.id()));
            assertThrows(org.springframework.dao.DataAccessException.class,()->f.jdbc.update("UPDATE pricing_orders SET plan_snapshot='{}'::jsonb WHERE id=?",first.id()));
            assertThrows(org.springframework.dao.DataAccessException.class,()->f.jdbc.update("UPDATE pricing_orders SET receiver_snapshot='{}'::jsonb WHERE id=?",first.id()));
            assertThrows(AdminAuthFailure.class,()->f.run(()->f.service.createCustomerOrder(UUID.randomUUID(),new CreateOrderRequest("VIP",f.invitation))));
            Map<String,Object> confirmation=f.confirmation("BANK-SNAPSHOT",259000,"1234567890");f.run(()->f.service.confirm(first.id(),confirmation));
            assertEquals("VIP",f.jdbc.queryForObject("SELECT plan_tier FROM users WHERE id=?",String.class,f.customer));assertFalse(f.published());
            assertEquals(3,f.jdbc.queryForObject("SELECT (benefits->>'maxInvitations')::int FROM entitlement_grants WHERE order_id=?",Integer.class,first.id()));
            assertNull(f.jdbc.queryForObject("SELECT expires_at FROM entitlement_grants WHERE order_id=?",java.sql.Timestamp.class,first.id()));
            assertEquals(new BigDecimal("399000"),f.jdbc.queryForObject("SELECT amount_vnd FROM pricing_orders WHERE id=?",BigDecimal.class,f.legacy));
            verify(f.support).audit(eq("PLAN_UPDATED"),eq("VIP"),anyString());
        });
    }

    @Test void concurrentPaymentIsIdempotentAndConcurrentPartialRefundsCannotOverpay() throws Exception {
        inSchema(f->{
            f.payments(true,"1234567890");OrderResponse order=f.create("VIP",f.invitation);var confirmation=f.confirmation("BANK-ONCE",259000,"1234567890");
            assertThrows(AdminAuthFailure.class,()->f.run(()->f.service.confirm(order.id(),f.confirmation("BAD-AMOUNT",199000,"1234567890"))));
            assertEquals(0,f.count("order_payments"));assertEquals("PENDING",f.status(order.id()));
            assertThrows(AdminAuthFailure.class,()->f.run(()->f.service.confirm(order.id(),f.confirmation("BAD-RECEIVER",259000,"0000000000"))));
            assertEquals(2,parallel(()->f.run(()->f.service.confirm(order.id(),confirmation)),()->f.run(()->f.service.confirm(order.id(),confirmation))));
            assertEquals(1,f.count("order_payments"));assertEquals(1,f.paidGrants());assertEquals(1,f.count("finance_ledger"));assertFalse(f.published());
            var changed=new LinkedHashMap<>(confirmation);changed.put("evidence","Different proof");assertThrows(AdminAuthFailure.class,()->f.run(()->f.service.confirm(order.id(),changed)));
            assertEquals(1,parallel(()->f.run(()->f.service.refund(order.id(),refund("REFUND-A",180000))),()->f.run(()->f.service.refund(order.id(),refund("REFUND-B",180000)))));
            assertEquals("PARTIALLY_REFUNDED",f.status(order.id()));assertEquals(1,f.count("order_refunds"));assertEquals(new BigDecimal("180000"),f.jdbc.queryForObject("SELECT refunded_amount_vnd FROM pricing_orders WHERE id=?",BigDecimal.class,order.id()));
            var remainder=refund("REFUND-REMAINING",79000);f.run(()->f.service.refund(order.id(),remainder));f.run(()->f.service.refund(order.id(),remainder));
            assertEquals("REFUNDED",f.status(order.id()));assertEquals(2,f.count("order_refunds"));assertEquals(new BigDecimal("259000"),f.jdbc.queryForObject("SELECT sum(amount_vnd) FROM order_refunds WHERE order_id=?",BigDecimal.class,order.id()));
            assertEquals(1,f.paidGrants());assertEquals("VIP",f.jdbc.queryForObject("SELECT plan_tier FROM users WHERE id=?",String.class,f.customer));assertFalse(f.published());
            assertThrows(AdminAuthFailure.class,()->f.run(()->f.service.refund(order.id(),refund("REFUND-EXCESS",1))));
            assertThrows(org.springframework.dao.DataAccessException.class,()->f.jdbc.update("DELETE FROM finance_ledger"));
            assertThrows(org.springframework.dao.DataAccessException.class,()->f.jdbc.update("DELETE FROM order_payments"));
        });
    }

    @Test void capitalIsNotRevenueAndCorrectionsKeepImmutableHistoryWithPayloadIdempotence() throws Exception {
        inSchema(f->{
            var capital=funding("CAPITAL_IN",1000000);f.run(()->f.service.addFunding(capital));f.run(()->f.service.addFunding(capital));assertEquals(1,f.count("capital_fundings"));
            var altered=new LinkedHashMap<>(capital);altered.put("amountVnd",2000000);assertThrows(AdminAuthFailure.class,()->f.run(()->f.service.addFunding(altered)));
            var expense=expense("PAID",100000);f.run(()->f.service.addExpense(expense));f.run(()->f.service.addExpense(expense));assertEquals(1,f.count("operating_expenses"));
            var returned=funding("CAPITAL_RETURN",200000);f.run(()->f.service.addFunding(returned));
            assertEquals(BigDecimal.ZERO,f.jdbc.queryForObject("SELECT COALESCE(sum(amount_vnd),0) FROM finance_ledger WHERE type='REVENUE'",BigDecimal.class));
            assertEquals(new BigDecimal("700000"),f.cash());
            UUID expenseId=f.jdbc.queryForObject("SELECT id FROM operating_expenses",UUID.class);f.run(()->f.service.voidExpense(expenseId,Map.of("reason","Correct a duplicated bookkeeping expense")));f.run(()->f.service.voidExpense(expenseId,Map.of("reason","Same correction retry")));
            assertEquals(1,f.count("operating_expenses"));assertEquals(new BigDecimal("800000"),f.cash());assertEquals(1,f.jdbc.queryForObject("SELECT count(*) FROM finance_ledger WHERE type='REVERSAL'",Integer.class));
            assertEquals(0,((List<?>)f.service.snapshot().get("expenses")).size());
            UUID capitalId=f.jdbc.queryForObject("SELECT id FROM capital_fundings WHERE type='CAPITAL_IN'",UUID.class);assertThrows(AdminAuthFailure.class,()->f.run(()->f.service.voidFunding(capitalId,Map.of("reason","Cannot erase already returned investment"))));
            UUID returnedId=f.jdbc.queryForObject("SELECT id FROM capital_fundings WHERE type='CAPITAL_RETURN'",UUID.class);f.run(()->f.service.voidFunding(returnedId,Map.of("reason","Correct the return record")));f.run(()->f.service.voidFunding(capitalId,Map.of("reason","Correct the original contribution")));assertEquals(BigDecimal.ZERO,f.cash());
            var scheduled=expense("SCHEDULED",50000);scheduled.put("date",LocalDate.now().plusDays(1).toString());f.run(()->f.service.addExpense(scheduled));UUID scheduledId=f.jdbc.queryForObject("SELECT id FROM operating_expenses WHERE status='SCHEDULED'",UUID.class);
            assertThrows(AdminAuthFailure.class,()->f.run(()->f.service.updateExpense(scheduledId,Map.of("status","PAID","reason","Not paid in the future","evidence","Receipt proof"))));assertEquals(BigDecimal.ZERO,f.cash());
        });
    }

    @Test void sepayRequiresAuthenticationExactEvidenceAndDeduplicatesStableProviderEvents() throws Exception {
        inSchema(f->{
            f.payments(true,"1234567890");OrderResponse order=f.create("BASIC",f.invitation);Map<String,Object> event=event(101,order.transactionRef(),149000,"1234567890","BANK-PROVIDER");
            assertThrows(AdminAuthFailure.class,()->f.run(()->f.service.webhook("Apikey invalid",event)));assertEquals(0,f.count("sepay_webhook_events"));
            f.run(()->f.service.webhook("Apikey "+PROVIDER_KEY,event));f.run(()->f.service.webhook("Apikey "+PROVIDER_KEY,event));assertEquals("PAID",f.status(order.id()));assertEquals(1,f.count("order_payments"));assertEquals(1,f.paidGrants());assertEquals(1,f.count("finance_ledger"));assertFalse(f.published());
            assertEquals("2026-12-07T02:00:00Z",f.jdbc.queryForObject("SELECT paid_at FROM order_payments",java.sql.Timestamp.class).toInstant().toString());
            assertEquals("2026-12-07T02:00:00Z",f.jdbc.queryForObject("SELECT occurred_at FROM finance_ledger",java.sql.Timestamp.class).toInstant().toString());
            OrderResponse upgrade=f.create("VIP",null);
            var wrongReceiver=event(102,upgrade.transactionRef(),110000,"0000000000","WRONG-RECEIVER");f.run(()->f.service.webhook("Apikey "+PROVIDER_KEY,wrongReceiver));assertEquals("REVIEW_REQUIRED",f.status(upgrade.id()));assertEquals(1,f.count("finance_ledger"));
            var wrongAmount=event(103,upgrade.transactionRef(),1,"1234567890","WRONG-AMOUNT");f.run(()->f.service.webhook("Apikey "+PROVIDER_KEY,wrongAmount));assertEquals("REVIEW_REQUIRED",f.status(upgrade.id()));
            f.run(()->f.service.webhook("Apikey "+PROVIDER_KEY,event(104,upgrade.transactionRef(),110000,"1234567890","REVIEW-LATE-RETRY")));
            assertEquals("REVIEW_REQUIRED",f.status(upgrade.id()));assertEquals(1,f.count("order_payments"));assertEquals(4,f.count("sepay_webhook_events"));
            var replay=new LinkedHashMap<>(event);replay.put("transferAmount",1);assertThrows(AdminAuthFailure.class,()->f.run(()->f.service.webhook("Apikey "+PROVIDER_KEY,replay)));assertEquals(1,f.count("finance_ledger"));
            String snapshot=new ObjectMapper().writeValueAsString(f.service.snapshot());assertFalse(snapshot.contains(PROVIDER_KEY));assertTrue(snapshot.contains("sepayConfigured"));
            assertEquals(1,f.jdbc.queryForObject("SELECT count(*) FROM sepay_webhook_events WHERE outcome='RECEIVER_MISMATCH'",Integer.class));assertEquals(1,f.jdbc.queryForObject("SELECT count(*) FROM sepay_webhook_events WHERE outcome='AMOUNT_MISMATCH'",Integer.class));
        });
    }

    @Test void cancelledOrderWithLateTransferNeedsReviewAndDoesNotPayReplacement() throws Exception {
        inSchema(f -> {
            f.payments(true,"1234567890");
            var old = f.create("BASIC",null);
            f.run(() -> f.service.cancelCustomerOrder(f.customer,old.id()));
            assertEquals("CANCELLED",f.status(old.id()));
            var replacement = f.create("BASIC",null);
            assertNotEquals(old.transactionRef(),replacement.transactionRef());
            var late = event(301,old.transactionRef(),149000,"1234567890","AFTER-CANCEL");
            f.run(() -> f.service.webhook("Apikey "+PROVIDER_KEY,late));
            assertEquals("REVIEW_REQUIRED",f.status(old.id()));
            assertEquals("PENDING",f.status(replacement.id()));
            assertEquals(0,f.paidGrants());
            assertEquals(0,f.count("order_payments"));
            assertEquals(0,f.count("finance_ledger"));
        });
    }

    @Test void serverQuotes149259And110AndPendingRequestsAreIdempotent() throws Exception {
        inSchema(f->{
            f.payments(true,"1234567890");
            assertEquals(0,new BigDecimal("149000").compareTo((BigDecimal)f.call(()->f.service.quoteCustomerOrder(f.customer,"BASIC")).get("amountVnd")));
            assertEquals(0,new BigDecimal("259000").compareTo((BigDecimal)f.call(()->f.service.quoteCustomerOrder(f.customer,"VIP")).get("amountVnd")));
            assertEquals(2,parallel(()->f.create("BASIC",null),()->f.create("BASIC",null)));
            UUID basic=f.jdbc.queryForObject("SELECT id FROM pricing_orders WHERE user_id=? AND payment_status='PENDING'",UUID.class,f.customer);
            assertEquals(2,f.count("pricing_orders"));
            assertThrows(AdminAuthFailure.class,()->f.create("VIP",null));
            f.run(()->f.service.confirm(basic,f.confirmation("BASIC-FIRST",149000,"1234567890")));
            var quote=f.call(()->f.service.quoteCustomerOrder(f.customer,"VIP"));assertEquals(0,new BigDecimal("110000").compareTo((BigDecimal)quote.get("amountVnd")));
            assertEquals("UPGRADE",quote.get("orderType"));
            OrderResponse upgrade=f.create("VIP",null);assertEquals(new BigDecimal("110000"),upgrade.amountVnd());assertEquals("BASIC",upgrade.fromPlanCode());
            f.run(()->f.service.webhook("Apikey "+PROVIDER_KEY,event(150,upgrade.transactionRef(),110000,"1234567890","UPGRADE-VIP")));
            assertEquals("VIP",f.call(()->f.packages.current(f.customer)).get("code"));assertEquals(2,f.paidGrants());assertEquals(2,f.count("order_payments"));assertEquals("PAID",f.status(upgrade.id()));
            assertThrows(RuntimeException.class,()->f.create("VIP",null));
        });
    }

    @Test void lateWrongCurrencyAndStaleUpgradeNeverActivatePackages() throws Exception {
        inSchema(f->{
            f.payments(true,"1234567890");OrderResponse late=f.create("BASIC",null);
            f.jdbc.update("UPDATE pricing_orders SET expires_at=CURRENT_TIMESTAMP-INTERVAL '1 minute' WHERE id=?",late.id());
            assertEquals("EXPIRED",f.call(()->f.service.customerOrder(toEntity(late))).paymentStatus());
            f.run(()->f.service.webhook("Apikey "+PROVIDER_KEY,event(201,late.transactionRef(),149000,"1234567890","LATE-BANK")));
            assertEquals("REVIEW_REQUIRED",f.status(late.id()));assertEquals(0,f.paidGrants());assertEquals(0,f.count("order_payments"));
            OrderResponse valid=f.create("BASIC",null);var wrongCurrency=event(202,valid.transactionRef(),149000,"1234567890","CURRENCY-BANK");wrongCurrency.put("currency","USD");
            f.run(()->f.service.webhook("Apikey "+PROVIDER_KEY,wrongCurrency));assertEquals("REVIEW_REQUIRED",f.status(valid.id()));assertEquals(0,f.count("finance_ledger"));
            OrderResponse basic=f.create("BASIC",null);f.run(()->f.service.confirm(basic.id(),f.confirmation("ACTIVE-BASIC",149000,"1234567890")));
            OrderResponse upgrade=f.create("VIP",null);UUID source=f.jdbc.queryForObject("SELECT source_grant_id FROM pricing_orders WHERE id=?",UUID.class,upgrade.id());
            f.jdbc.update("UPDATE entitlement_grants SET expires_at=CURRENT_TIMESTAMP-INTERVAL '1 second' WHERE id=?",source);
            f.run(()->f.service.webhook("Apikey "+PROVIDER_KEY,event(203,upgrade.transactionRef(),110000,"1234567890","STALE-UPGRADE")));
            assertEquals("REVIEW_REQUIRED",f.status(upgrade.id()));assertEquals(1,f.paidGrants());assertEquals(1,f.count("order_payments"));
        });
    }

    @Test void activationFailureRollsBackPaymentLedgerAndEvent() throws Exception {
        inSchema(f->{
            f.payments(true,"1234567890");OrderResponse order=f.create("VIP",null);var failing=mock(PlanEntitlementService.class);
            when(failing.current(f.customer)).thenAnswer(call->f.packages.current(f.customer));
            doThrow(new IllegalStateException("Simulated storage failure")).when(failing).activate(eq(order.id()),eq(f.customer),eq("VIP"),anyMap(),any());
            var service=new AdminCommerceService(f.jdbc,new ObjectMapper(),f.support,PROVIDER_KEY,failing);
            assertThrows(IllegalStateException.class,()->f.run(()->service.webhook("Apikey "+PROVIDER_KEY,event(301,order.transactionRef(),259000,"1234567890","ROLLBACK-BANK"))));
            assertEquals("PENDING",f.status(order.id()));assertEquals(0,f.count("order_payments"));assertEquals(0,f.count("finance_ledger"));assertEquals(0,f.count("sepay_webhook_events"));assertEquals(0,f.paidGrants());
        });
    }

    private static vn.thiepcuoi.order.entity.PricingOrderEntity toEntity(OrderResponse response) {var entity=new vn.thiepcuoi.order.entity.PricingOrderEntity();entity.setId(response.id());entity.setUserId(response.userId());return entity;}

    @Test void ownerAdjustmentsKeepHistoryWithoutFabricatingRevenue() throws Exception {
        inSchema(f->{
            var controller=new vn.thiepcuoi.plan.OwnerPackageController(f.packages,f.jdbc,new ObjectMapper(),f.support,Clock.systemUTC());
            assertThrows(vn.thiepcuoi.plan.PlanFeatureException.class,()->f.run(()->controller.adjust(f.customer,Map.of("action","ACTIVATE","planCode","VIP","reason","Approved support grant","confirmed",false))));
            f.run(()->controller.adjust(f.customer,Map.of("action","ACTIVATE","planCode","VIP","reason","Approved support grant","confirmed",true)));
            assertEquals("VIP",f.call(()->f.packages.current(f.customer)).get("code"));
            assertEquals(0,f.count("order_payments"));assertEquals(0,f.count("finance_ledger"));assertEquals(1,f.count("pricing_orders"));
            f.run(()->controller.adjust(f.customer,Map.of("action","SUSPEND","reason","Approved support hold","confirmed",true)));
            var activation=f.call(()->f.packages.current(f.customer)).get("activatedAt");
            f.run(()->controller.adjust(f.customer,Map.of("action","QUOTA","maxInvitations",4,"reason","Quota during temporary hold","confirmed",true)));
            assertEquals("SUSPENDED",f.call(()->f.packages.current(f.customer)).get("status"));
            assertEquals(activation,f.call(()->f.packages.current(f.customer)).get("activatedAt"));
            assertThrows(vn.thiepcuoi.plan.PlanFeatureException.class,()->f.run(()->f.packages.requirePublic(f.customer)));
            f.run(()->controller.adjust(f.customer,Map.of("action","RESUME","reason","Approved support resume","confirmed",true)));
            f.run(()->controller.adjust(f.customer,Map.of("action","QUOTA","maxInvitations",4,"reason","Approved invitation quota","confirmed",true)));
            assertEquals(4,f.call(()->f.packages.current(f.customer)).get("maxInvitations"));
            assertEquals(5,f.count("package_adjustments"));assertEquals(0,f.count("order_payments"));
            var metrics=(Map<?,?>)f.call(()->controller.metrics()).data();
            assertTrue(((List<?>)metrics.get("verifiedPurchases")).isEmpty());assertEquals(0L,metrics.get("activeInvitations"));
            assertEquals(1,((List<?>)metrics.get("accountsByPlan")).size());
            var account=(Map<?,?>)f.call(()->controller.account(f.customer)).data();assertEquals(4,((List<?>)account.get("history")).size());
            verify(f.support,atLeast(4)).requireRecentMfa();
        });
    }

    @Test void freeTrialStartsOnceAndRemainsExpiredAfterDeletingInvitation() throws Exception {
        inSchema(f->{
            var start=java.time.Instant.parse("2026-12-01T03:00:00Z");
            var initial=new PlanEntitlementService(f.jdbc,new ObjectMapper(),Clock.fixed(start,java.time.ZoneOffset.UTC));
            assertNull(f.call(()->initial.current(f.customer)).get("expiresAt"));
            f.run(()->initial.firstPublish(f.customer));
            var expiry=start.plus(java.time.Duration.ofHours(72));
            assertEquals(expiry,f.call(()->initial.current(f.customer)).get("expiresAt"));
            var later=new PlanEntitlementService(f.jdbc,new ObjectMapper(),Clock.fixed(start.plusSeconds(3600),java.time.ZoneOffset.UTC));
            f.run(()->later.firstPublish(f.customer));
            assertEquals(expiry,f.call(()->later.current(f.customer)).get("expiresAt"));
            var expired=new PlanEntitlementService(f.jdbc,new ObjectMapper(),Clock.fixed(expiry,java.time.ZoneOffset.UTC));
            assertThrows(vn.thiepcuoi.plan.PlanFeatureException.class,()->f.run(()->expired.requirePublic(f.customer)));
            f.jdbc.update("DELETE FROM wedding_invitations WHERE id=?",f.invitation);
            assertThrows(vn.thiepcuoi.plan.PlanFeatureException.class,()->f.run(()->expired.requireCreate(f.customer)));
            assertEquals(expiry,f.call(()->expired.current(f.customer)).get("expiresAt"));
            assertThrows(org.springframework.dao.DataAccessException.class,()->f.jdbc.update("UPDATE users SET first_free_published_at=NULL WHERE id=?",f.customer));
        });
    }

    @Test void draftsDoNotConsumePublishedInvitationQuotaAndConcurrentPublishingIsBounded() throws Exception {
        inSchema(f->{
            UUID template=f.jdbc.queryForObject("SELECT template_id FROM wedding_invitations WHERE id=?",UUID.class,f.invitation);
            var second=UUID.randomUUID();
            f.jdbc.update("INSERT INTO wedding_invitations(id,user_id,template_id,slug,groom_name,bride_name,wedding_date,venue_name,venue_address,invitation_message,is_published) VALUES(?,?,?,?,'QA Groom','QA Bride',CURRENT_TIMESTAMP,'QA Venue','QA Address','QA invitation',false)",second,f.customer,template,"quota-"+UUID.randomUUID());
            f.jdbc.update("INSERT INTO wedding_invitations(id,user_id,template_id,slug,groom_name,bride_name,wedding_date,venue_name,venue_address,invitation_message,is_published) VALUES(?,?,?,?,'QA Groom','QA Bride',CURRENT_TIMESTAMP,'QA Venue','QA Address','QA invitation',false)",UUID.randomUUID(),f.customer,template,"quota-"+UUID.randomUUID());
            var initialUsage=(Map<?,?>)f.call(()->f.packages.account(f.customer).get("usage"));
            assertEquals(0L,initialUsage.get("invitations"));
            f.run(()->f.packages.requireCreate(f.customer));
            f.run(()->f.packages.requireCreate(f.customer));
            f.run(()->f.jdbc.update("UPDATE wedding_invitations SET is_published=true WHERE id=?",f.invitation));
            assertEquals(1L,((Map<?,?>)f.call(()->f.packages.account(f.customer).get("usage"))).get("invitations"));
            assertThrows(vn.thiepcuoi.plan.PlanFeatureException.class,()->f.run(()->f.packages.requirePublishSlot(f.customer,second)));
            f.run(()->f.jdbc.update("UPDATE wedding_invitations SET is_published=false WHERE id=?",f.invitation));
            assertDoesNotThrow(()->f.run(()->f.packages.requirePublishSlot(f.customer,second)));
            f.jdbc.update("UPDATE wedding_invitations SET is_published=false WHERE id=?",second);
            var barrier=new CyclicBarrier(2);
            try(var pool=Executors.newFixedThreadPool(2)) {
                var a=pool.submit(()->attemptPublish(f,barrier,f.invitation));var b=pool.submit(()->attemptPublish(f,barrier,second));
                assertNotEquals(a.get(20,TimeUnit.SECONDS),b.get(20,TimeUnit.SECONDS));
            }
            assertEquals(1,f.jdbc.queryForObject("SELECT count(*) FROM wedding_invitations WHERE user_id=? AND is_published=true",Integer.class,f.customer));
        });
    }

    @Test void settingsFailClosedWithoutProviderSecretAndMfaGatePrecedesWrites() throws Exception {
        inSchema(f->{
            var noKey=new AdminCommerceService(f.jdbc,new ObjectMapper(),f.support,"",f.packages);var config=paymentSettings(true,"1234567890");assertThrows(AdminAuthFailure.class,()->f.run(()->noKey.updatePayments(config)));assertFalse((Boolean)((Map<?,?>)((Map<?,?>)f.service.snapshot().get("settings")).get("payments")).get("sepayEnabled"));
            doThrow(new AdminAuthFailure(403,"STEP_UP_REQUIRED: authenticate")).when(f.support).requireRecentMfa();assertThrows(AdminAuthFailure.class,()->f.run(()->f.service.updatePlan("PREMIUM",Map.of())));assertThrows(AdminAuthFailure.class,()->f.run(()->f.service.updatePayments(config)));assertTrue(f.count("pricing_plan_versions")>=6);
            doThrow(new AdminAuthFailure(401,"No Owner authority")).when(f.support).actor();assertThrows(AdminAuthFailure.class,()->f.service.snapshot());
        });
    }

    private static Map<String,Object> refund(String ref,int amount){return Map.of("transactionRef",ref,"amountVnd",amount,"reason","Verified manual outgoing refund","evidence","Bank statement confirming completed transfer "+ref);}
    private static Map<String,Object> expense(String status,int amount){return new LinkedHashMap<>(Map.of("requestId",UUID.randomUUID().toString(),"title","QA hosting expense","category","INFRASTRUCTURE","amountVnd",amount,"date",LocalDate.now().toString(),"status",status,"note","Test only","evidence","Paid bank receipt","reason","Verified operating cost"));}
    private static Map<String,Object> funding(String type,int amount){return new LinkedHashMap<>(Map.of("requestId",UUID.randomUUID().toString(),"title","QA Owner capital","type",type,"amountVnd",amount,"date",LocalDate.now().toString(),"source","Owner personal bank","note","Test only","evidence","Bank statement for capital","reason","Confirmed financing flow"));}
    private static Map<String,Object> paymentSettings(boolean enabled,String account){return new LinkedHashMap<>(Map.of("bankName","QA Bank","bankBin","970422","accountNumber",account,"accountHolder","QA OWNER","transferPrefix","TC","webhookUrl","https://example.invalid/api/v1/webhooks/sepay","gatewayFeePercent",0,"refundWindowDays",7,"sepayEnabled",enabled,"reason","Verified test-only bank receiver"));}
    private static Map<String,Object> event(long id,String content,int amount,String receiver,String ref){return new LinkedHashMap<>(Map.of("id",id,"gateway","QA Bank","transactionDate","2026-12-07 09:00:00","accountNumber",receiver,"content",content,"code",content,"transferType","in","transferAmount",amount,"referenceCode",ref));}
    private static int parallel(Runnable first,Runnable second) throws Exception {
        var barrier=new CyclicBarrier(2);try(var pool=Executors.newFixedThreadPool(2)){var a=pool.submit(()->attempt(barrier,first));var b=pool.submit(()->attempt(barrier,second));return a.get(20,TimeUnit.SECONDS)+b.get(20,TimeUnit.SECONDS);}
    }
    private static int attempt(CyclicBarrier barrier,Runnable action) throws Exception {barrier.await(10,TimeUnit.SECONDS);try{action.run();return 1;}catch(AdminAuthFailure expectedConflict){assertEquals(409,expectedConflict.status());return 0;}}
    private static final class Fixture {
        final JdbcTemplate jdbc;final TransactionTemplate transaction;final AdminOperationsSupport support=mock(AdminOperationsSupport.class);final AdminCommerceService service;final PlanEntitlementService packages;
        final UUID owner=UUID.randomUUID(),customer=UUID.randomUUID(),invitation=UUID.randomUUID(),legacy=UUID.randomUUID();
        Fixture(String url){var ds=new DriverManagerDataSource(url,"postgres","postgres");jdbc=new JdbcTemplate(ds);transaction=new TransactionTemplate(new DataSourceTransactionManager(ds));when(support.actor()).thenReturn(owner);packages=new PlanEntitlementService(jdbc,new ObjectMapper(),Clock.systemUTC());service=new AdminCommerceService(jdbc,new ObjectMapper(),support,PROVIDER_KEY,packages);}
        void run(Runnable action){transaction.executeWithoutResult(s->action.run());}
        <T>T call(Supplier<T> action){return transaction.execute(s->action.get());}
        void payments(boolean enabled,String account){run(()->service.updatePayments(paymentSettings(enabled,account)));}
        OrderResponse create(String code,UUID invite){return call(()->service.createCustomerOrder(customer,new CreateOrderRequest(code,invite)));}
        Map<String,Object> confirmation(String ref,int amount,String account){return Map.of("transactionRef",ref,"receivedAmountVnd",amount,"receiverAccount",account,"evidence","Bank receipt "+ref,"reason","Verified exact transfer" );}
        Map<String,Object> plan() {
            var vip = ((List<?>) service.snapshot().get("plans")).stream()
                    .map(row -> (Map<?,?>) row)
                    .filter(row -> "VIP".equals(row.get("code")))
                    .findFirst().orElseThrow();
            var result = new LinkedHashMap<String,Object>();
            vip.forEach((key, value) -> result.put((String) key, value));
            return result;
        }
        int paidGrants(){return jdbc.queryForObject("SELECT count(*) FROM entitlement_grants WHERE order_id IS NOT NULL",Integer.class);}
        int count(String table){return jdbc.queryForObject("SELECT count(*) FROM "+table,Integer.class);}
        String status(UUID order){return jdbc.queryForObject("SELECT payment_status FROM pricing_orders WHERE id=?",String.class,order);}
        boolean published(){return jdbc.queryForObject("SELECT is_published FROM wedding_invitations WHERE id=?",Boolean.class,invitation);}
        BigDecimal cash(){return jdbc.queryForObject("SELECT COALESCE(sum(amount_vnd*cash_direction),0) FROM finance_ledger",BigDecimal.class);}
    }
    @FunctionalInterface private interface Work{void run(Fixture fixture)throws Exception;}
    private static void inSchema(Work work)throws Exception{
        String schema="commerce_qa_"+UUID.randomUUID().toString().replace("-","");String url=LOCAL+"?currentSchema="+schema;
        try{
            Flyway.configure().dataSource(url,"postgres","postgres").schemas(schema).defaultSchema(schema).target("20").load().migrate();var f=new Fixture(url);
            f.jdbc.update("INSERT INTO users(id,email,password_hash,full_name,role) VALUES (?,'owner-commerce@example.invalid','unused-test-hash','QA Owner','OWNER'),(?,'customer-commerce@example.invalid','unused-test-hash','QA Customer','USER')",f.owner,f.customer);
            UUID template=UUID.randomUUID();
            f.jdbc.update("INSERT INTO wedding_templates(id,slug,name,description,style_category,color_code,color_label,thumbnail_url,preview_url,source,code) VALUES(?,'commerce-qa-template','QA template','Test-only description','CLASSIC','#ffffff','White','https://example.invalid/thumbnail.png','https://example.invalid/preview','LOVEA','QA-COMMERCE')",template);
            f.jdbc.update("INSERT INTO wedding_invitations(id,user_id,template_id,slug,groom_name,bride_name,wedding_date,venue_name,venue_address,invitation_message,is_published) VALUES(?,?,?,'commerce-qa-invitation','QA Groom','QA Bride',CURRENT_TIMESTAMP,'QA Venue','QA Address','QA invitation',false)",f.invitation,f.customer,template);
            f.jdbc.update("INSERT INTO pricing_orders(id,user_id,plan_code,amount_vnd,payment_status,transaction_ref) VALUES(?,?,'PREMIUM',399000,'PAID','LEGACY-399000')",f.legacy,f.customer);
            Flyway.configure().dataSource(url,"postgres","postgres").schemas(schema).defaultSchema(schema).target("24").load().migrate();work.run(f);
        }finally{assertTrue(schema.matches("commerce_qa_[a-f0-9]{32}"));try(var c=DriverManager.getConnection(LOCAL,"postgres","postgres");var s=c.createStatement()){s.execute("DROP SCHEMA IF EXISTS "+schema+" CASCADE");}}
    }
    private static boolean attemptPublish(Fixture f,CyclicBarrier barrier,UUID invitation)throws Exception{
        barrier.await(10,TimeUnit.SECONDS);
        try{f.run(()->{f.packages.requirePublishSlot(f.customer,invitation);f.jdbc.update("UPDATE wedding_invitations SET is_published=true WHERE id=?",invitation);});return true;}
        catch(vn.thiepcuoi.plan.PlanFeatureException expected){assertEquals("INVITATION_LIMIT_REACHED",expected.code());return false;}
    }
}
