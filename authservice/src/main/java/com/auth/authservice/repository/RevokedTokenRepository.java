package com.auth.authservice.repository;

import com.auth.authservice.model.RevokedToken;
import com.auth.authservice.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public interface RevokedTokenRepository extends JpaRepository<RevokedToken, Long> {
    
    boolean existsByTokenHash(String tokenHash);
    
    List<RevokedToken> findByUser(User user);
    
    List<RevokedToken> findByUserAndClientId(User user, String clientId);
    
    @Modifying
    @Query("DELETE FROM RevokedToken r WHERE r.expiryDate < :now")
    void deleteExpiredTokens(@Param("now") Instant now);
    
    @Modifying
    @Query("DELETE FROM RevokedToken r WHERE r.user = :user")
    void deleteByUser(@Param("user") User user);
    
    @Modifying
    @Query("DELETE FROM RevokedToken r WHERE r.user = :user AND r.clientId = :clientId")
    void deleteByUserAndClientId(@Param("user") User user, @Param("clientId") String clientId);
}
