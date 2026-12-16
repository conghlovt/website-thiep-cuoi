package vn.thiepcuoi.plan;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.ObjectMapper;
import java.time.*;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;

class PlanPolicyTest {
    @Test void customMusicIsVipOnlyWithoutRewritingHistoricalBenefits() {
        var oldBenefits=Map.<String,Object>of("features",Map.of("media.music",true));
        assertFalse(service.permissions(oldBenefits,"FREE").get("media.music.external"));
        assertFalse(service.permissions(oldBenefits,"BASIC").get("media.music.external"));
        assertTrue(service.permissions(oldBenefits,"VIP").get("media.music.external"));
        assertFalse(((Map<?,?>)oldBenefits.get("features")).containsKey("media.music.external"));
        assertFalse(service.permissions(Map.of("features",Map.of("media.music.external",true)),"BASIC").get("media.music.external"));
        assertFalse(service.permissions(Map.of("features",Map.of("media.music.external",false)),"VIP").get("media.music.external"));
    }
    final PlanEntitlementService service=new PlanEntitlementService(mock(JdbcTemplate.class),new ObjectMapper(),Clock.systemUTC());
    @Test void basicUsesCalendarYearsAcrossLeapDayInVietnam() {
        Instant activated=ZonedDateTime.of(2024,2,29,23,30,0,0,ZoneId.of("Asia/Ho_Chi_Minh")).toInstant();
        assertEquals(ZonedDateTime.of(2026,2,28,23,30,0,0,ZoneId.of("Asia/Ho_Chi_Minh")).toInstant(),PlanEntitlementService.expiry(activated,Map.of("durationUnit","CALENDAR_YEARS","durationValue",2)));
    }
    @Test void freeDoesNotStartAtActivationAndVipHasNoInventedEndDate() {
        assertNull(PlanEntitlementService.expiry(Instant.now(),Map.of("durationUnit","HOURS","durationValue",72)));
        assertNull(PlanEntitlementService.expiry(Instant.now(),Map.of("durationUnit","UNLIMITED")));
    }
    @Test void legacyCalendarTermsRemainTheirOwnTerm() {
        Instant now=Instant.parse("2026-12-08T00:00:00Z");
        assertEquals(now.atZone(ZoneId.of("Asia/Ho_Chi_Minh")).plusMonths(60).toInstant(),PlanEntitlementService.expiry(now,Map.of("validMonths",60)));
    }
    @Test void publicProjectionDoesNotDiscloseInternalPermissionsOrSnapshots() {
        var policy=new LinkedHashMap<String,Object>();policy.put("code","VIP");policy.put("name","VIP");policy.put("features",Map.of("guest.link.personal",true));policy.put("version",42);policy.put("receiverAccount","private");
        var result=service.publicPlan(policy);assertEquals("VIP",result.get("name"));assertFalse(result.containsKey("features"));assertFalse(result.containsKey("version"));assertFalse(result.containsKey("receiverAccount"));
        assertTrue(((Map<?,?>)result.get("comparison")).get("personalGuestLink").equals(true));
    }
    @Test void rejectsInventedFeatureKeysAndNonFreeZeroPriceRule() {
        var value=new LinkedHashMap<String,Object>();value.put("code","FREE");value.put("priceVnd",1);value.put("maxInvitations",1);value.put("durationUnit","HOURS");value.put("durationValue",72);value.put("features",Map.of("imaginary.permission",true));value.put("publicFeatures",List.of("Tất cả mẫu thiệp"));
        assertThrows(PlanFeatureException.class,()->service.validateConfiguration(value));value.put("priceVnd",0);assertThrows(PlanFeatureException.class,()->service.validateConfiguration(value));
    }
}
