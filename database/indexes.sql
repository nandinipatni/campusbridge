-- ============================================================
-- SKILL-SYNC INDEX STRATEGY
-- ============================================================

-- Applications: most queried table
CREATE INDEX idx_applications_student    ON Applications(student_id);
CREATE INDEX idx_applications_job        ON Applications(job_id);
CREATE INDEX idx_applications_status     ON Applications(status);
CREATE INDEX idx_applications_score      ON Applications(match_score DESC);
CREATE INDEX idx_applications_applied_at ON Applications(applied_at DESC);

-- Job_Profiles
CREATE INDEX idx_jobs_drive    ON Job_Profiles(drive_id);
CREATE INDEX idx_jobs_active   ON Job_Profiles(is_active);

-- Recruitment_Drives
CREATE INDEX idx_drives_company ON Recruitment_Drives(company_id);
CREATE INDEX idx_drives_status  ON Recruitment_Drives(status);

-- Student_Skills
CREATE INDEX idx_sskills_skill ON Student_Skills(skill_id);

-- Job_Skills
CREATE INDEX idx_jskills_skill      ON Job_Skills(skill_id);
CREATE INDEX idx_jskills_mandatory  ON Job_Skills(is_mandatory);

-- Notifications
CREATE INDEX idx_notif_user_unread ON Notifications(user_id, is_read, created_at DESC);

-- Companies
CREATE INDEX idx_companies_approval ON Companies(approval_status);

-- Feedback_Reports
CREATE INDEX idx_feedback_drive   ON Feedback_Reports(drive_id, round_num);
CREATE INDEX idx_feedback_student ON Feedback_Reports(student_id);
