-- ============================================================
-- SKILL-SYNC STORED PROCEDURES, CURSORS, FUNCTIONS
-- ============================================================

DELIMITER $$

-- FUNCTION 1: compute_match_score
DROP FUNCTION IF EXISTS compute_match_score $$
CREATE FUNCTION compute_match_score(
    p_student_id INT UNSIGNED,
    p_job_id     INT UNSIGNED
) RETURNS DECIMAL(5,2)
READS SQL DATA
DETERMINISTIC
BEGIN
    DECLARE v_total_mandatory   INT DEFAULT 0;
    DECLARE v_matched_mandatory INT DEFAULT 0;
    DECLARE v_score             DECIMAL(5,2) DEFAULT 0.00;

    SELECT COUNT(*) INTO v_total_mandatory
    FROM Job_Skills
    WHERE job_id = p_job_id AND is_mandatory = TRUE;

    SELECT COUNT(*) INTO v_matched_mandatory
    FROM Job_Skills js
    JOIN Student_Skills ss
        ON js.skill_id = ss.skill_id
        AND ss.student_id = p_student_id
    WHERE js.job_id = p_job_id AND js.is_mandatory = TRUE;

    IF v_total_mandatory = 0 THEN
        SET v_score = 100.00;
    ELSE
        SET v_score = ROUND((v_matched_mandatory / v_total_mandatory) * 100, 2);
    END IF;

    RETURN v_score;
END $$

-- PROCEDURE 1: one_click_apply
DROP PROCEDURE IF EXISTS one_click_apply $$
CREATE PROCEDURE one_click_apply(
    IN  p_student_id INT UNSIGNED,
    IN  p_job_id     INT UNSIGNED,
    OUT p_result     VARCHAR(100)
)
proc_label: BEGIN
    DECLARE v_min_cgpa       DECIMAL(4,2);
    DECLARE v_student_cgpa   DECIMAL(4,2);
    DECLARE v_drive_status   VARCHAR(20);
    DECLARE v_is_active      BOOLEAN;
    DECLARE v_match_score    DECIMAL(5,2);
    DECLARE v_already_applied INT DEFAULT 0;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_result = 'ERROR: Transaction failed. Rolled back.';
    END;

    START TRANSACTION;

    SELECT COUNT(*) INTO v_already_applied
    FROM Applications
    WHERE student_id = p_student_id AND job_id = p_job_id;

    IF v_already_applied > 0 THEN
        ROLLBACK;
        SET p_result = 'ERROR: Already applied to this job.';
        LEAVE proc_label;
    END IF;

    SELECT jp.min_cgpa, jp.is_active, rd.status
    INTO v_min_cgpa, v_is_active, v_drive_status
    FROM Job_Profiles jp
    JOIN Recruitment_Drives rd ON jp.drive_id = rd.drive_id
    WHERE jp.job_id = p_job_id;

    IF v_is_active = FALSE THEN
        ROLLBACK;
        SET p_result = 'ERROR: Job is no longer active.';
        LEAVE proc_label;
    END IF;

    IF v_drive_status NOT IN ('upcoming', 'live') THEN
        ROLLBACK;
        SET p_result = 'ERROR: Recruitment drive is not accepting applications.';
        LEAVE proc_label;
    END IF;

    SELECT current_cgpa INTO v_student_cgpa
    FROM Students WHERE user_id = p_student_id;

    IF v_student_cgpa < v_min_cgpa THEN
        ROLLBACK;
        SET p_result = CONCAT('ERROR: CGPA ', v_student_cgpa, ' is below required ', v_min_cgpa);
        LEAVE proc_label;
    END IF;

    SET v_match_score = compute_match_score(p_student_id, p_job_id);

    INSERT INTO Applications (student_id, job_id, match_score, status, applied_at)
    VALUES (p_student_id, p_job_id, v_match_score, 'applied', NOW());

    INSERT INTO Notifications (user_id, message, type)
    VALUES (
        p_student_id,
        CONCAT('Application submitted! Your skill match score is ', v_match_score, '%.'),
        'success'
    );

    COMMIT;
    SET p_result = CONCAT('SUCCESS: Applied with match score ', v_match_score, '%.');
