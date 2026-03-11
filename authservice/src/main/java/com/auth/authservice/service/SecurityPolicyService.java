package com.auth.authservice.service;

import com.auth.authservice.model.Application;
import com.auth.authservice.model.ClientSecurityPolicy;
import com.auth.authservice.model.User;
import com.auth.authservice.repository.ApplicationRepository;
import com.auth.authservice.repository.ClientSecurityPolicyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

/**
 * Manages per-application security policies and enforcement.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SecurityPolicyService {

    private final ApplicationRepository applicationRepository;
    private final ClientSecurityPolicyRepository policyRepository;

    /**
     * Get security policy for a client application.
     * Creates default policy if none exists.
     */
    @Transactional
    public ClientSecurityPolicy getPolicyForClient(String clientId) {
        Application application = applicationRepository.findByClientId(clientId)
                .orElseThrow(() -> new RuntimeException("Application not found: " + clientId));
        
        return policyRepository.findByApplication(application)
                .orElseGet(() -> createDefaultPolicy(application));
    }

    /**
     * Create default security policy for an application.
     */
    @Transactional
    public ClientSecurityPolicy createDefaultPolicy(Application application) {
        ClientSecurityPolicy policy = ClientSecurityPolicy.createDefault(application);
        return policyRepository.save(policy);
    }

    /**
     * Update security policy for an application.
     */
    @Transactional
    public ClientSecurityPolicy updatePolicy(String clientId, ClientSecurityPolicy policyUpdate) {
        Application application = applicationRepository.findByClientId(clientId)
                .orElseThrow(() -> new RuntimeException("Application not found: " + clientId));
        
        ClientSecurityPolicy existing = policyRepository.findByApplication(application)
                .orElse(ClientSecurityPolicy.createDefault(application));
        
        // Update fields
        existing.setAccessTokenTtl(policyUpdate.getAccessTokenTtl());
        existing.setRefreshTokenTtl(policyUpdate.getRefreshTokenTtl());
        existing.setMaxConcurrentSessions(policyUpdate.getMaxConcurrentSessions());
        existing.setMaxRefreshTokenReuse(policyUpdate.getMaxRefreshTokenReuse());
        existing.setRequireReauthOnIpChange(policyUpdate.getRequireReauthOnIpChange());
        existing.setForceMfa(policyUpdate.getForceMfa());
        existing.setAllowConcurrentLogins(policyUpdate.getAllowConcurrentLogins());
        
        return policyRepository.save(existing);
    }

    /**
     * Calculate access token expiry based on policy.
     */
    public Instant calculateAccessTokenExpiry(ClientSecurityPolicy policy) {
        return Instant.now().plusSeconds(policy.getAccessTokenTtl());
    }

    /**
     * Calculate refresh token expiry based on policy.
     */
    public Instant calculateRefreshTokenExpiry(ClientSecurityPolicy policy) {
        return Instant.now().plusSeconds(policy.getRefreshTokenTtl());
    }

    /**
     * Validate if IP change requires re-authentication.
     */
    public boolean requiresReauthOnIpChange(ClientSecurityPolicy policy, String previousIp, String currentIp) {
        if (!policy.getRequireReauthOnIpChange()) {
            return false;
        }
        
        if (previousIp == null || currentIp == null) {
            return false;
        }
        
        return !previousIp.equals(currentIp);
    }

    /**
     * Check if MFA is required for this application.
     */
    public boolean requiresMfa(ClientSecurityPolicy policy) {
        return policy.getForceMfa();
    }

    /**
     * Check if concurrent logins are allowed.
     */
    public boolean allowsConcurrentLogins(ClientSecurityPolicy policy) {
        return policy.getAllowConcurrentLogins();
    }

    /**
     * Get maximum concurrent sessions allowed.
     */
    public int getMaxConcurrentSessions(ClientSecurityPolicy policy) {
        return policy.getMaxConcurrentSessions();
    }

    /**
     * Get maximum refresh token reuse count.
     */
    public int getMaxRefreshTokenReuse(ClientSecurityPolicy policy) {
        return policy.getMaxRefreshTokenReuse();
    }
}
