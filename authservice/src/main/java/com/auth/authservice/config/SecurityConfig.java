package com.auth.authservice.config;

import com.auth.authservice.security.ClientAuthenticationFilter;
import com.auth.authservice.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final ClientAuthenticationFilter clientAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter,
                          ClientAuthenticationFilter clientAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.clientAuthenticationFilter = clientAuthenticationFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:5173", "http://localhost:5174"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true); // CRITICAL: Required for HTTPOnly cookies
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    /**
     * PRODUCTION-READY SECURITY CONFIGURATION
     * 
     * Features:
     * - HTTPOnly cookie support (setAllowCredentials: true)
     * - OAuth2-compliant Basic Auth (ClientAuthenticationFilter)
     * - Role-based access control (SUPER_ADMIN/ADMIN/USER)
     * - JWT-based stateless authentication
     * 
     * Public endpoints:
     * - /api/auth/** (register, login, refresh, logout)
     * - /api/client/register (self-service client registration)
     * - /api/health (health check)
     * 
     * Admin-only endpoints:
     * - /api/admin/** (activity logs, user management)
     * - /api/client/** (except register - app management)
     * 
     * Authenticated endpoints:
     * - /api/user/** (user profile, dashboard)
     */
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        // Public authentication endpoints
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/api/health").permitAll()
                        
                        // Public client registration (self-service)
                        .requestMatchers("/api/client/register").permitAll()
                        
                        // Public client details lookup (for dashboard)
                        .requestMatchers(HttpMethod.GET, "/api/client/*").permitAll()
                        
                        // Allow client credential authentication for user management
                        // Controller validates X-Client-ID and X-Client-Secret headers
                        .requestMatchers(HttpMethod.GET, "/api/client/*/users").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/client/add-user").permitAll()
                        .requestMatchers(HttpMethod.PUT, "/api/client/update-role").permitAll()
                        .requestMatchers(HttpMethod.DELETE, "/api/client/revoke-access").permitAll()
                        
                        // Super Admin only - Admin management
                        .requestMatchers("/api/admin/grant-admin").hasRole("SUPER_ADMIN")
                        
                        // Admin-only endpoints
                        .requestMatchers("/api/admin/**").hasAnyRole("ADMIN", "SUPER_ADMIN")
                        
                        // All other /api/client/** endpoints require ADMIN role
                        // This is a catch-all and must come AFTER specific rules
                        .requestMatchers("/api/client/**").hasAnyRole("ADMIN", "SUPER_ADMIN")
                        
                        // Authenticated user endpoints
                        .requestMatchers("/api/user/**").authenticated()
                        
                        // All other requests require authentication
                        .anyRequest().authenticated()
                )
                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                org.springframework.security.config.http.SessionCreationPolicy.STATELESS
                        )
                )
                .formLogin(form -> form.disable())
                .httpBasic(basic -> basic.disable())
                // OAuth2-compliant client authentication (Basic Auth)
                .addFilterBefore(clientAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
                // JWT token authentication
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        http.headers(headers -> headers.frameOptions(frame -> frame.disable()));

        return http.build();
    }
}