END $$

-- PROCEDURE 2: finalize_placement
DROP PROCEDURE IF EXISTS finalize_placement $$
CREATE PROCEDURE finalize_placement(
    IN  p_application_id INT UNSIGNED,
    OUT p_result         VARCHAR(200)
)
BEGIN
    DECLARE v_student_id   INT UNSIGNED;
    DECLARE v_job_id       INT UNSIGNED;
    DECLARE v_job_title    VARCHAR(150);
    DECLARE v_company_name VARCHAR(150);
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_result = 'ERROR: finalize_placement failed. Rolled back.';
    END;

    SET SESSION TRANSACTION ISOLATION LEVEL SERIALIZABLE;
    START TRANSACTION;

    SELECT a.student_id, a.job_id, jp.title, c.company_name
    INTO v_student_id, v_job_id, v_job_title, v_company_name
    FROM Applications a
    JOIN Job_Profiles jp ON a.job_id = jp.job_id
    JOIN Recruitment_Drives rd ON jp.drive_id = rd.drive_id
    JOIN Companies c ON rd.company_id = c.company_id
    WHERE a.application_id = p_application_id
    FOR UPDATE;

    UPDATE Applications SET status = 'hired'
    WHERE application_id = p_application_id;

    INSERT INTO Notifications (user_id, message, type)
    VALUES (v_student_id, CONCAT('Congratulations! You have been hired for ', v_job_title, ' at ', v_company_name, '.'), 'success');

    UPDATE Applications SET status = 'rejected'
    WHERE job_id = v_job_id AND application_id != p_application_id AND status != 'hired';

    INSERT INTO Notifications (user_id, message, type)
    SELECT student_id, CONCAT('Your application for ', v_job_title, ' has been updated.'), 'info'
    FROM Applications
    WHERE job_id = v_job_id AND application_id != p_application_id AND status = 'rejected';

    UPDATE Job_Profiles SET is_active = FALSE WHERE job_id = v_job_id;

    COMMIT;
    SET p_result = CONCAT('SUCCESS: Student ', v_student_id, ' finalized as hired for job ', v_job_id, '.');
END $$

-- PROCEDURE 3: update_application_status
DROP PROCEDURE IF EXISTS update_application_status $$
CREATE PROCEDURE update_application_status(
    IN  p_application_id INT UNSIGNED,
    IN  p_new_status     VARCHAR(20),
    OUT p_result         VARCHAR(200)
)
proc_label: BEGIN
    DECLARE v_student_id INT UNSIGNED;
    DECLARE v_job_title  VARCHAR(150);
    DECLARE v_valid_transition BOOLEAN DEFAULT FALSE;
    DECLARE v_current_status VARCHAR(20);
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_result = 'ERROR: Status update failed. Rolled back.';
    END;

    START TRANSACTION;

    SELECT a.student_id, a.status, jp.title
    INTO v_student_id, v_current_status, v_job_title
    FROM Applications a
    JOIN Job_Profiles jp ON a.job_id = jp.job_id
    WHERE a.application_id = p_application_id
    FOR UPDATE;

    SET v_valid_transition = CASE
        WHEN v_current_status = 'applied'      AND p_new_status = 'screening'    THEN TRUE
        WHEN v_current_status = 'screening'    AND p_new_status = 'interviewing' THEN TRUE
        WHEN v_current_status = 'interviewing' AND p_new_status = 'offered'      THEN TRUE
        WHEN v_current_status = 'offered'      AND p_new_status = 'hired'        THEN TRUE
        WHEN p_new_status = 'rejected'                                            THEN TRUE
        ELSE FALSE
    END;

    IF v_valid_transition = FALSE THEN
        ROLLBACK;
        SET p_result = CONCAT('ERROR: Invalid transition from ', v_current_status, ' to ', p_new_status);
        LEAVE proc_label;
    END IF;

    UPDATE Applications SET status = p_new_status
    WHERE application_id = p_application_id;

    INSERT INTO Notifications (user_id, message, type)
    VALUES (
        v_student_id,
        CONCAT('Your application for "', v_job_title, '" has been moved to: ', UPPER(p_new_status)),
        CASE WHEN p_new_status = 'rejected' THEN 'warning'
             WHEN p_new_status = 'hired' THEN 'success'
             ELSE 'info' END
    );

    COMMIT;
    SET p_result = CONCAT('SUCCESS: Application ', p_application_id, ' moved to ', p_new_status);
