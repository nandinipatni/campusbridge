-- ============================================================
-- SKILL-SYNC PLACEMENT MANAGEMENT SYSTEM
-- DATABASE SCHEMA — MySQL 8.0+
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS Notifications;
DROP TABLE IF EXISTS Feedback_Reports;
DROP TABLE IF EXISTS Applications;
DROP TABLE IF EXISTS Job_Skills;
DROP TABLE IF EXISTS Job_Profiles;
DROP TABLE IF EXISTS Interview_Rounds;
DROP TABLE IF EXISTS Recruitment_Drives;
DROP TABLE IF EXISTS Student_Skills;
DROP TABLE IF EXISTS Skills_Master;
DROP TABLE IF EXISTS Resumes;
DROP TABLE IF EXISTS Company_Addresses;
DROP TABLE IF EXISTS Companies;
DROP TABLE IF EXISTS Placement_Officers;
DROP TABLE IF EXISTS Students;
DROP TABLE IF EXISTS User_Contacts;
DROP TABLE IF EXISTS User_Names;
DROP TABLE IF EXISTS Users;
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- LEVEL 1: IDENTITY CORE
-- ============================================================

CREATE TABLE Users (
    user_id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email         VARCHAR(100) NOT NULL UNIQUE,
    role_type     ENUM('student', 'company', 'officer') NOT NULL,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_email_format CHECK (email LIKE '%@%.%')
) ENGINE=InnoDB;

