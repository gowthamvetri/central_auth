package com.auth.authservice.config;

import com.auth.authservice.model.Application;
import com.auth.authservice.model.User;
import com.auth.authservice.model.UserApplicationRole;
import com.auth.authservice.repository.ApplicationRepository;
import com.auth.authservice.repository.UserApplicationRoleRepository;
import com.auth.authservice.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * DATA SEEDING COMPLETELY DISABLED
 * 
 * To re-enable: Uncomment @Configuration annotation below
 * 
 * This class is disabled to prevent any dummy data from being loaded into the database.
 * Use API endpoints to register users and applications instead.
 */
// @Configuration
public class DataInitializer {

    // @Bean
    CommandLineRunner initDatabase(
            UserRepository userRepository,
            ApplicationRepository applicationRepository,
            UserApplicationRoleRepository userAppRoleRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {
            // Demo data initialization disabled
            System.out.println("ℹ️ Data seeding is disabled. Register users and applications via API endpoints.");
        };
    }
}
