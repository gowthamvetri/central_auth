package com.auth.authservice.repository;

import com.auth.authservice.model.SessionActivityLog;
import com.auth.authservice.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public interface SessionActivityLogRepository extends JpaRepository<SessionActivityLog, Long> {
    
    Page<SessionActivityLog> findByUser(User user, Pageable pageable);
    
    Page<SessionActivityLog> findByClientId(String clientId, Pageable pageable);
    
    Page<SessionActivityLog> findByEventType(SessionActivityLog.EventType eventType, Pageable pageable);
    
    Page<SessionActivityLog> findByUserEmail(String userEmail, Pageable pageable);
    
    Page<SessionActivityLog> findByUserEmailAndTimestampBetween(
            String userEmail,
            Instant startTime,
            Instant endTime,
            Pageable pageable);
    
    Page<SessionActivityLog> findByUserEmailAndClientIdAndTimestampBetween(
            String userEmail,
            String clientId,
            Instant startTime,
            Instant endTime,
            Pageable pageable);
    
    @Query("SELECT s FROM SessionActivityLog s WHERE s.user = :user " +
           "AND s.clientId = :clientId " +
           "AND s.timestamp BETWEEN :startTime AND :endTime")
    Page<SessionActivityLog> findByUserAndClientIdAndTimestampBetween(
            @Param("user") User user,
            @Param("clientId") String clientId,
            @Param("startTime") Instant startTime,
            @Param("endTime") Instant endTime,
            Pageable pageable);
    
    @Query("SELECT s FROM SessionActivityLog s WHERE " +
           "(:userId IS NULL OR s.user.id = :userId) AND " +
           "(:clientId IS NULL OR s.clientId = :clientId) AND " +
           "(:eventType IS NULL OR s.eventType = :eventType) AND " +
           "(:result IS NULL OR s.result = :result) AND " +
           "s.timestamp BETWEEN :startTime AND :endTime " +
           "ORDER BY s.timestamp DESC")
    Page<SessionActivityLog> findByFilters(
            @Param("userId") Long userId,
            @Param("clientId") String clientId,
            @Param("eventType") SessionActivityLog.EventType eventType,
            @Param("result") SessionActivityLog.EventResult result,
            @Param("startTime") Instant startTime,
            @Param("endTime") Instant endTime,
            Pageable pageable);
    
    @Query("SELECT COUNT(s) FROM SessionActivityLog s WHERE s.user = :user " +
           "AND s.eventType = 'LOGIN_FAILURE' " +
           "AND s.timestamp > :since")
    long countFailedLoginAttempts(@Param("user") User user, @Param("since") Instant since);
}
