package com.skillsync.controller;

import com.skillsync.security.AppUser;
import com.skillsync.util.Access;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/jobs")
public class JobController {
    private final JdbcTemplate jdbc;
    public JobController(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public record JobRequest(@NotNull Long drive_id, @NotBlank String title, String description,
            @NotNull @Positive Double base_pay, @PositiveOrZero Double variable_pay,
            String perks, @DecimalMin("0.0") @DecimalMax("10.0") Double min_cgpa,
            List<Long> skill_ids, List<Long> mandatory_skill_ids) {}

    @GetMapping("/listings")
    public List<Map<String,Object>> listings() {
        return jdbc.queryForList("SELECT * FROM vw_job_listings ORDER BY created_at DESC");
    }

    @GetMapping("/{jobId}/skills")
    public List<Map<String,Object>> skills(@PathVariable long jobId) {
        return jdbc.queryForList("""
            SELECT sm.skill_id,sm.skill_name,sm.category,js.is_mandatory
            FROM Job_Skills js JOIN Skills_Master sm ON js.skill_id=sm.skill_id
            WHERE js.job_id=?
            """, jobId);
    }

    @GetMapping("/{jobId}/match/{studentId}")
    public Map<String,Object> match(@PathVariable long jobId, @PathVariable long studentId,
                                    @AuthenticationPrincipal AppUser user) {
        if (!"officer".equals(user.role()) && !"company".equals(user.role()) &&
                !("student".equals(user.role()) && user.id().equals(studentId))) {
            Access.requireRole(user, "officer", "company");
        }
        Double score = jdbc.queryForObject("SELECT compute_match_score(?,?)", Double.class, studentId, jobId);
        return Map.of("match_score", score == null ? 0.0 : score);
    }

    @GetMapping("/company/mine")
    public List<Map<String,Object>> companyJobs(@AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "company", "officer");
        return jdbc.queryForList("""
            SELECT jp.*,rd.drive_name,COUNT(a.application_id) AS application_count
            FROM Job_Profiles jp
            JOIN Recruitment_Drives rd ON jp.drive_id=rd.drive_id
            JOIN Companies c ON rd.company_id=c.company_id
            LEFT JOIN Applications a ON jp.job_id=a.job_id
            WHERE c.user_id=?
            GROUP BY jp.job_id ORDER BY jp.created_at DESC
            """, user.id());
    }

    @PostMapping("/")
    public Map<String,Object> create(@Valid @RequestBody JobRequest body,
                                     @AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "company", "officer");
        return jdbc.execute((org.springframework.jdbc.core.ConnectionCallback<Map<String,Object>>) con -> {
            con.setAutoCommit(false);
            try (var ps = con.prepareStatement("""
                    INSERT INTO Job_Profiles (drive_id,title,description,base_pay,variable_pay,perks,min_cgpa)
                    VALUES (?,?,?,?,?,?,?)
                    """, java.sql.Statement.RETURN_GENERATED_KEYS)) {
                ps.setLong(1, body.drive_id()); ps.setString(2, body.title());
                ps.setString(3, body.description()); ps.setDouble(4, body.base_pay());
                ps.setDouble(5, body.variable_pay() == null ? 0 : body.variable_pay());
                ps.setString(6, body.perks()); ps.setDouble(7, body.min_cgpa() == null ? 0 : body.min_cgpa());
                ps.executeUpdate();
                long jobId;
                try (var keys = ps.getGeneratedKeys()) { keys.next(); jobId = keys.getLong(1); }
                List<Long> skills = body.skill_ids() == null ? List.of() : body.skill_ids();
                List<Long> mandatory = body.mandatory_skill_ids() == null ? List.of() : body.mandatory_skill_ids();
                try (var skillPs = con.prepareStatement(
                        "INSERT INTO Job_Skills (job_id,skill_id,is_mandatory) VALUES (?,?,?)")) {
                    for (Long skillId : skills) {
                        skillPs.setLong(1, jobId); skillPs.setLong(2, skillId);
                        skillPs.setBoolean(3, mandatory.contains(skillId)); skillPs.addBatch();
                    }
                    skillPs.executeBatch();
                }
                con.commit();
                return Map.of("job_id", jobId, "message", "Job created successfully");
            } catch (java.sql.SQLException | RuntimeException ex) { con.rollback(); throw ex; }
            finally { con.setAutoCommit(true); }
        });
    }
}
