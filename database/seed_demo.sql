-- ============================================================
-- SKILL-SYNC DEMO SEED DATA
-- Run AFTER: schema.sql -> views.sql -> triggers.sql -> procedures.sql -> indexes.sql
--
-- Demo logins:
--   Officer : admin@skillsync.com    / admin123
--   Company : hr@google.com          / company123
--   Company : hr@microsoft.com       / company123
--   Company : hr@infosys.com         / company123
--   Student : arjun@student.edu      / student123
--   Student : priya@student.edu      / student123
--   Student : rahul@student.edu      / student123
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;

-- USERS
INSERT INTO Users (user_id, username, password_hash, email, role_type, is_active) VALUES
(1, 'admin',        '$2b$12$kVZZMMb//57DJBP2qxVhSOz/ofCQvCv3p9/OHl0yRioT5mSHGEUzm',   'admin@skillsync.com',   'officer', TRUE),
(2, 'google_hr',    '$2b$12$0Ab1QM03JSbc4abMqbUMXeXleWKy1NA0EawvVLha3cRREA0Top73y', 'hr@google.com',         'company', TRUE),
(3, 'microsoft_hr', '$2b$12$0Ab1QM03JSbc4abMqbUMXeXleWKy1NA0EawvVLha3cRREA0Top73y', 'hr@microsoft.com',      'company', TRUE),
(4, 'infosys_hr',   '$2b$12$0Ab1QM03JSbc4abMqbUMXeXleWKy1NA0EawvVLha3cRREA0Top73y', 'hr@infosys.com',        'company', TRUE),
(5, 'arjun_s',      '$2b$12$IHT30CvU6rMr9F.WmxeuSOhcuGMPxz4RinLB8BAeZGc6EeOoSLLMW', 'arjun@student.edu',     'student', TRUE),
(6, 'priya_m',      '$2b$12$IHT30CvU6rMr9F.WmxeuSOhcuGMPxz4RinLB8BAeZGc6EeOoSLLMW', 'priya@student.edu',     'student', TRUE),
(7, 'rahul_k',      '$2b$12$IHT30CvU6rMr9F.WmxeuSOhcuGMPxz4RinLB8BAeZGc6EeOoSLLMW', 'rahul@student.edu',     'student', TRUE);

-- USER NAMES
INSERT INTO User_Names (user_id, first_name, last_name) VALUES
(1, 'Admin',     'Officer'),
(2, 'Google',    'HR'),
(3, 'Microsoft', 'HR'),
(4, 'Infosys',   'HR'),
(5, 'Arjun',     'Sharma'),
(6, 'Priya',     'Mehta'),
(7, 'Rahul',     'Kumar');

-- PLACEMENT OFFICER
INSERT INTO Placement_Officers (user_id, employee_id, dept_alias, role_designation) VALUES
(1, 'EMP001', 'CDC', 'Chief Placement Officer');

-- COMPANIES
INSERT INTO Companies (company_id, user_id, company_name, website, approval_status, approved_by) VALUES
(1, 2, 'Google LLC',      'https://careers.google.com',    'approved', 1),
(2, 3, 'Microsoft Corp',  'https://careers.microsoft.com', 'approved', 1),
(3, 4, 'Infosys Limited', 'https://infosys.com/careers',   'approved', 1);

INSERT INTO Company_Addresses (company_id, city, state, pincode) VALUES
(1, 'Bengaluru', 'Karnataka',   '560001'),
(2, 'Hyderabad', 'Telangana',   '500032'),
(3, 'Pune',      'Maharashtra', '411057');

-- STUDENTS
INSERT INTO Students (user_id, dept_name, dob, gender, nationality, current_cgpa, grad_year) VALUES
(5, 'Computer Science',       '2002-03-15', 'male',   'Indian', 8.9, 2025),
(6, 'Information Technology', '2002-07-22', 'female', 'Indian', 9.2, 2025),
(7, 'Electronics',            '2001-11-10', 'male',   'Indian', 7.5, 2025);

-- STUDENT SKILLS
-- Arjun: Python(1), JavaScript(2), React(6), MySQL(12), Docker(16), ML(22)
INSERT INTO Student_Skills (student_id, skill_id, proficiency_level) VALUES
(5, 1,  'advanced'),
(5, 2,  'intermediate'),
(5, 6,  'intermediate'),
(5, 12, 'beginner'),
(5, 16, 'beginner'),
(5, 22, 'intermediate');

-- Priya: Python(1), JavaScript(2), TypeScript(5), React(6), PostgreSQL(13), AWS(18)
INSERT INTO Student_Skills (student_id, skill_id, proficiency_level) VALUES
(6, 1,  'advanced'),
(6, 2,  'advanced'),
(6, 5,  'intermediate'),
(6, 6,  'advanced'),
(6, 13, 'intermediate'),
(6, 18, 'beginner');

