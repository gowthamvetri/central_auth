package com.auth.authservice.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "user_application_roles",
       uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "application_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserApplicationRole {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false)
    private Application application;

    @Column(nullable = false)
    private String role; // USER, ADMIN, MANAGER, etc. (specific to this application)

    @Builder.Default
    @Column(nullable = false)
    private Boolean active = true;
}
