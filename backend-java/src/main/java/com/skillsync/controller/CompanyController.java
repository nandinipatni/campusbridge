package com.skillsync.controller;

import com.skillsync.security.AppUser;
import com.skillsync.util.Access;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {
    private final JdbcTemplate jdbc;
    public CompanyController(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public record CompanyRequest(@NotBlank String company_name, LocalDate est_date, String website,
                                 @NotBlank String city, @NotBlank String state,
                                 @NotBlank @Size(max=10) String pincode) {}

    @PostMapping("/register")
    public Map<String,Object> register(@Valid @RequestBody CompanyRequest body,
                                       @AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "company");
        return jdbc.execute((org.springframework.jdbc.core.ConnectionCallback<Map<String,Object>>) con -> {
            con.setAutoCommit(false);
            try (var ps = con.prepareStatement(
                    "INSERT INTO Companies (user_id,company_name,est_date,website,approval_status) VALUES (?,?,?,?,'pending')",
                    java.sql.Statement.RETURN_GENERATED_KEYS)) {
                ps.setLong(1, user.id()); ps.setString(2, body.company_name());
                ps.setObject(3, body.est_date()); ps.setString(4, body.website()); ps.executeUpdate();
                long companyId;
                try (var keys = ps.getGeneratedKeys()) { keys.next(); companyId = keys.getLong(1); }
                try (var address = con.prepareStatement(
                        "INSERT INTO Company_Addresses (company_id,city,state,pincode) VALUES (?,?,?,?)")) {
                    address.setLong(1, companyId); address.setString(2, body.city());
                    address.setString(3, body.state()); address.setString(4, body.pincode());
                    address.executeUpdate();
                }
                con.commit();
                return Map.of("company_id", companyId, "message", "Company registered, pending approval");
            } catch (java.sql.SQLException | RuntimeException ex) { con.rollback(); throw ex; }
            finally { con.setAutoCommit(true); }
        });
    }

    @GetMapping("/me")
    public Map<String,Object> me(@AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "company");
        var rows = jdbc.queryForList("""
            SELECT c.*, ca.city, ca.state, ca.pincode
            FROM Companies c LEFT JOIN Company_Addresses ca ON c.company_id=ca.company_id
            WHERE c.user_id=?
            """, user.id());
        return rows.isEmpty() ? null : rows.get(0);
    }

    @GetMapping("/")
    public List<Map<String,Object>> list(@AuthenticationPrincipal AppUser user) {
        return jdbc.queryForList("""
            SELECT c.company_id,c.company_name,c.website,c.approval_status,c.created_at,ca.city,ca.state
            FROM Companies c LEFT JOIN Company_Addresses ca ON c.company_id=ca.company_id
            WHERE c.approval_status='approved' ORDER BY c.company_name
            """);
    }
}