-- Rahul: Java(3), C++(4), MySQL(12), Git(20), Linux(21)
INSERT INTO Student_Skills (student_id, skill_id, proficiency_level) VALUES
(7, 3,  'advanced'),
(7, 4,  'intermediate'),
(7, 12, 'intermediate'),
(7, 20, 'advanced'),
(7, 21, 'intermediate');

-- RECRUITMENT DRIVES
-- Dates and statuses are aligned with the current demo timeline (November 2026).
INSERT INTO Recruitment_Drives (drive_id, company_id, drive_name, start_date, end_date, venue, status, created_by) VALUES
(1, 1, 'Google Campus Hiring 2026',   '2026-12-01', '2026-12-30', 'Online',    'upcoming', 1),
(2, 2, 'Microsoft India Internship',  '2027-01-01', '2027-01-20', 'Hyderabad', 'upcoming', 1),
(3, 3, 'Infosys Fresher Drive 2026',  '2026-11-15', '2026-12-15', 'Pune',      'upcoming', 1);

-- INTERVIEW ROUNDS
INSERT INTO Interview_Rounds (drive_id, round_num, round_type, platform) VALUES
(1, 1, 'aptitude',  'online'),
(1, 2, 'coding',    'online'),
(1, 3, 'technical', 'online'),
(1, 4, 'hr',        'online'),
(2, 1, 'aptitude',  'offline'),
(2, 2, 'coding',    'online'),
(2, 3, 'technical', 'offline'),
(2, 4, 'hr',        'offline'),
(3, 1, 'aptitude',  'offline'),
(3, 2, 'technical', 'offline'),
(3, 3, 'hr',        'offline');

-- JOB PROFILES
INSERT INTO Job_Profiles (job_id, drive_id, title, description, base_pay, variable_pay, perks, min_cgpa, is_active) VALUES
(1, 1, 'Software Engineer — L3',
 'Build distributed systems at Google. Impact billions of users.',
 2500000, 800000, 'Health insurance, RSUs, Free meals, Gym membership', 7.5, TRUE),

(2, 1, 'ML Engineer',
 'Develop ML models for Google Search and Ads teams.',
 2800000, 1000000, 'Health insurance, RSUs, Annual learning budget 1L', 8.0, TRUE),

(3, 2, 'Software Development Engineer',
 'Build cloud-native applications on Azure. Great growth opportunity.',
 2200000, 600000, 'Health insurance, RSUs, WFH allowance', 7.0, TRUE),

(4, 3, 'Systems Engineer',
 'Infosys Systems Engineer role — enterprise projects and training.',
 700000, 100000, 'PF, Mediclaim, Performance bonus', 6.0, TRUE);

-- JOB SKILLS
-- Google SWE (job 1): Python, JavaScript, Docker, MySQL
INSERT INTO Job_Skills (job_id, skill_id, is_mandatory) VALUES
(1, 1,  TRUE),
(1, 2,  TRUE),
(1, 16, FALSE),
(1, 12, FALSE);

-- Google ML (job 2): Python, Machine Learning, Deep Learning
INSERT INTO Job_Skills (job_id, skill_id, is_mandatory) VALUES
(2, 1,  TRUE),
(2, 22, TRUE),
(2, 23, FALSE);

-- Microsoft SDE (job 3): JavaScript, React, TypeScript, AWS
INSERT INTO Job_Skills (job_id, skill_id, is_mandatory) VALUES
(3, 2, TRUE),
(3, 6, TRUE),
(3, 5, FALSE),
(3, 18, FALSE);

-- Infosys SE (job 4): Java, MySQL, Git
INSERT INTO Job_Skills (job_id, skill_id, is_mandatory) VALUES
(4, 3,  TRUE),
(4, 12, TRUE),
(4, 20, FALSE);

-- APPLICATIONS
-- Every application timestamp falls within its corresponding drive dates.
INSERT INTO Applications (student_id, job_id, status, match_score, applied_at) VALUES
-- Arjun: Python+JS -> Google SWE 100%, interviewing
(5, 1, 'interviewing', 100.00, '2026-12-02 09:00:00'),
-- Arjun: Python+ML -> Google ML 100%
(5, 2, 'applied',      100.00, '2026-12-03 10:00:00'),
-- Priya: Python+JS -> Google SWE 100%, screening
(6, 1, 'screening',    100.00, '2026-12-02 11:00:00'),
-- Priya: JS+React -> Microsoft SDE 100%
(6, 3, 'applied',      100.00, '2027-01-03 09:00:00'),
-- Rahul: Java+MySQL -> Infosys SE 100%
(7, 4, 'applied',      100.00, '2026-11-16 08:00:00'),
-- Rahul: only Python (no JS) -> Google SWE 50%, rejected
(7, 1, 'rejected',     50.00, '2026-12-03 14:00:00');

SET FOREIGN_KEY_CHECKS = 1;

SELECT 'Demo seed complete!' AS status;
