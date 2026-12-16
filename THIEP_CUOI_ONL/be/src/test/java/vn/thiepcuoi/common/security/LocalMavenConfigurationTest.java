package vn.thiepcuoi.common.security;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.env.StandardEnvironment;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;
import static org.junit.jupiter.api.Assertions.*;

class LocalMavenConfigurationTest {
    private static final String FILE_KEY="isolated-local-file-signing-key-for-configuration-test";
    private static final String ENV_KEY="isolated-explicit-environment-signing-key-for-test";
    @TempDir Path directory;

    private StandardEnvironment isolatedEnvironment() {
        var environment=new StandardEnvironment();
        environment.getPropertySources().remove(StandardEnvironment.SYSTEM_ENVIRONMENT_PROPERTY_SOURCE_NAME);
        environment.getPropertySources().remove(StandardEnvironment.SYSTEM_PROPERTIES_PROPERTY_SOURCE_NAME);
        return environment;
    }
    private SpringApplicationBuilder application(StandardEnvironment environment) {
        return new SpringApplicationBuilder(JwtService.class).environment(environment)
                .web(WebApplicationType.NONE).logStartupInfo(false);
    }
    private String fileLocation() throws Exception {
        Path file=directory.resolve(".env");
        Files.writeString(file,"JWT_SECRET="+FILE_KEY+"\nADMIN_COOKIE_SECURE=false\n");
        return "--spring.config.additional-location="+file.toUri()+"[.properties]";
    }
    @Test void extensionlessLocalConfigSuppliesJwtAndHttpCookieWithoutShellExports() throws Exception {
        try(var context=application(isolatedEnvironment()).run(fileLocation(),"--spring.main.banner-mode=off")) {
            String token=context.getBean(JwtService.class).generateToken(UUID.randomUUID(),"qa@example.invalid","USER");
            assertTrue(new JwtService(FILE_KEY,60000).validateToken(token));
            assertFalse(context.getEnvironment().getProperty("app.admin.cookie-secure",Boolean.class));
        }
    }
    @Test void explicitEnvironmentOverridesLocalFile() throws Exception {
        var environment=isolatedEnvironment();
        environment.getPropertySources().addFirst(new MapPropertySource("explicit-environment",Map.of("JWT_SECRET",ENV_KEY,"ADMIN_COOKIE_SECURE","true")));
        try(var context=application(environment).run(fileLocation(),"--spring.main.banner-mode=off")) {
            String token=context.getBean(JwtService.class).generateToken(UUID.randomUUID(),"qa@example.invalid","USER");
            assertTrue(new JwtService(ENV_KEY,60000).validateToken(token));
            assertFalse(new JwtService(FILE_KEY,60000).validateToken(token));
            assertTrue(context.getEnvironment().getProperty("app.admin.cookie-secure",Boolean.class));
        }
    }
}
