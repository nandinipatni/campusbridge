package com.skillsync.controller;

import com.skillsync.security.AppUser;
import com.skillsync.util.Access;
import com.skillsync.util.ProcedureService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {
    private final JdbcTemplate jdbc;
    private final ProcedureService procedures;
    public ApplicationController(JdbcTemplate jdbc, ProcedureService procedures) {
        this.jdbc = jdbc; this.procedures = procedures;
    }

    public record StatusRequest(@NotBlank String new_status) {}

    @PostMapping("/{jobId}/apply")
    public Map<String,String> apply(@PathVariable int jobId, @AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "student");
        String result = procedures.applyToJob(Math.toIntExact(user.id()), jobId);
        procedures.throwIfError(result);
        return Map.of("message", result == null ? "Applied successfully" : result);
    }

    @PatchMapping("/{applicationId}/status")
    public Map<String,String> updateStatus(@PathVariable int applicationId,
            @Valid @RequestBody StatusRequest body, @AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "company", "officer");
        if ("company".equals(user.role())) {
            Integer owns = jdbc.queryForObject("""
                SELECT COUNT(*) FROM Applications a
                JOIN Job_Profiles jp ON a.job_id=jp.job_id
                JOIN Recruitment_Drives rd ON jp.drive_id=rd.drive_id
                JOIN Companies c ON rd.company_id=c.company_id
                WHERE a.application_id=? AND c.user_id=?
                """, Integer.class, applicationId, user.id());
            if (owns == null || owns == 0) throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.FORBIDDEN, "This application does not belong to your company");
        }
        String result = procedures.updateApplicationStatus(applicationId, body.new_status());
        procedures.throwIfError(result);
        return Map.of("message", result == null ? "Status updated" : result);
    }

    @PostMapping("/{applicationId}/finalize")
    public Map<String,String> finalizePlacement(@PathVariable int applicationId,
                                                  @AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "company", "officer");
        if ("company".equals(user.role())) {
            Integer owns = jdbc.queryForObject("""
                SELECT COUNT(*) FROM Applications a
                JOIN Job_Profiles jp ON a.job_id=jp.job_id
                JOIN Recruitment_Drives rd ON jp.drive_id=rd.drive_id
                JOIN Companies c ON rd.company_id=c.company_id
                WHERE a.application_id=? AND c.user_id=?
                """, Integer.class, applicationId, user.id());
            if (owns == null || owns == 0) throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.FORBIDDEN, "This application does not belong to your company");
        }
        String result = procedures.finalizePlacement(applicationId);
        procedures.throwIfError(result);
        return Map.of("message", result == null ? "Placement finalized" : result);
    }

    @GetMapping("/my")
    public List<Map<String,Object>> mine(@AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "student");
        return jdbc.queryForList("""
            SELECT * FROM vw_application_tracker WHERE student_id=? ORDER BY applied_at DESC
            """, user.id());
    }

    @GetMapping("/job/{jobId}")
    public List<Map<String,Object>> forJob(@PathVariable long jobId,
                                            @AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "company", "officer");
        if ("company".equals(user.role())) {
            Integer owns = jdbc.queryForObject("""
                SELECT COUNT(*) FROM Job_Profiles jp JOIN Recruitment_Drives rd ON jp.drive_id=rd.drive_id
                JOIN Companies c ON rd.company_id=c.company_id WHERE jp.job_id=? AND c.user_id=?
                """, Integer.class, jobId, user.id());
            if (owns == null || owns == 0) throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.FORBIDDEN, "This job does not belong to your company");
        }
        return jdbc.queryForList("""
            SELECT a.application_id,a.student_id,a.status,a.match_score,a.applied_at,
                   CONCAT(un.first_name,' ',un.last_name) AS student_name,s.current_cgpa,s.dept_name
            FROM Applications a JOIN Students s ON a.student_id=s.user_id
            JOIN User_Names un ON s.user_id=un.user_id
            WHERE a.job_id=? ORDER BY a.match_score DESC
            """, jobId);
    }
}
