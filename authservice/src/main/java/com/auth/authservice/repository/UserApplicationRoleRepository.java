package com.auth.authservice.repository;

import com.auth.authservice.model.Application;
import com.auth.authservice.model.User;
import com.auth.authservice.model.UserApplicationRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserApplicationRoleRepository extends JpaRepository<UserApplicationRole, Long> {
    Optional<UserApplicationRole> findByUserAndApplication(User user, Application application);
    List<UserApplicationRole> findByUser(User user);
    List<UserApplicationRole> findByApplication(Application application);
    boolean existsByUserAndApplication(User user, Application application);
}