END $$

-- PROCEDURE 4: bulk_skill_report (CURSOR demonstration)
DROP PROCEDURE IF EXISTS bulk_skill_report $$
CREATE PROCEDURE bulk_skill_report()
BEGIN
    DECLARE v_done          INT DEFAULT 0;
    DECLARE v_student_id    INT UNSIGNED;
    DECLARE v_first_name    VARCHAR(50);
    DECLARE v_last_name     VARCHAR(50);
    DECLARE v_skill_count   INT;
    DECLARE v_avg_score     DECIMAL(5,2);

    DECLARE student_cursor CURSOR FOR
        SELECT s.user_id, un.first_name, un.last_name
        FROM Students s
        JOIN Users u ON s.user_id = u.user_id
        JOIN User_Names un ON s.user_id = un.user_id
        WHERE u.is_active = TRUE;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;

    DROP TEMPORARY TABLE IF EXISTS skill_report_temp;
    CREATE TEMPORARY TABLE skill_report_temp (
        student_id  INT UNSIGNED,
        full_name   VARCHAR(150),
        skill_count INT,
        avg_score   DECIMAL(5,2)
    );

    OPEN student_cursor;

    cursor_loop: LOOP
        FETCH student_cursor INTO v_student_id, v_first_name, v_last_name;

        IF v_done = 1 THEN
            LEAVE cursor_loop;
        END IF;

        SELECT COUNT(*) INTO v_skill_count
        FROM Student_Skills
        WHERE student_id = v_student_id;

        SELECT COALESCE(AVG(match_score), 0) INTO v_avg_score
        FROM Applications
        WHERE student_id = v_student_id;

        INSERT INTO skill_report_temp (student_id, full_name, skill_count, avg_score)
        VALUES (v_student_id, CONCAT(v_first_name, ' ', v_last_name), v_skill_count, v_avg_score);

    END LOOP cursor_loop;

    CLOSE student_cursor;

    SELECT * FROM skill_report_temp ORDER BY avg_score DESC;
    DROP TEMPORARY TABLE IF EXISTS skill_report_temp;
END $$

-- PROCEDURE 5: approve_company
DROP PROCEDURE IF EXISTS approve_company $$
CREATE PROCEDURE approve_company(
    IN  p_company_id    INT UNSIGNED,
    IN  p_officer_id    INT UNSIGNED,
    IN  p_decision      VARCHAR(20),
    OUT p_result        VARCHAR(200)
)
proc_label: BEGIN
    DECLARE v_company_user_id INT UNSIGNED;
    DECLARE v_company_name    VARCHAR(150);
    DECLARE v_current_status  VARCHAR(20);
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_result = 'ERROR: approve_company failed.';
    END;

    START TRANSACTION;

    SELECT user_id, company_name, approval_status
    INTO v_company_user_id, v_company_name, v_current_status
    FROM Companies
    WHERE company_id = p_company_id
    FOR UPDATE;

    IF v_current_status != 'pending' THEN
        ROLLBACK;
        SET p_result = CONCAT('ERROR: Company already in status: ', v_current_status);
        LEAVE proc_label;
    END IF;

    UPDATE Companies
    SET approval_status = p_decision, approved_by = p_officer_id
    WHERE company_id = p_company_id;

    INSERT INTO Notifications (user_id, message, type)
    VALUES (
        v_company_user_id,
        CONCAT('Your company "', v_company_name, '" has been ', p_decision, ' by the placement office.'),
        CASE WHEN p_decision = 'approved' THEN 'success' ELSE 'warning' END
    );

    COMMIT;
    SET p_result = CONCAT('SUCCESS: Company ', p_company_id, ' has been ', p_decision);
END $$

DELIMITER ;
