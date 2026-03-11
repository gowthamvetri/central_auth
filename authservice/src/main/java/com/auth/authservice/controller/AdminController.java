package com.auth.authservice.controller;

import com.auth.authservice.dto.ActivityLogResponse;
import com.auth.authservice.model.SessionActivityLog;
import com.auth.authservice.repository.SessionActivityLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final SessionActivityLogRepository activityLogRepository;
    
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/dashboard")
    public String dashboard() {
        return "Admin dashboard accessed";
    }

    /**
     * Get activity logs with filtering and pagination.
     * Enterprise Feature #4: Session Activity Logging admin API.
     */
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/activity-logs")
    public ResponseEntity<Page<ActivityLogResponse>> getActivityLogs(
            @RequestParam(required = false) String email,
            @RequestParam(required = false) String clientId,
            @RequestParam(required = false) String eventType,
            @RequestParam(required = false) Long startTime, // Unix timestamp
            @RequestParam(required = false) Long endTime,   // Unix timestamp
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(defaultValue = "timestamp,desc") String[] sort) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(
                sort[1].equals("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                sort[0]
        ));

        Page<SessionActivityLog> logs;

        // Filter based on provided parameters
        if (email != null && clientId != null && startTime != null && endTime != null) {
            logs = activityLogRepository.findByUserEmailAndClientIdAndTimestampBetween(
                    email, clientId, 
                    Instant.ofEpochSecond(startTime), 
                    Instant.ofEpochSecond(endTime), 
                    pageable
            );
        } else if (email != null && startTime != null && endTime != null) {
            logs = activityLogRepository.findByUserEmailAndTimestampBetween(
                    email, 
                    Instant.ofEpochSecond(startTime), 
                    Instant.ofEpochSecond(endTime), 
                    pageable
            );
        } else if (clientId != null) {
            logs = activityLogRepository.findByClientId(clientId, pageable);
        } else if (email != null) {
            logs = activityLogRepository.findByUserEmail(email, pageable);
        } else {
            logs = activityLogRepository.findAll(pageable);
        }

        // Map to DTOs
        Page<ActivityLogResponse> response = logs.map(ActivityLogResponse::fromEntity);

        return ResponseEntity.ok(response);
    }

    /**
     * Get activity logs for a specific user.
     */
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/activity-logs/user/{email}")
    public ResponseEntity<List<ActivityLogResponse>> getUserActivityLogs(
            @PathVariable String email,
            @RequestParam(defaultValue = "20") int limit) {

        Pageable pageable = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "timestamp"));
        Page<SessionActivityLog> logs = activityLogRepository.findByUserEmail(email, pageable);

        List<ActivityLogResponse> response = logs.getContent().stream()
                .map(ActivityLogResponse::fromEntity)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    /**
     * Get activity logs for a specific application.
     */
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/activity-logs/client/{clientId}")
    public ResponseEntity<List<ActivityLogResponse>> getClientActivityLogs(
            @PathVariable String clientId,
            @RequestParam(defaultValue = "20") int limit) {

        Pageable pageable = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "timestamp"));
        Page<SessionActivityLog> logs = activityLogRepository.findByClientId(clientId, pageable);

        List<ActivityLogResponse> response = logs.getContent().stream()
                .map(ActivityLogResponse::fromEntity)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }
}

