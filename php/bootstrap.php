<?php
declare(strict_types=1);

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

const ELEARN_DB_HOST = '127.0.0.1';
const ELEARN_DB_PORT = 3307;
const ELEARN_DB_NAME = 'elearn_front';
const ELEARN_DB_USER = 'root';
const ELEARN_DB_PASS = '';

function elearn_db(): mysqli
{
    static $connection = null;

    if ($connection instanceof mysqli) {
        return $connection;
    }

    mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
    $connection = new mysqli(
        ELEARN_DB_HOST,
        ELEARN_DB_USER,
        ELEARN_DB_PASS,
        ELEARN_DB_NAME,
        ELEARN_DB_PORT
    );
    $connection->set_charset('utf8mb4');

    elearn_ensure_schema($connection);

    return $connection;
}

function elearn_ensure_schema(mysqli $connection): void
{
    static $ready = false;

    if ($ready) {
        return;
    }

    $queries = [
        "CREATE TABLE IF NOT EXISTS accounts (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            role ENUM('admin', 'student') NOT NULL,
            name VARCHAR(120) NOT NULL,
            email VARCHAR(190) NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            course_key VARCHAR(60) DEFAULT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE KEY uq_accounts_email (email)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
        "CREATE TABLE IF NOT EXISTS question_bank (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            course_key VARCHAR(60) NOT NULL,
            subject_key VARCHAR(120) NOT NULL,
            difficulty ENUM('Easy', 'Moderate', 'Hard') NOT NULL,
            prompt TEXT NOT NULL,
            option_a TEXT NOT NULL,
            option_b TEXT NOT NULL,
            option_c TEXT NOT NULL,
            option_d TEXT NOT NULL,
            correct_option ENUM('A', 'B', 'C', 'D') NOT NULL,
            explanation TEXT NOT NULL,
            is_active TINYINT(1) NOT NULL DEFAULT 1,
            created_by INT UNSIGNED DEFAULT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            KEY idx_questions_subject (course_key, subject_key, difficulty, is_active)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
        "CREATE TABLE IF NOT EXISTS quiz_attempts (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            attempt_uid VARCHAR(64) NOT NULL,
            student_id INT UNSIGNED NOT NULL,
            student_name VARCHAR(120) NOT NULL,
            course_key VARCHAR(60) NOT NULL,
            course_title VARCHAR(120) NOT NULL,
            subject_key VARCHAR(120) NOT NULL,
            subject_title VARCHAR(160) NOT NULL,
            score INT NOT NULL,
            total_questions INT NOT NULL,
            percentage DECIMAL(5,2) NOT NULL,
            warnings INT NOT NULL DEFAULT 0,
            answered_count INT NOT NULL DEFAULT 0,
            submit_reason VARCHAR(255) NOT NULL,
            started_at DATETIME NOT NULL,
            finished_at DATETIME NOT NULL,
            time_spent INT NOT NULL DEFAULT 0,
            review_json LONGTEXT NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            UNIQUE KEY uq_attempt_uid (attempt_uid),
            KEY idx_attempt_student (student_id, finished_at),
            KEY idx_attempt_course (course_key, subject_key, finished_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
        "CREATE TABLE IF NOT EXISTS help_tickets (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            student_id INT UNSIGNED NOT NULL,
            student_name VARCHAR(120) NOT NULL,
            category VARCHAR(120) NOT NULL,
            message TEXT NOT NULL,
            status ENUM('Open', 'Resolved') NOT NULL DEFAULT 'Open',
            resolution TEXT NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            KEY idx_help_student (student_id, created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
        "CREATE TABLE IF NOT EXISTS reschedule_requests (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            student_id INT UNSIGNED NOT NULL,
            student_name VARCHAR(120) NOT NULL,
            course_key VARCHAR(60) NOT NULL,
            course_title VARCHAR(120) NOT NULL,
            subject_key VARCHAR(120) NOT NULL,
            subject_title VARCHAR(160) NOT NULL,
            preferred_day VARCHAR(40) NOT NULL,
            preferred_time VARCHAR(80) NOT NULL,
            reason TEXT NOT NULL,
            status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
            admin_note TEXT NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            KEY idx_reschedule_student (student_id, created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
        "CREATE TABLE IF NOT EXISTS contact_messages (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            sender_name VARCHAR(120) NOT NULL,
            sender_email VARCHAR(190) NOT NULL,
            message TEXT NOT NULL,
            account_id INT UNSIGNED DEFAULT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    ];

    foreach ($queries as $query) {
        $connection->query($query);
    }

    $defaultAdminHash = password_hash('admin123', PASSWORD_DEFAULT);
    $seed = $connection->prepare(
        "INSERT INTO accounts (role, name, email, password_hash, course_key)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
            role = VALUES(role),
            name = VALUES(name),
            password_hash = VALUES(password_hash),
            course_key = VALUES(course_key)"
    );

    $adminRole = 'admin';
    $adminName = 'E-LEARN FRONT Admin';
    $adminEmail = 'admin@elearnfront.com';
    $adminCourse = null;
    $seed->bind_param('sssss', $adminRole, $adminName, $adminEmail, $defaultAdminHash, $adminCourse);
    $seed->execute();
    $seed->close();

    $ready = true;
}

function elearn_json_input(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function elearn_send_json(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function elearn_request_data(): array
{
    return array_merge($_GET, $_POST, elearn_json_input());
}

function elearn_require_method(string $method): void
{
    if (strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET') !== strtoupper($method)) {
        elearn_send_json([
            'success' => false,
            'message' => 'Invalid request method.'
        ], 405);
    }
}

function elearn_public_account(array $account): array
{
    return [
        'id' => (int) $account['id'],
        'role' => $account['role'],
        'name' => $account['name'],
        'email' => $account['email'],
        'courseKey' => $account['course_key'] ?? null,
        'createdAt' => $account['created_at'] ?? null
    ];
}

function elearn_current_account(): ?array
{
    if (!isset($_SESSION['account']) || !is_array($_SESSION['account'])) {
        return null;
    }

    return $_SESSION['account'];
}

function elearn_require_account(?string $role = null): array
{
    $account = elearn_current_account();
    if (!$account) {
        elearn_send_json([
            'success' => false,
            'message' => 'Please log in first.'
        ], 401);
    }

    if ($role !== null && ($account['role'] ?? null) !== $role) {
        elearn_send_json([
            'success' => false,
            'message' => 'You do not have permission for this action.'
        ], 403);
    }

    return $account;
}

function elearn_set_session(array $account): void
{
    $_SESSION['account'] = elearn_public_account($account);
}

function elearn_attempt_row(array $row): array
{
    return [
        'attemptId' => $row['attempt_uid'],
        'studentId' => (int) $row['student_id'],
        'studentName' => $row['student_name'],
        'courseKey' => $row['course_key'],
        'courseTitle' => $row['course_title'],
        'subjectKey' => $row['subject_key'],
        'subjectTitle' => $row['subject_title'],
        'score' => (int) $row['score'],
        'total' => (int) $row['total_questions'],
        'percentage' => (float) $row['percentage'],
        'warnings' => (int) $row['warnings'],
        'answeredCount' => (int) $row['answered_count'],
        'submitReason' => $row['submit_reason'],
        'startedAt' => $row['started_at'],
        'finishedAt' => $row['finished_at'],
        'timeSpent' => (int) $row['time_spent'],
        'review' => json_decode($row['review_json'], true) ?: []
    ];
}

function elearn_datetime_string(?string $value): string
{
    if ($value === null || trim($value) === '') {
        return date('Y-m-d H:i:s');
    }

    $timestamp = strtotime($value);
    if ($timestamp === false) {
        return date('Y-m-d H:i:s');
    }

    return date('Y-m-d H:i:s', $timestamp);
}

function elearn_average(array $values): int
{
    if (!$values) {
        return 0;
    }

    return (int) round(array_sum($values) / count($values));
}

function elearn_group_student_reports(array $students, array $attempts): array
{
    $reports = [];

    foreach ($students as $student) {
        $studentAttempts = array_values(array_filter($attempts, static function (array $attempt) use ($student): bool {
            return (int) $attempt['student_id'] === (int) $student['id'];
        }));

        $subjectAverages = [];
        foreach ($studentAttempts as $attempt) {
            $key = $attempt['course_title'] . '::' . $attempt['subject_title'];
            if (!isset($subjectAverages[$key])) {
                $subjectAverages[$key] = [
                    'courseTitle' => $attempt['course_title'],
                    'subjectTitle' => $attempt['subject_title'],
                    'scores' => []
                ];
            }
            $subjectAverages[$key]['scores'][] = (float) $attempt['percentage'];
        }

        $subjectRows = [];
        foreach ($subjectAverages as $item) {
            $subjectRows[] = [
                'courseTitle' => $item['courseTitle'],
                'subjectTitle' => $item['subjectTitle'],
                'average' => elearn_average($item['scores'])
            ];
        }

        usort($subjectRows, static function (array $left, array $right): int {
            return $right['average'] <=> $left['average'];
        });

        $latestAttempt = $studentAttempts;
        usort($latestAttempt, static function (array $left, array $right): int {
            return strcmp($right['finished_at'], $left['finished_at']);
        });

        $reports[] = [
            'studentId' => (int) $student['id'],
            'studentName' => $student['name'],
            'email' => $student['email'],
            'courseKey' => $student['course_key'],
            'attemptCount' => count($studentAttempts),
            'averagePercentage' => elearn_average(array_map(static function (array $attempt): float {
                return (float) $attempt['percentage'];
            }, $studentAttempts)),
            'bestSubject' => $subjectRows[0] ?? null,
            'weakSubject' => $subjectRows ? $subjectRows[count($subjectRows) - 1] : null,
            'latestAttempt' => isset($latestAttempt[0]) ? elearn_attempt_row($latestAttempt[0]) : null
        ];
    }

    usort($reports, static function (array $left, array $right): int {
        return $right['averagePercentage'] <=> $left['averagePercentage'];
    });

    return $reports;
}
