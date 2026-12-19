-- ============================================================
-- SKILL-SYNC VIEWS
-- ============================================================

-- View 1: Student full profile with derived age
CREATE OR REPLACE VIEW vw_student_profile AS
SELECT
    s.user_id,
    un.first_name,
    un.middle_name,
    un.last_name,
    CONCAT(un.first_name, ' ', COALESCE(un.middle_name, ''), ' ', un.last_name) AS full_name,
    TIMESTAMPDIFF(YEAR, s.dob, CURDATE()) AS age,
    s.dept_name,
    s.current_cgpa,
    s.grad_year,
    s.gender,
    s.nationality,
    u.email,
    u.is_active,
    (SELECT COUNT(*) FROM Applications a WHERE a.student_id = s.user_id) AS total_applications,
    (SELECT COUNT(*) FROM Applications a WHERE a.student_id = s.user_id AND a.status = 'hired') AS placements
FROM Students s
JOIN Users u ON s.user_id = u.user_id
JOIN User_Names un ON s.user_id = un.user_id;

-- View 2: Job listing with company and drive info (for Netflix-style cards)
CREATE OR REPLACE VIEW vw_job_listings AS
SELECT
    jp.job_id,
    jp.title,
    jp.description,
    jp.base_pay,
    jp.variable_pay,
    (jp.base_pay + jp.variable_pay) AS total_ctc,
    jp.perks,
    jp.min_cgpa,
    jp.is_active,
    jp.created_at,
    rd.drive_id,
    rd.drive_name,
    rd.start_date,
    rd.end_date,
    rd.status AS drive_status,
    rd.venue,
    c.company_id,
    c.company_name,
    c.website,
    (SELECT COUNT(*) FROM Job_Skills js WHERE js.job_id = jp.job_id AND js.is_mandatory = TRUE) AS mandatory_skill_count,
    (SELECT COUNT(*) FROM Applications a WHERE a.job_id = jp.job_id) AS application_count
FROM Job_Profiles jp
JOIN Recruitment_Drives rd ON jp.drive_id = rd.drive_id
JOIN Companies c ON rd.company_id = c.company_id
WHERE c.approval_status = 'approved'
  AND jp.is_active = TRUE;

-- View 3: Application status view (student's application tracker)
CREATE OR REPLACE VIEW vw_application_tracker AS
SELECT
    a.application_id,
    a.student_id,
    CONCAT(un.first_name, ' ', un.last_name) AS student_name,
    jp.title                AS job_title,
    c.company_name,
    rd.drive_name,
    a.status,
    a.match_score,
    a.applied_at,
    (SELECT COUNT(*) FROM Interview_Rounds ir WHERE ir.drive_id = rd.drive_id) AS total_rounds
FROM Applications a
JOIN Students s ON a.student_id = s.user_id
JOIN User_Names un ON s.user_id = un.user_id
JOIN Job_Profiles jp ON a.job_id = jp.job_id
JOIN Recruitment_Drives rd ON jp.drive_id = rd.drive_id
JOIN Companies c ON rd.company_id = c.company_id;

-- View 4: Admin statistics overview (for Bento Grid)
CREATE OR REPLACE VIEW vw_admin_stats AS
SELECT
    (SELECT COUNT(*) FROM Users WHERE role_type = 'student') AS total_students,
    (SELECT COUNT(*) FROM Users WHERE role_type = 'company') AS total_companies,
    (SELECT COUNT(*) FROM Companies WHERE approval_status = 'approved') AS approved_companies,
    (SELECT COUNT(*) FROM Companies WHERE approval_status = 'pending') AS pending_companies,
    (SELECT COUNT(*) FROM Recruitment_Drives WHERE status = 'live') AS live_drives,
    (SELECT COUNT(*) FROM Applications) AS total_applications,
    (SELECT COUNT(*) FROM Applications WHERE status = 'hired') AS total_placements,
    (SELECT COUNT(*) FROM Job_Profiles WHERE is_active = TRUE) AS active_jobs,
    (SELECT COUNT(*) FROM Skills_Master) AS total_skills;

-- View 5: Skill gap analysis (for Company Dashboard)
CREATE OR REPLACE VIEW vw_skill_gap AS
SELECT
    a.application_id,
    a.student_id,
    a.job_id,
    sm.skill_name,
    js.is_mandatory,
    CASE WHEN ss.student_id IS NOT NULL THEN TRUE ELSE FALSE END AS student_has_skill
FROM Applications a
JOIN Job_Skills js ON a.job_id = js.job_id
JOIN Skills_Master sm ON js.skill_id = sm.skill_id
LEFT JOIN Student_Skills ss ON a.student_id = ss.student_id AND js.skill_id = ss.skill_id;

-- View 6: Placement status per student (derived — not stored)
CREATE OR REPLACE VIEW vw_placement_status AS
SELECT
    s.user_id,
    CONCAT(un.first_name, ' ', un.last_name) AS name,
    s.dept_name,
    s.current_cgpa,
    CASE
        WHEN EXISTS (
            SELECT 1 FROM Applications a
            WHERE a.student_id = s.user_id AND a.status = 'hired'
        ) THEN 'Placed'
        WHEN EXISTS (
            SELECT 1 FROM Applications a
            WHERE a.student_id = s.user_id AND a.status IN ('offered', 'interviewing')
        ) THEN 'In Process'
        WHEN EXISTS (
            SELECT 1 FROM Applications a
            WHERE a.student_id = s.user_id
        ) THEN 'Applied'
        ELSE 'Not Applied'
    END AS placement_status
FROM Students s
JOIN User_Names un ON s.user_id = un.user_id;
