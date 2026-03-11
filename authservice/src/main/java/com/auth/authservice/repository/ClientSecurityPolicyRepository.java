package com.auth.authservice.repository;

import com.auth.authservice.model.Application;
import com.auth.authservice.model.ClientSecurityPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ClientSecurityPolicyRepository extends JpaRepository<ClientSecurityPolicy, Long> {
    
    Optional<ClientSecurityPolicy> findByApplication(Application application);
    
    Optional<ClientSecurityPolicy> findByApplication_ClientId(String clientId);
    
    boolean existsByApplication(Application application);
}