CREATE TABLE User_Names (
    user_id     INT UNSIGNED PRIMARY KEY,
    first_name  VARCHAR(50) NOT NULL,
    middle_name VARCHAR(50) NULL,
    last_name   VARCHAR(50) NOT NULL,
    CONSTRAINT fk_unames_user FOREIGN KEY (user_id) REFERENCES Users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE User_Contacts (
    contact_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id      INT UNSIGNED NOT NULL,
    phone_number VARCHAR(15) NOT NULL,
    CONSTRAINT fk_ucontacts_user FOREIGN KEY (user_id) REFERENCES Users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT uq_user_phone UNIQUE (user_id, phone_number),
    CONSTRAINT chk_phone_len CHECK (CHAR_LENGTH(phone_number) >= 10)
) ENGINE=InnoDB;

-- ============================================================
-- LEVEL 2: ISA SPECIALIZATIONS
-- ============================================================

CREATE TABLE Students (
    user_id      INT UNSIGNED PRIMARY KEY,
    dept_name    VARCHAR(100) NOT NULL,
    dob          DATE NOT NULL,
    gender       ENUM('male', 'female', 'other') NOT NULL,
    nationality  VARCHAR(50) NOT NULL DEFAULT 'Indian',
    current_cgpa DECIMAL(4,2) NOT NULL,
    grad_year    YEAR NOT NULL,
    CONSTRAINT fk_students_user FOREIGN KEY (user_id) REFERENCES Users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_cgpa CHECK (current_cgpa >= 0.0 AND current_cgpa <= 10.0),
    CONSTRAINT chk_grad_year CHECK (grad_year >= 2000 AND grad_year <= 2100)
) ENGINE=InnoDB;

CREATE TABLE Placement_Officers (
    user_id          INT UNSIGNED PRIMARY KEY,
    employee_id      VARCHAR(20) NOT NULL UNIQUE,
    dept_alias       VARCHAR(50) NOT NULL,
    role_designation VARCHAR(100) NOT NULL,
    CONSTRAINT fk_officers_user FOREIGN KEY (user_id) REFERENCES Users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- LEVEL 3: COMPANIES
-- ============================================================

CREATE TABLE Companies (
    company_id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         INT UNSIGNED NOT NULL UNIQUE,
    company_name    VARCHAR(150) NOT NULL,
    est_date        DATE NULL,
    website         VARCHAR(255) NULL,
    approval_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    approved_by     INT UNSIGNED NULL,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_companies_user FOREIGN KEY (user_id) REFERENCES Users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_companies_officer FOREIGN KEY (approved_by) REFERENCES Users(user_id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE Company_Addresses (
    address_id  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    company_id  INT UNSIGNED NOT NULL UNIQUE,
    house_no    VARCHAR(20) NULL,
    street      VARCHAR(100) NULL,
    city        VARCHAR(50) NOT NULL,
    state       VARCHAR(50) NOT NULL,
    pincode     VARCHAR(10) NOT NULL,
    CONSTRAINT fk_caddr_company FOREIGN KEY (company_id) REFERENCES Companies(company_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- LEVEL 4: SKILLS
-- ============================================================

CREATE TABLE Skills_Master (
    skill_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    skill_name VARCHAR(100) NOT NULL UNIQUE,
    category   VARCHAR(50) NOT NULL DEFAULT 'General',
    CONSTRAINT chk_skill_name_len CHECK (CHAR_LENGTH(skill_name) >= 2)
) ENGINE=InnoDB;

CREATE TABLE Student_Skills (
    student_id        INT UNSIGNED NOT NULL,
    skill_id          INT UNSIGNED NOT NULL,
    proficiency_level ENUM('beginner', 'intermediate', 'advanced') NOT NULL DEFAULT 'beginner',
    PRIMARY KEY (student_id, skill_id),
    CONSTRAINT fk_sskills_student FOREIGN KEY (student_id) REFERENCES Students(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_sskills_skill FOREIGN KEY (skill_id) REFERENCES Skills_Master(skill_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- LEVEL 5: RECRUITMENT
-- ============================================================

CREATE TABLE Recruitment_Drives (
    drive_id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    company_id  INT UNSIGNED NOT NULL,
    drive_name  VARCHAR(200) NOT NULL,
    start_date  DATE NOT NULL,
    end_date    DATE NOT NULL,
    venue       VARCHAR(200) NULL,
    status      ENUM('upcoming', 'live', 'completed', 'cancelled') NOT NULL DEFAULT 'upcoming',
    created_by  INT UNSIGNED NOT NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_drives_company FOREIGN KEY (company_id) REFERENCES Companies(company_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_drives_officer FOREIGN KEY (created_by) REFERENCES Users(user_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_drive_dates CHECK (end_date >= start_date)
) ENGINE=InnoDB;

CREATE TABLE Interview_Rounds (
    drive_id     INT UNSIGNED NOT NULL,
    round_num    TINYINT UNSIGNED NOT NULL,
    round_type   ENUM('aptitude', 'technical', 'hr', 'group_discussion', 'coding') NOT NULL,
    platform     VARCHAR(100) NULL,
    scheduled_at DATETIME NULL,
    PRIMARY KEY (drive_id, round_num),
    CONSTRAINT fk_rounds_drive FOREIGN KEY (drive_id) REFERENCES Recruitment_Drives(drive_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_round_num CHECK (round_num >= 1 AND round_num <= 10)
) ENGINE=InnoDB;

CREATE TABLE Job_Profiles (
    job_id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    drive_id     INT UNSIGNED NOT NULL,
    title        VARCHAR(150) NOT NULL,
    description  TEXT NULL,
    base_pay     DECIMAL(12,2) NOT NULL,
    variable_pay DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    perks        TEXT NULL,
    min_cgpa     DECIMAL(4,2) NOT NULL DEFAULT 0.0,
    is_active    BOOLEAN NOT NULL DEFAULT TRUE,
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_jobs_drive FOREIGN KEY (drive_id) REFERENCES Recruitment_Drives(drive_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_base_pay CHECK (base_pay > 0),
    CONSTRAINT chk_var_pay CHECK (variable_pay >= 0),
    CONSTRAINT chk_min_cgpa CHECK (min_cgpa >= 0.0 AND min_cgpa <= 10.0)
) ENGINE=InnoDB;

CREATE TABLE Job_Skills (
    job_id       INT UNSIGNED NOT NULL,
    skill_id     INT UNSIGNED NOT NULL,
    is_mandatory BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (job_id, skill_id),
    CONSTRAINT fk_jskills_job FOREIGN KEY (job_id) REFERENCES Job_Profiles(job_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_jskills_skill FOREIGN KEY (skill_id) REFERENCES Skills_Master(skill_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- LEVEL 6: APPLICATIONS & FEEDBACK
-- ============================================================

CREATE TABLE Applications (
    application_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id     INT UNSIGNED NOT NULL,
    job_id         INT UNSIGNED NOT NULL,
    applied_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status         ENUM('applied', 'screening', 'interviewing', 'offered', 'hired', 'rejected') NOT NULL DEFAULT 'applied',
    match_score    DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    CONSTRAINT fk_apps_student FOREIGN KEY (student_id) REFERENCES Students(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_apps_job FOREIGN KEY (job_id) REFERENCES Job_Profiles(job_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT uq_student_job UNIQUE (student_id, job_id),
    CONSTRAINT chk_match_score CHECK (match_score >= 0.00 AND match_score <= 100.00)
) ENGINE=InnoDB;

CREATE TABLE Feedback_Reports (
    report_id  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    drive_id   INT UNSIGNED NOT NULL,
    round_num  TINYINT UNSIGNED NOT NULL,
    student_id INT UNSIGNED NOT NULL,
    officer_id INT UNSIGNED NOT NULL,
    rating     TINYINT NOT NULL,
    comments   TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_feedback_round FOREIGN KEY (drive_id, round_num) REFERENCES Interview_Rounds(drive_id, round_num)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_feedback_student FOREIGN KEY (student_id) REFERENCES Students(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_feedback_officer FOREIGN KEY (officer_id) REFERENCES Placement_Officers(user_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_rating CHECK (rating >= 1 AND rating <= 10),
    CONSTRAINT uq_feedback UNIQUE (drive_id, round_num, student_id)
) ENGINE=InnoDB;

-- ============================================================
-- LEVEL 7: RESUMES & NOTIFICATIONS
-- ============================================================

CREATE TABLE Resumes (
    resume_id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id        INT UNSIGNED NOT NULL UNIQUE,
    file_path         VARCHAR(500) NOT NULL,
    uploaded_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    parsed_skills_raw TEXT NULL,
    CONSTRAINT fk_resumes_student FOREIGN KEY (student_id) REFERENCES Students(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE Notifications (
    notification_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         INT UNSIGNED NOT NULL,
    message         TEXT NOT NULL,
    type            ENUM('info', 'success', 'warning', 'error') NOT NULL DEFAULT 'info',
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES Users(user_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- SEED DATA: Sample skills for demo
-- ============================================================
INSERT INTO Skills_Master (skill_name, category) VALUES
('Python', 'Programming'),
('JavaScript', 'Programming'),
('Java', 'Programming'),
('C++', 'Programming'),
('TypeScript', 'Programming'),
('React', 'Frontend'),
('Vue.js', 'Frontend'),
('Angular', 'Frontend'),
('Node.js', 'Backend'),
('FastAPI', 'Backend'),
('Django', 'Backend'),
('MySQL', 'Database'),
('PostgreSQL', 'Database'),
('MongoDB', 'Database'),
('Redis', 'Database'),
('Docker', 'DevOps'),
('Kubernetes', 'DevOps'),
('AWS', 'Cloud'),
('Azure', 'Cloud'),
('Git', 'Tools'),
('Linux', 'Tools'),
('Machine Learning', 'AI/ML'),
('Deep Learning', 'AI/ML'),
('Data Analysis', 'Data Science'),
('Communication', 'Soft Skill'),
('Problem Solving', 'Soft Skill'),
('Teamwork', 'Soft Skill'),
('Leadership', 'Soft Skill');
