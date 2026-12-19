package com.skillsync.controller;

import com.skillsync.security.AppUser;
import com.skillsync.util.Access;
import com.skillsync.util.ProcedureService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final JdbcTemplate jdbc;
    private final ProcedureService procedures;
    public AdminController(JdbcTemplate jdbc, ProcedureService procedures) {
        this.jdbc = jdbc; this.procedures = procedures;
    }

    @GetMapping("/stats")
    public Map<String,Object> stats(@AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "officer");
        return jdbc.queryForMap("SELECT * FROM vw_admin_stats");
    }

    @GetMapping("/companies/pending")
    public List<Map<String,Object>> pendingCompanies(@AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "officer");
        return jdbc.queryForList("""
            SELECT c.company_id,c.company_name,c.website,c.created_at,u.email,
                   un.first_name,un.last_name,ca.city,ca.state
            FROM Companies c JOIN Users u ON c.user_id=u.user_id
            JOIN User_Names un ON u.user_id=un.user_id
            LEFT JOIN Company_Addresses ca ON c.company_id=ca.company_id
            WHERE c.approval_status='pending' ORDER BY c.created_at ASC
            """);
    }

    @PostMapping("/companies/{companyId}/approve")
    public Map<String,String> approve(@PathVariable int companyId, @RequestParam String decision,
                                       @AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "officer");
        if (!List.of("approved", "rejected").contains(decision)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Decision must be 'approved' or 'rejected'");
        }
        String result = procedures.approveCompany(companyId, Math.toIntExact(user.id()), decision);
        procedures.throwIfError(result);
        return Map.of("message", result == null ? "Company " + decision : result);
    }

    @GetMapping("/placement-status")
    public List<Map<String,Object>> placementStatus(@AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "officer");
        return jdbc.queryForList("SELECT * FROM vw_placement_status ORDER BY placement_status");
    }

    @GetMapping("/skill-report")
    public List<Map<String,Object>> skillReport(@AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "officer");
        return procedures.bulkSkillReport();
    }
}
