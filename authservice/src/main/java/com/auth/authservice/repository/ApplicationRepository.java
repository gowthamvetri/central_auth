package com.auth.authservice.repository;

import com.auth.authservice.model.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    Optional<Application> findByClientId(String clientId);
    boolean existsByClientId(String clientId);
}
