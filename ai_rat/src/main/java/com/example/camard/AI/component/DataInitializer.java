package com.example.camard.AI.component;

import com.example.camard.AI.entity.Organization;
import com.example.camard.AI.entity.User;
import com.example.camard.AI.enums.OrganizationStatus;
import com.example.camard.AI.enums.Role;
import com.example.camard.AI.enums.UserStatus;
import com.example.camard.AI.repository.OrganizationRepository;
import com.example.camard.AI.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * DataInitializer - Seed database with test data on application startup
 * Creates default organization and admin test account if they don't exist
 */
@Slf4j
@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        log.info("=== DataInitializer: Starting database seed ===");

        // Create default organization if it doesn't exist
        Organization defaultOrg = organizationRepository.findByOrganizationName("Camard AI Test Org")
                .orElse(null);

        if (defaultOrg == null) {
            defaultOrg = Organization.builder()
                    .organizationName("Camard AI Test Org")
                    .organizationType("Testing")
                    .status(OrganizationStatus.ACTIVE)
                    .build();
            defaultOrg = organizationRepository.save(defaultOrg);
            log.info("✓ Default organization created: {}", defaultOrg.getId());
        } else {
            log.info("✓ Default organization already exists: {}", defaultOrg.getId());
        }

        // Create admin test account if it doesn't exist
        if (!userRepository.existsByEmail("admin@camardai.com")) {
            // Password: Admin@123
            // BCrypt hash: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LnS16X1oKK6
            User adminUser = User.builder()
                    .fullName("Admin User")
                    .email("admin@camardai.com")
                    .password("$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LnS16X1oKK6")
                    .phoneNumber("1234567890")
                    .role(Role.ADMIN)
                    .status(UserStatus.ACTIVE)
                    .organization(defaultOrg)
                    .department("Administration")
                    .build();
            userRepository.save(adminUser);
            log.info("✓ Admin test account created: admin@camardai.com (password: Admin@123)");
        } else {
            log.info("✓ Admin test account already exists");
        }

        // Create viewer test account if it doesn't exist
        if (!userRepository.existsByEmail("viewer@camardai.com")) {
            // Password: Viewer@123
            // BCrypt hash for "Viewer@123": $2a$10$vI8gYcvC.1fFrKnRHKiJJOc3qQJ3S8rvqI3WuB9QVbvA1vI8QH1y6
            User viewerUser = User.builder()
                    .fullName("Viewer User")
                    .email("viewer@camardai.com")
                    .password("$2a$10$vI8gYcvC.1fFrKnRHKiJJOc3qQJ3S8rvqI3WuB9QVbvA1vI8QH1y6")
                    .phoneNumber("9876543210")
                    .role(Role.VIEWER)
                    .status(UserStatus.ACTIVE)
                    .organization(defaultOrg)
                    .department("Operations")
                    .build();
            userRepository.save(viewerUser);
            log.info("✓ Viewer test account created: viewer@camardai.com (password: Viewer@123)");
        } else {
            log.info("✓ Viewer test account already exists");
        }

        // Create manager test account if it doesn't exist
        if (!userRepository.existsByEmail("manager@camardai.com")) {
            // Password: Manager@123
            // BCrypt hash for "Manager@123": $2a$10$pVrKqnXqXHnvM1LkC9dEQOJkQ8R1L7lKvL9Y2sZhR3K3k4L2Z8A8e
            User managerUser = User.builder()
                    .fullName("Manager User")
                    .email("manager@camardai.com")
                    .password("$2a$10$pVrKqnXqXHnvM1LkC9dEQOJkQ8R1L7lKvL9Y2sZhR3K3k4L2Z8A8e")
                    .phoneNumber("5555555555")
                    .role(Role.MANAGER)
                    .status(UserStatus.ACTIVE)
                    .organization(defaultOrg)
                    .department("Management")
                    .build();
            userRepository.save(managerUser);
            log.info("✓ Manager test account created: manager@camardai.com (password: Manager@123)");
        } else {
            log.info("✓ Manager test account already exists");
        }

        log.info("=== DataInitializer: Database seed completed ===");
    }
}
