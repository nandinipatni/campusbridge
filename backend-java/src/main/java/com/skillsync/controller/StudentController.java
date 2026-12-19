package com.skillsync.controller;

import com.skillsync.security.AppUser;
import com.skillsync.util.Access;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.nio.file.*;
import java.time.LocalDate;
import java.util.*;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    private final JdbcTemplate jdbc;
    private final Path uploadDir;

    public StudentController(JdbcTemplate jdbc, @Value("${app.upload-dir:uploads/resumes}") String uploadDir) {
        this.jdbc = jdbc;
        this.uploadDir = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    public record ProfileRequest(@NotBlank String dept_name, @NotNull LocalDate dob,
            @NotBlank String gender, String nationality,
            @NotNull @DecimalMin("0.0") @DecimalMax("10.0") Double current_cgpa,
            @NotNull @Min(2000) @Max(2100) Integer grad_year) {}

    @PostMapping("/profile")
    public Map<String,String> createProfile(@Valid @RequestBody ProfileRequest body,
                                             @AuthenticationPrincipal AppUser user) {
        Access.requireRole(user, "student");
        jdbc.update("""
            INSERT INTO Students (user_id,dept_name,dob,gender,nationality,current_cgpa,grad_year)
            VALUES (?,?,?,?,?,?,?)
            """, user.id(), body.dept_name(), body.dob(), body.gender(),
                body.nationality() == null ? "Indian" : body.nationality(),
                body.current_cgpa(), body.grad_year());
        return Map.of("message", "Profile created");
    }

    @GetMapping("/profile/me")
    public Map<String,Object> myProfile(@AuthenticationPrincipal AppUser user) {
        var rows = jdbc.queryForList("SELECT * FROM vw_student_profile WHERE user_id=?", user.id());
        return rows.isEmpty() ? null : rows.get(0);
    }

    @PostMapping("/resume/upload")
    public Map<String,Object> uploadResume(@RequestParam("file") MultipartFile file,
                                            @AuthenticationPrincipal AppUser user) throws Exception {
        Access.requireRole(user, "student");
        if (file.isEmpty() || file.getOriginalFilename() == null ||
                !file.getOriginalFilename().toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PDF files are accepted");
        }
        Files.createDirectories(uploadDir);
        String filename = UUID.randomUUID() + ".pdf";
        Path target = uploadDir.resolve(filename).normalize();
        if (!target.startsWith(uploadDir)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid file path");
        file.transferTo(target);
        String text;
        try (var document = Loader.loadPDF(target.toFile())) {
            text = new PDFTextStripper().getText(document).toLowerCase(Locale.ROOT);
        }
        List<Map<String,Object>> skills = jdbc.queryForList(
                "SELECT skill_id,skill_name,category FROM Skills_Master ORDER BY skill_name");
        List<Map<String,Object>> matched = new ArrayList<>();
        for (Map<String,Object> skill : skills) {
            String name = String.valueOf(skill.get("skill_name")).toLowerCase(Locale.ROOT);
            if (Pattern.compile("\\b" + Pattern.quote(name) + "\\b").matcher(text).find()) matched.add(skill);
        }
        String names = matched.stream().map(s -> String.valueOf(s.get("skill_name")))
                .collect(java.util.stream.Collectors.joining(","));
        jdbc.update("""
            INSERT INTO Resumes (student_id,file_path,parsed_skills_raw)
            VALUES (?,?,?)
            ON DUPLICATE KEY UPDATE file_path=VALUES(file_path),
              parsed_skills_raw=VALUES(parsed_skills_raw), uploaded_at=NOW()
            """, user.id(), target.toString(), names);
        Map<String,Object> response = new LinkedHashMap<>();
        response.put("message", "Resume uploaded and parsed");
        response.put("extracted_skills", matched);
        response.put("file_path", target.toString());
        return response;
    }
}
