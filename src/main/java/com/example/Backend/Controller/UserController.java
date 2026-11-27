package com.example.Backend.Controller;
 
import com.example.Backend.DTO.AuthResponse;
import com.example.Backend.Entity.User;
import com.example.Backend.Service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class UserController {

    @Autowired
    private UserService service;

    @Autowired
    private com.example.Backend.Repository.StudentRepository studentRepository;

    @Autowired
    private AuthenticationManager authenticationManager;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder(12);

    private static final java.util.regex.Pattern EMAIL_PATTERN =
            java.util.regex.Pattern.compile("^[A-Za-z0-9+_.-]+@(.+)$");

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (user.getName() == null || user.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(AuthResponse.builder()
                    .status("error")
                    .message("Full name is required")
                    .build());
        }
        if (user.getEmail() == null || user.getEmail().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(AuthResponse.builder()
                    .status("error")
                    .message("Email address is required")
                    .build());
        }
        String normalizedEmail = user.getEmail().trim().toLowerCase();
        if (!EMAIL_PATTERN.matcher(normalizedEmail).matches()) {
            return ResponseEntity.badRequest().body(AuthResponse.builder()
                    .status("error")
                    .message("Please enter a valid email address")
                    .build());
        }
        if (user.getPassword() == null || user.getPassword().length() < 6) {
            return ResponseEntity.badRequest().body(AuthResponse.builder()
                    .status("error")
                    .message("Password must be at least 6 characters long")
                    .build());
        }

        User existing = service.getUserByEmail(normalizedEmail);
        if (existing != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(AuthResponse.builder()
                    .status("error")
                    .message("This email address is already registered. Please sign in or use another email.")
                    .build());
        }

        user.setName(user.getName().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        // Security: Public registration always assigns the STUDENT role.
        user.setRole("STUDENT");

        if (user.getGender() == null) {
            user.setGender("N/A");
        }

        service.registerUser(user);

        // Also save student in student_details for backward compatibility
        try {
            com.example.Backend.Entity.Student student = new com.example.Backend.Entity.Student();
            student.setName(user.getName());
            student.setEmail(user.getEmail());
            student.setPassword(user.getPassword());
            student.setPhone(user.getPhone());
            student.setTargetCategory(user.getTargetCategory());
            studentRepository.save(student);
        } catch (Exception ignored) {
        }

        return ResponseEntity.ok(AuthResponse.builder()
                .status("success")
                .message("Student registered successfully")
                .id(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .role("STUDENT")
                .phone(user.getPhone())
                .targetCategory(user.getTargetCategory())
                .build());
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> loginUser(@RequestBody User user, HttpServletRequest request) {
        if (user.getEmail() == null || user.getPassword() == null) {
            return ResponseEntity.badRequest().body(AuthResponse.builder()
                    .status("error")
                    .message("Email and password are required")
                    .build());
        }

        String normalizedEmail = user.getEmail().trim().toLowerCase();

        try {
            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(normalizedEmail, user.getPassword())
            );

            SecurityContext securityContext = SecurityContextHolder.getContext();
            securityContext.setAuthentication(auth);

            HttpSession session = request.getSession(true);
            session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, securityContext);

            User dbUser = service.getUserByEmail(normalizedEmail);
            String role = dbUser != null ? dbUser.getRole() : "STUDENT";
            if (role == null || role.isBlank() || role.equalsIgnoreCase("USER")) {
                role = "STUDENT";
            }

            return ResponseEntity.ok(AuthResponse.builder()
                    .status("success")
                    .message("Login successful")
                    .id(dbUser != null ? dbUser.getId() : null)
                    .email(normalizedEmail)
                    .name(dbUser != null ? dbUser.getName() : normalizedEmail)
                    .role(role)
                    .phone(dbUser != null ? dbUser.getPhone() : null)
                    .targetCategory(dbUser != null ? dbUser.getTargetCategory() : null)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(AuthResponse.builder()
                    .status("error")
                    .message("Invalid email or password. Please verify your credentials and try again.")
                    .build());
        }
    }

    @GetMapping("/auth/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Not authenticated");
        }

        String email = authentication.getName();
        User dbUser = service.getUserByEmail(email);
        if (dbUser == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
        }

        String role = dbUser.getRole();
        if (role == null || role.isBlank() || role.equalsIgnoreCase("USER")) {
            role = "STUDENT";
        }

        return ResponseEntity.ok(AuthResponse.builder()
                .status("success")
                .id(dbUser.getId())
                .email(dbUser.getEmail())
                .name(dbUser.getName())
                .role(role)
                .phone(dbUser.getPhone())
                .targetCategory(dbUser.getTargetCategory())
                .build());
    }

    @PostMapping("/auth/logout")
    public ResponseEntity<?> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
        return ResponseEntity.ok("Logged out successfully");
    }
}
