-- ============================================================
-- SKILL-SYNC TRIGGERS
-- ============================================================

DELIMITER $$

-- TRIGGER 1: trg_before_application_insert
DROP TRIGGER IF EXISTS trg_before_application_insert $$
CREATE TRIGGER trg_before_application_insert
BEFORE INSERT ON Applications
FOR EACH ROW
BEGIN
    DECLARE v_already_hired INT DEFAULT 0;
    DECLARE v_drive_status  VARCHAR(20);
    DECLARE v_is_active     BOOLEAN;

    SELECT COUNT(*) INTO v_already_hired
    FROM Applications
    WHERE student_id = NEW.student_id AND status = 'hired';

    IF v_already_hired > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Student is already placed. Cannot apply to more jobs.';
    END IF;

    SELECT rd.status, jp.is_active
    INTO v_drive_status, v_is_active
    FROM Job_Profiles jp
    JOIN Recruitment_Drives rd ON jp.drive_id = rd.drive_id
    WHERE jp.job_id = NEW.job_id;

    IF v_is_active = FALSE THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'This job is no longer active.';
    END IF;

    IF v_drive_status NOT IN ('upcoming', 'live') THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'This recruitment drive is not currently accepting applications.';
    END IF;
END $$

-- TRIGGER 2: trg_after_application_insert
DROP TRIGGER IF EXISTS trg_after_application_insert $$
CREATE TRIGGER trg_after_application_insert
AFTER INSERT ON Applications
FOR EACH ROW
BEGIN
    DECLARE v_company_user_id INT UNSIGNED;
    DECLARE v_student_name    VARCHAR(150);
    DECLARE v_job_title       VARCHAR(150);

    SELECT c.user_id, jp.title
    INTO v_company_user_id, v_job_title
    FROM Job_Profiles jp
    JOIN Recruitment_Drives rd ON jp.drive_id = rd.drive_id
    JOIN Companies c ON rd.company_id = c.company_id
    WHERE jp.job_id = NEW.job_id;

    SELECT CONCAT(un.first_name, ' ', un.last_name)
    INTO v_student_name
    FROM User_Names un WHERE un.user_id = NEW.student_id;

    INSERT INTO Notifications (user_id, message, type)
    VALUES (
        v_company_user_id,
        CONCAT('New application received from ', v_student_name, ' for "', v_job_title, '" with match score ', NEW.match_score, '%.'),
        'info'
    );
END $$

-- TRIGGER 3: trg_before_drive_insert
DROP TRIGGER IF EXISTS trg_before_drive_insert $$
CREATE TRIGGER trg_before_drive_insert
BEFORE INSERT ON Recruitment_Drives
FOR EACH ROW
BEGIN
    DECLARE v_approval_status VARCHAR(20);

    SELECT approval_status INTO v_approval_status
    FROM Companies WHERE company_id = NEW.company_id;

    IF v_approval_status != 'approved' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Only approved companies can create recruitment drives.';
    END IF;
END $$

-- TRIGGER 4: trg_before_student_insert
DROP TRIGGER IF EXISTS trg_before_student_insert $$
CREATE TRIGGER trg_before_student_insert
BEFORE INSERT ON Students
FOR EACH ROW
BEGIN
    DECLARE v_role VARCHAR(20);

    SELECT role_type INTO v_role FROM Users WHERE user_id = NEW.user_id;

    IF v_role != 'student' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Cannot create student profile for a non-student user.';
    END IF;
END $$

-- TRIGGER 5: trg_after_company_approved
DROP TRIGGER IF EXISTS trg_after_company_approved $$
CREATE TRIGGER trg_after_company_approved
AFTER UPDATE ON Companies
FOR EACH ROW
BEGIN
    IF OLD.approval_status != 'approved' AND NEW.approval_status = 'approved' THEN
        INSERT INTO Notifications (user_id, message, type)
        SELECT u.user_id,
               CONCAT('Company "', NEW.company_name, '" has been approved and can now post jobs.'),
               'info'
        FROM Users u WHERE u.role_type = 'officer';
    END IF;
END $$

-- TRIGGER 6: trg_before_feedback_insert
DROP TRIGGER IF EXISTS trg_before_feedback_insert $$
CREATE TRIGGER trg_before_feedback_insert
BEFORE INSERT ON Feedback_Reports
FOR EACH ROW
BEGIN
    DECLARE v_applied INT DEFAULT 0;

    SELECT COUNT(*) INTO v_applied
    FROM Applications a
    JOIN Job_Profiles jp ON a.job_id = jp.job_id
    WHERE jp.drive_id = NEW.drive_id AND a.student_id = NEW.student_id;

    IF v_applied = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Cannot give feedback for a student who did not apply to this drive.';
    END IF;
END $$

DELIMITER ;
