package com.auth.authservice.repository;

import com.auth.authservice.model.Application;
import com.auth.authservice.model.RefreshToken;
import com.auth.authservice.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByToken(String token);

    int deleteByUser(User user);
    
    int deleteByUserAndApplication(User user, Application application);
}

