package com.skillsync.controller;

import com.skillsync.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final JdbcTemplate jdbc;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthController(JdbcTemplate jdbc, PasswordEncoder encoder, JwtService jwt) {
        this.jdbc = jdbc;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    public record RegisterRequest(
            @NotBlank @Size(max=50) String username,
            @NotBlank @Email @Size(max=100) String email,
            @NotBlank @Size(min=8, max=72) String password,
            @NotBlank String role_type,
            @NotBlank @Size(max=50) String first_name,
            @NotBlank @Size(max=50) String last_name,
            @Size(max=50) String middle_name) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

    @PostMapping("/register")
    public Map<String, Object> register(@Valid @RequestBody RegisterRequest req) {
        if (!java.util.List.of("student", "company", "officer").contains(req.role_type())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid role_type");
        }
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM Users WHERE email=? OR username=?",
                Integer.class, req.email(), req.username());
        if (count != null && count > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email or username already registered.");
        }
        return jdbc.execute((org.springframework.jdbc.core.ConnectionCallback<Map<String,Object>>) con -> {
            con.setAutoCommit(false);
            try (var userStmt = con.prepareStatement(
                    "INSERT INTO Users (username,password_hash,email,role_type) VALUES (?,?,?,?)",
                    java.sql.Statement.RETURN_GENERATED_KEYS)) {
                userStmt.setString(1, req.username());
                userStmt.setString(2, encoder.encode(req.password()));
                userStmt.setString(3, req.email());
                userStmt.setString(4, req.role_type());
                userStmt.executeUpdate();
                long userId;
                try (var keys = userStmt.getGeneratedKeys()) {
                    if (!keys.next()) throw new IllegalStateException("Could not create user");
                    userId = keys.getLong(1);
                }
                try (var nameStmt = con.prepareStatement(
                        "INSERT INTO User_Names (user_id,first_name,middle_name,last_name) VALUES (?,?,?,?)")) {
                    nameStmt.setLong(1, userId);
                    nameStmt.setString(2, req.first_name());
                    nameStmt.setString(3, req.middle_name());
                    nameStmt.setString(4, req.last_name());
                    nameStmt.executeUpdate();
                }
                con.commit();
                return Map.of("message", "Registered successfully", "user_id", userId);
            } catch (java.sql.SQLException | RuntimeException ex) {
                con.rollback();
                throw ex;
            } finally {
                con.setAutoCommit(true);
            }
        });
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest req) {
        var users = jdbc.queryForList("SELECT user_id, username, password_hash, role_type, is_active FROM Users WHERE email=?", req.email());
        if (users.isEmpty()) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        Map<String,Object> user = users.get(0);
        if (!encoder.matches(req.password(), String.valueOf(user.get("password_hash")))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        Object activeValue = user.get("is_active");
        boolean active = activeValue instanceof Boolean b ? b
                : activeValue instanceof Number n && n.intValue() == 1;
        if (!active) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is inactive.");
        }
        long id = ((Number) user.get("user_id")).longValue();
        String role = String.valueOf(user.get("role_type"));
        String username = String.valueOf(user.get("username"));
        Map<String,Object> response = new LinkedHashMap<>();
        response.put("access_token", jwt.createToken(id, role, username));
        response.put("token_type", "bearer");
        response.put("user_id", id);
        response.put("role_type", role);
        response.put("username", username);
        return response;
    }
}
