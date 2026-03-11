package com.auth.authservice.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * Enable async processing for non-blocking operations.
 */
@Configuration
@EnableAsync
public class AsyncConfig {
}
