package com.skillsync.controller;

import com.skillsync.security.AppUser;
import com.skillsync.util.Access;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/skills")
public class SkillController {
    private final JdbcTemplate jdbc;
    public SkillController(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public record SkillRequest(@NotBlank String skill_name, String category) {}

    @GetMapping("/")
    public List<Map<String,Object>> all() {
        return jdbc.queryForList("SELECT * FROM Skills_Master ORDER BY category,skill_name");
    }

    @PostMapping("/")
    public Map<String,Object> create(@Valid @RequestBody SkillRequest body,
                                      @AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "officer");
        jdbc.update("INSERT INTO Skills_Master (skill_name,category) VALUES (?,?)",
                body.skill_name(), body.category() == null ? "General" : body.category());
        Long id = jdbc.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
        return Map.of("skill_id", id, "message", "Skill created");
    }

    @DeleteMapping("/{skillId}")
    public Map<String,String> delete(@PathVariable long skillId, @AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "officer");
        jdbc.update("DELETE FROM Skills_Master WHERE skill_id=?", skillId);
        return Map.of("message", "Skill deleted");
    }

    @GetMapping("/student/{studentId}")
    public List<Map<String,Object>> studentSkills(@PathVariable long studentId,
                                                   @AuthenticationPrincipal AppUser user) {
        if ("student".equals(user.role())) Access.requireSelfOrRole(user, studentId);
        else Access.requireRole(user, "company", "officer");
        return jdbc.queryForList("""
            SELECT sm.skill_id,sm.skill_name,sm.category,ss.proficiency_level
            FROM Student_Skills ss JOIN Skills_Master sm ON ss.skill_id=sm.skill_id
            WHERE ss.student_id=?
            """, studentId);
    }

    @PostMapping("/student/confirm")
    public Map<String,String> confirm(@RequestBody List<Long> skillIds,
                                       @AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "student");
        jdbc.update("DELETE FROM Student_Skills WHERE student_id=?", user.id());
        if (skillIds != null) {
            for (Long id : new LinkedHashSet<>(skillIds)) {
                jdbc.update("INSERT IGNORE INTO Student_Skills (student_id,skill_id) VALUES (?,?)", user.id(), id);
            }
        }
        return Map.of("message", (skillIds == null ? 0 : skillIds.size()) + " skills confirmed");
    }
}
