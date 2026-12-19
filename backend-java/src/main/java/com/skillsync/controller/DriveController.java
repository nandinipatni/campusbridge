package com.skillsync.controller;

import com.skillsync.security.AppUser;
import com.skillsync.util.Access;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/drives")
public class DriveController {
    private final JdbcTemplate jdbc;
    public DriveController(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public record RoundRequest(String round_type, String platform, LocalDateTime scheduled_at) {}
    public record DriveRequest(@NotNull Long company_id, @NotBlank String drive_name,
            @NotNull LocalDate start_date, @NotNull LocalDate end_date,
            String venue, List<RoundRequest> rounds) {}

    @PostMapping("/")
    public Map<String,Object> create(@Valid @RequestBody DriveRequest body,
                                      @AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "company", "officer");
        if (body.end_date().isBefore(body.start_date())) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST, "end_date must be on or after start_date");
        }
        if ("company".equals(user.role())) {
            Integer owns = jdbc.queryForObject("SELECT COUNT(*) FROM Companies WHERE company_id=? AND user_id=?",
                    Integer.class, body.company_id(), user.id());
            if (owns == null || owns == 0) throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.FORBIDDEN, "You can only create drives for your company");
        }
        return jdbc.execute((org.springframework.jdbc.core.ConnectionCallback<Map<String,Object>>) con -> {
            con.setAutoCommit(false);
            try (var ps = con.prepareStatement("""
                INSERT INTO Recruitment_Drives (company_id,drive_name,start_date,end_date,venue,created_by)
                VALUES (?,?,?,?,?,?)
                """, java.sql.Statement.RETURN_GENERATED_KEYS)) {
                ps.setLong(1, body.company_id()); ps.setString(2, body.drive_name());
                ps.setObject(3, body.start_date()); ps.setObject(4, body.end_date());
                ps.setString(5, body.venue()); ps.setLong(6, user.id()); ps.executeUpdate();
                long driveId;
                try (var keys = ps.getGeneratedKeys()) { keys.next(); driveId = keys.getLong(1); }
                List<RoundRequest> rounds = body.rounds() == null ? List.of() : body.rounds();
                try (var roundPs = con.prepareStatement("""
                    INSERT INTO Interview_Rounds (drive_id,round_num,round_type,platform,scheduled_at)
                    VALUES (?,?,?,?,?)
                    """)) {
                    int i=1;
                    for (RoundRequest round : rounds) {
                        if (i > 10) throw new IllegalArgumentException("A drive can have at most 10 rounds");
                        roundPs.setLong(1, driveId); roundPs.setInt(2, i++);
                        roundPs.setString(3, round.round_type() == null ? "technical" : round.round_type());
                        roundPs.setString(4, round.platform() == null ? "offline" : round.platform());
                        roundPs.setObject(5, round.scheduled_at()); roundPs.addBatch();
                    }
                    roundPs.executeBatch();
                }
                con.commit();
                return Map.of("drive_id", driveId, "message", "Drive created");
            } catch (java.sql.SQLException | RuntimeException ex) { con.rollback(); throw ex; }
            finally { con.setAutoCommit(true); }
        });
    }

    @GetMapping("/company/mine")
    public List<Map<String,Object>> mine(@AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "company", "officer");
        return jdbc.queryForList("""
            SELECT rd.*,c.company_name,COUNT(jp.job_id) AS job_count
            FROM Recruitment_Drives rd JOIN Companies c ON rd.company_id=c.company_id
            LEFT JOIN Job_Profiles jp ON rd.drive_id=jp.drive_id
            WHERE c.user_id=? GROUP BY rd.drive_id ORDER BY rd.created_at DESC
            """, user.id());
    }

    @GetMapping("/")
    public List<Map<String,Object>> all(@AuthenticationPrincipal AppUser user) {
        return jdbc.queryForList("""
            SELECT rd.*,c.company_name FROM Recruitment_Drives rd
            JOIN Companies c ON rd.company_id=c.company_id ORDER BY rd.start_date DESC
            """);
    }

    @GetMapping("/{driveId}/rounds")
    public List<Map<String,Object>> rounds(@PathVariable long driveId,
                                            @AuthenticationPrincipal AppUser user) {
        return jdbc.queryForList("SELECT * FROM Interview_Rounds WHERE drive_id=? ORDER BY round_num", driveId);
    }
}
