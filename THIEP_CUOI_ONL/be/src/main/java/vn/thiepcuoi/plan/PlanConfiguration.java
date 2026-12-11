package vn.thiepcuoi.plan;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import java.time.Clock;

@Configuration
@EnableScheduling
public class PlanConfiguration {
    @Bean public Clock packageClock() {return Clock.systemUTC();}
}
