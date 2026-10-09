<?php
declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

function api_data(): array
{
    return elearn_request_data();
}

function api_account_by_email(string $email, string $role): ?array
{
    $statement = elearn_db()->prepare(
        "SELECT id, role, name, email, password_hash, course_key, created_at
         FROM accounts
         WHERE email = ? AND role = ?
         LIMIT 1"
    );
    $statement->bind_param('ss', $email, $role);
    $statement->execute();
    $result = $statement->get_result()->fetch_assoc() ?: null;
    $statement->close();

    return $result ?: null;
}

function api_fetch_attempts(?int $studentId = null): array
{
    $connection = elearn_db();

    if ($studentId !== null) {
        $statement = $connection->prepare(
            "SELECT * FROM quiz_attempts
             WHERE student_id = ?
             ORDER BY finished_at DESC"
        );
        $statement->bind_param('i', $studentId);
    } else {
        $statement = $connection->prepare(
            "SELECT * FROM quiz_attempts
             ORDER BY finished_at DESC"
        );
    }

    $statement->execute();
    $rows = $statement->get_result()->fetch_all(MYSQLI_ASSOC);
    $statement->close();

    return $rows;
}

function api_fetch_leaderboard(string $courseKey): array
{
    $statement = elearn_db()->prepare(
        "SELECT student_id, student_name, AVG(percentage) AS avg_percentage
         FROM quiz_attempts
         WHERE course_key = ?
         GROUP BY student_id, student_name
         ORDER BY avg_percentage DESC, student_name ASC"
    );
    $statement->bind_param('s', $courseKey);
    $statement->execute();
    $rows = $statement->get_result()->fetch_all(MYSQLI_ASSOC);
    $statement->close();

    $leaderboard = [];
    foreach ($rows as $index => $row) {
        $leaderboard[] = [
            'rank' => $index + 1,
            'studentId' => (int) $row['student_id'],
            'studentName' => $row['student_name'],
            'percentage' => (int) round((float) $row['avg_percentage'])
        ];
    }

    return $leaderboard;
}

function api_fetch_help_tickets(?int $studentId = null): array
{
    $connection = elearn_db();
    if ($studentId !== null) {
        $statement = $connection->prepare("SELECT * FROM help_tickets WHERE student_id = ? ORDER BY created_at DESC");
        $statement->bind_param('i', $studentId);
    } else {
        $statement = $connection->prepare("SELECT * FROM help_tickets ORDER BY created_at DESC");
    }
    $statement->execute();
    $rows = $statement->get_result()->fetch_all(MYSQLI_ASSOC);
    $statement->close();

    return array_map(static function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'studentId' => (int) $row['student_id'],
            'studentName' => $row['student_name'],
            'category' => $row['category'],
            'message' => $row['message'],
            'status' => $row['status'],
            'resolution' => $row['resolution'],
            'createdAt' => $row['created_at']
        ];
    }, $rows);
}

function api_fetch_reschedules(?int $studentId = null): array
{
    $connection = elearn_db();
    if ($studentId !== null) {
        $statement = $connection->prepare("SELECT * FROM reschedule_requests WHERE student_id = ? ORDER BY created_at DESC");
        $statement->bind_param('i', $studentId);
    } else {
        $statement = $connection->prepare("SELECT * FROM reschedule_requests ORDER BY created_at DESC");
    }
    $statement->execute();
    $rows = $statement->get_result()->fetch_all(MYSQLI_ASSOC);
    $statement->close();

    return array_map(static function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'studentId' => (int) $row['student_id'],
            'studentName' => $row['student_name'],
            'courseKey' => $row['course_key'],
            'courseTitle' => $row['course_title'],
            'subjectKey' => $row['subject_key'],
            'subjectTitle' => $row['subject_title'],
            'preferredDay' => $row['preferred_day'],
            'preferredTime' => $row['preferred_time'],
            'reason' => $row['reason'],
            'status' => $row['status'],
            'adminNote' => $row['admin_note'],
            'createdAt' => $row['created_at']
        ];
    }, $rows);
}

function api_fetch_questions(string $courseKey, string $subjectKey): array
{
    $statement = elearn_db()->prepare(
        "SELECT * FROM question_bank
         WHERE course_key = ? AND subject_key = ? AND is_active = 1
         ORDER BY FIELD(difficulty, 'Easy', 'Moderate', 'Hard'), updated_at DESC, id DESC"
    );
    $statement->bind_param('ss', $courseKey, $subjectKey);
    $statement->execute();
    $rows = $statement->get_result()->fetch_all(MYSQLI_ASSOC);
    $statement->close();

    return array_map(static function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'courseKey' => $row['course_key'],
            'subjectKey' => $row['subject_key'],
            'difficulty' => $row['difficulty'],
            'prompt' => $row['prompt'],
            'options' => [
                $row['option_a'],
                $row['option_b'],
                $row['option_c'],
                $row['option_d']
            ],
            'correctOption' => $row['correct_option'],
            'explanation' => $row['explanation'],
            'updatedAt' => $row['updated_at']
        ];
    }, $rows);
}

function api_count_student_subject_attempts(int $studentId, string $courseKey, string $subjectKey): int
{
    $statement = elearn_db()->prepare(
        "SELECT COUNT(*) AS total_attempts
         FROM quiz_attempts
         WHERE student_id = ? AND course_key = ? AND subject_key = ?"
    );
    $statement->bind_param('iss', $studentId, $courseKey, $subjectKey);
    $statement->execute();
    $row = $statement->get_result()->fetch_assoc() ?: ['total_attempts' => 0];
    $statement->close();

    return (int) ($row['total_attempts'] ?? 0);
}

function api_fetch_subject_leaderboard(string $courseKey, string $subjectKey): array
{
    $statement = elearn_db()->prepare(
        "SELECT student_id, student_name, MAX(percentage) AS best_percentage, MAX(score) AS best_score, MAX(total_questions) AS best_total
         FROM quiz_attempts
         WHERE course_key = ? AND subject_key = ?
         GROUP BY student_id, student_name
         ORDER BY best_percentage DESC, student_name ASC"
    );
    $statement->bind_param('ss', $courseKey, $subjectKey);
    $statement->execute();
    $rows = $statement->get_result()->fetch_all(MYSQLI_ASSOC);
    $statement->close();

    $leaderboard = [];
    foreach ($rows as $index => $row) {
        $leaderboard[] = [
            'rank' => $index + 1,
            'studentId' => (int) $row['student_id'],
            'studentName' => $row['student_name'],
            'percentage' => (int) round((float) $row['best_percentage']),
            'score' => (int) $row['best_score'],
            'total' => (int) $row['best_total']
        ];
    }

    return $leaderboard;
}

function api_fetch_contact_messages(): array
{
    $result = elearn_db()->query("SELECT * FROM contact_messages ORDER BY created_at DESC");
    $rows = $result->fetch_all(MYSQLI_ASSOC);

    return array_map(static function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'name' => $row['sender_name'],
            'email' => $row['sender_email'],
            'message' => $row['message'],
            'accountId' => isset($row['account_id']) ? (int) $row['account_id'] : null,
            'createdAt' => $row['created_at']
        ];
    }, $rows);
}

function api_handle_session(): void
{
    elearn_send_json([
        'success' => true,
        'account' => elearn_current_account()
    ]);
}

function api_handle_register_student(): void
{
    elearn_require_method('POST');
    $data = api_data();

    $name = trim((string) ($data['name'] ?? ''));
    $email = strtolower(trim((string) ($data['email'] ?? '')));
    $password = (string) ($data['password'] ?? '');
    $courseKey = trim((string) ($data['courseKey'] ?? $data['course'] ?? ''));

    if ($name === '' || $email === '' || $password === '' || $courseKey === '') {
        elearn_send_json(['success' => false, 'message' => 'Please complete all registration fields.'], 422);
    }

    if (strlen($password) < 6) {
        elearn_send_json(['success' => false, 'message' => 'Please use a password with at least 6 characters.'], 422);
    }

    if (api_account_by_email($email, 'student') !== null || api_account_by_email($email, 'admin') !== null) {
        elearn_send_json(['success' => false, 'message' => 'This email is already registered.'], 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $role = 'student';
    $statement = elearn_db()->prepare(
        "INSERT INTO accounts (role, name, email, password_hash, course_key)
         VALUES (?, ?, ?, ?, ?)"
    );
    $statement->bind_param('sssss', $role, $name, $email, $hash, $courseKey);
    $statement->execute();
    $statement->close();

    $account = api_account_by_email($email, 'student');
    elearn_set_session($account);

    elearn_send_json([
        'success' => true,
        'message' => 'Registration completed successfully.',
        'account' => elearn_current_account()
    ]);
}

function api_handle_login(string $role): void
{
    elearn_require_method('POST');
    $data = api_data();

    $email = strtolower(trim((string) ($data['email'] ?? '')));
    $password = (string) ($data['password'] ?? '');

    $account = api_account_by_email($email, $role);
    if (!$account || !password_verify($password, $account['password_hash'])) {
        elearn_send_json(['success' => false, 'message' => 'Invalid email or password.'], 401);
    }

    elearn_set_session($account);
    elearn_send_json([
        'success' => true,
        'message' => 'Login successful.',
        'account' => elearn_current_account()
    ]);
}

function api_handle_logout(): void
{
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], (bool) $params['secure'], (bool) $params['httponly']);
    }
    session_destroy();

    elearn_send_json([
        'success' => true,
        'message' => 'Logged out successfully.'
    ]);
}

function api_handle_student_dashboard(): void
{
    $account = elearn_require_account('student');
    $courseKey = trim((string) ($_GET['course'] ?? $account['courseKey'] ?? ''));
    $attemptRows = api_fetch_attempts((int) $account['id']);

    elearn_send_json([
        'success' => true,
        'student' => $account,
        'attempts' => array_map('elearn_attempt_row', $attemptRows),
        'courseLeaderboard' => $courseKey !== '' ? api_fetch_leaderboard($courseKey) : [],
        'helpTickets' => api_fetch_help_tickets((int) $account['id']),
        'reschedules' => api_fetch_reschedules((int) $account['id'])
    ]);
}

function api_handle_admin_dashboard(): void
{
    elearn_require_account('admin');
    $connection = elearn_db();

    $studentsResult = $connection->query("SELECT id, role, name, email, course_key, created_at FROM accounts WHERE role = 'student' ORDER BY created_at DESC");
    $students = $studentsResult->fetch_all(MYSQLI_ASSOC);
    $attemptRows = api_fetch_attempts();
    $helpTickets = api_fetch_help_tickets();
    $reschedules = api_fetch_reschedules();

    elearn_send_json([
        'success' => true,
        'metrics' => [
            'registeredStudents' => count($students),
            'submittedQuizzes' => count($attemptRows),
            'pendingReschedules' => count(array_filter($reschedules, static function (array $item): bool { return $item['status'] === 'Pending'; })),
            'openHelpTickets' => count(array_filter($helpTickets, static function (array $item): bool { return $item['status'] === 'Open'; }))
        ],
        'students' => array_map(static function (array $row): array {
            return [
                'id' => (int) $row['id'],
                'name' => $row['name'],
                'email' => $row['email'],
                'courseKey' => $row['course_key'],
                'createdAt' => $row['created_at']
            ];
        }, $students),
        'attempts' => array_map('elearn_attempt_row', $attemptRows),
        'helpTickets' => $helpTickets,
        'reschedules' => $reschedules,
        'studentReports' => elearn_group_student_reports($students, $attemptRows),
        'contactMessages' => api_fetch_contact_messages()
    ]);
}

function api_handle_questions(): void
{
    elearn_require_account();
    $courseKey = trim((string) ($_GET['course'] ?? ''));
    $subjectKey = trim((string) ($_GET['subject'] ?? ''));

    if ($courseKey === '' || $subjectKey === '') {
        elearn_send_json(['success' => false, 'message' => 'Course and subject are required.'], 422);
    }

    elearn_send_json([
        'success' => true,
        'questions' => api_fetch_questions($courseKey, $subjectKey)
    ]);
}

function api_handle_save_question(): void
{
    $account = elearn_require_account('admin');
    elearn_require_method('POST');
    $data = api_data();

    $questionId = isset($data['id']) ? (int) $data['id'] : 0;
    $courseKey = trim((string) ($data['courseKey'] ?? ''));
    $subjectKey = trim((string) ($data['subjectKey'] ?? ''));
    $difficulty = trim((string) ($data['difficulty'] ?? ''));
    $prompt = trim((string) ($data['prompt'] ?? ''));
    $optionA = trim((string) ($data['optionA'] ?? ''));
    $optionB = trim((string) ($data['optionB'] ?? ''));
    $optionC = trim((string) ($data['optionC'] ?? ''));
    $optionD = trim((string) ($data['optionD'] ?? ''));
    $correctOption = strtoupper(trim((string) ($data['correctOption'] ?? '')));
    $explanation = trim((string) ($data['explanation'] ?? ''));

    if ($courseKey === '' || $subjectKey === '' || $difficulty === '' || $prompt === '' || $optionA === '' || $optionB === '' || $optionC === '' || $optionD === '' || $explanation === '') {
        elearn_send_json(['success' => false, 'message' => 'Please complete every question field.'], 422);
    }

    if (!in_array($difficulty, ['Easy', 'Moderate', 'Hard'], true) || !in_array($correctOption, ['A', 'B', 'C', 'D'], true)) {
        elearn_send_json(['success' => false, 'message' => 'Difficulty or correct answer is invalid.'], 422);
    }

    $connection = elearn_db();
    if ($questionId > 0) {
        $statement = $connection->prepare(
            "UPDATE question_bank
             SET course_key = ?, subject_key = ?, difficulty = ?, prompt = ?, option_a = ?, option_b = ?, option_c = ?, option_d = ?, correct_option = ?, explanation = ?
             WHERE id = ?"
        );
        $statement->bind_param('ssssssssssi', $courseKey, $subjectKey, $difficulty, $prompt, $optionA, $optionB, $optionC, $optionD, $correctOption, $explanation, $questionId);
        $statement->execute();
        $statement->close();
    } else {
        $createdBy = (int) $account['id'];
        $statement = $connection->prepare(
            "INSERT INTO question_bank (course_key, subject_key, difficulty, prompt, option_a, option_b, option_c, option_d, correct_option, explanation, created_by)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $statement->bind_param('ssssssssssi', $courseKey, $subjectKey, $difficulty, $prompt, $optionA, $optionB, $optionC, $optionD, $correctOption, $explanation, $createdBy);
        $statement->execute();
        $statement->close();
    }

    elearn_send_json([
        'success' => true,
        'message' => 'Question saved successfully.',
        'questions' => api_fetch_questions($courseKey, $subjectKey)
    ]);
}

function api_handle_delete_question(): void
{
    elearn_require_account('admin');
    elearn_require_method('POST');
    $data = api_data();
    $questionId = (int) ($data['id'] ?? 0);

    if ($questionId <= 0) {
        elearn_send_json(['success' => false, 'message' => 'Question id is required.'], 422);
    }

    $statement = elearn_db()->prepare("DELETE FROM question_bank WHERE id = ?");
    $statement->bind_param('i', $questionId);
    $statement->execute();
    $statement->close();

    elearn_send_json([
        'success' => true,
        'message' => 'Question deleted successfully.'
    ]);
}

function api_handle_submit_attempt(): void
{
    $account = elearn_require_account('student');
    elearn_require_method('POST');
    $data = api_data();

    $courseKey = trim((string) ($data['courseKey'] ?? ''));
    $courseTitle = trim((string) ($data['courseTitle'] ?? ''));
    $subjectKey = trim((string) ($data['subjectKey'] ?? ''));
    $subjectTitle = trim((string) ($data['subjectTitle'] ?? ''));
    $score = (int) ($data['score'] ?? 0);
    $total = (int) ($data['total'] ?? 0);
    $percentage = (float) ($data['percentage'] ?? 0);
    $warnings = (int) ($data['warnings'] ?? 0);
    $answeredCount = (int) ($data['answeredCount'] ?? 0);
    $submitReason = trim((string) ($data['submitReason'] ?? 'Submitted by student.'));
    $startedAt = elearn_datetime_string((string) ($data['startedAt'] ?? ''));
    $finishedAt = elearn_datetime_string((string) ($data['finishedAt'] ?? ''));
    $timeSpent = (int) ($data['timeSpent'] ?? 0);
    $review = $data['review'] ?? [];

    if ($courseKey === '' || $courseTitle === '' || $subjectKey === '' || $subjectTitle === '' || $total <= 0 || !is_array($review)) {
        elearn_send_json(['success' => false, 'message' => 'Attempt payload is incomplete.'], 422);
    }

    $studentId = (int) $account['id'];
    $existingAttempts = api_count_student_subject_attempts($studentId, $courseKey, $subjectKey);
    if ($existingAttempts >= 2) {
        elearn_send_json([
            'success' => false,
            'message' => 'Maximum attempts reached for this subject.'
        ], 409);
    }

    $attemptUid = bin2hex(random_bytes(16));
    $reviewJson = json_encode($review, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    $statement = elearn_db()->prepare(
        "INSERT INTO quiz_attempts
         (attempt_uid, student_id, student_name, course_key, course_title, subject_key, subject_title, score, total_questions, percentage, warnings, answered_count, submit_reason, started_at, finished_at, time_spent, review_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    $studentName = $account['name'];
    $statement->bind_param('sisssssiiiiisssis', $attemptUid, $studentId, $studentName, $courseKey, $courseTitle, $subjectKey, $subjectTitle, $score, $total, $percentage, $warnings, $answeredCount, $submitReason, $startedAt, $finishedAt, $timeSpent, $reviewJson);
    $statement->execute();
    $statement->close();

    elearn_send_json([
        'success' => true,
        'message' => 'Attempt submitted successfully.',
        'attemptId' => $attemptUid,
        'attemptNumber' => $existingAttempts + 1
    ]);
}

function api_handle_attempt(): void
{
    $account = elearn_require_account();
    $attemptId = trim((string) ($_GET['attemptId'] ?? ''));
    $latest = isset($_GET['latest']) && $_GET['latest'] === '1';

    if ($latest && $account['role'] === 'student') {
        $statement = elearn_db()->prepare(
            "SELECT * FROM quiz_attempts
             WHERE student_id = ?
             ORDER BY finished_at DESC
             LIMIT 1"
        );
        $studentId = (int) $account['id'];
        $statement->bind_param('i', $studentId);
    } elseif ($attemptId !== '') {
        $statement = elearn_db()->prepare(
            "SELECT * FROM quiz_attempts
             WHERE attempt_uid = ?
             LIMIT 1"
        );
        $statement->bind_param('s', $attemptId);
    } else {
        elearn_send_json(['success' => false, 'message' => 'Attempt id is required.'], 422);
    }

    $statement->execute();
    $row = $statement->get_result()->fetch_assoc() ?: null;
    $statement->close();

    if (!$row) {
        elearn_send_json(['success' => false, 'message' => 'Attempt not found.'], 404);
    }

    if ($account['role'] === 'student' && (int) $row['student_id'] !== (int) $account['id']) {
        elearn_send_json(['success' => false, 'message' => 'You can only view your own results.'], 403);
    }

    elearn_send_json([
        'success' => true,
        'attempt' => elearn_attempt_row($row),
        'subjectLeaderboard' => api_fetch_subject_leaderboard($row['course_key'], $row['subject_key'])
    ]);
}

function api_handle_save_help_ticket(): void
{
    $account = elearn_require_account('student');
    elearn_require_method('POST');
    $data = api_data();

    $category = trim((string) ($data['category'] ?? ''));
    $message = trim((string) ($data['message'] ?? ''));
    if ($category === '' || $message === '') {
        elearn_send_json(['success' => false, 'message' => 'Category and message are required.'], 422);
    }

    $statement = elearn_db()->prepare(
        "INSERT INTO help_tickets (student_id, student_name, category, message, resolution)
         VALUES (?, ?, ?, ?, ?)"
    );
    $studentId = (int) $account['id'];
    $studentName = $account['name'];
    $resolution = 'Support team will review this shortly.';
    $statement->bind_param('issss', $studentId, $studentName, $category, $message, $resolution);
    $statement->execute();
    $statement->close();

    elearn_send_json([
        'success' => true,
        'message' => 'Help ticket created successfully.',
        'tickets' => api_fetch_help_tickets($studentId)
    ]);
}

function api_handle_update_help_ticket(): void
{
    elearn_require_account('admin');
    elearn_require_method('POST');
    $data = api_data();

    $ticketId = (int) ($data['id'] ?? 0);
    $status = trim((string) ($data['status'] ?? ''));
    $resolution = trim((string) ($data['resolution'] ?? ''));

    if ($ticketId <= 0 || !in_array($status, ['Open', 'Resolved'], true)) {
        elearn_send_json(['success' => false, 'message' => 'Ticket status update is invalid.'], 422);
    }

    $statement = elearn_db()->prepare("UPDATE help_tickets SET status = ?, resolution = ? WHERE id = ?");
    $statement->bind_param('ssi', $status, $resolution, $ticketId);
    $statement->execute();
    $statement->close();

    elearn_send_json([
        'success' => true,
        'message' => 'Help ticket updated successfully.',
        'tickets' => api_fetch_help_tickets()
    ]);
}

function api_handle_save_reschedule(): void
{
    $account = elearn_require_account('student');
    elearn_require_method('POST');
    $data = api_data();

    $courseKey = trim((string) ($data['courseKey'] ?? ''));
    $courseTitle = trim((string) ($data['courseTitle'] ?? ''));
    $subjectKey = trim((string) ($data['subjectKey'] ?? ''));
    $subjectTitle = trim((string) ($data['subjectTitle'] ?? ''));
    $preferredDay = trim((string) ($data['preferredDay'] ?? ''));
    $preferredTime = trim((string) ($data['preferredTime'] ?? ''));
    $reason = trim((string) ($data['reason'] ?? ''));

    if ($courseKey === '' || $courseTitle === '' || $subjectKey === '' || $subjectTitle === '' || $preferredDay === '' || $preferredTime === '' || $reason === '') {
        elearn_send_json(['success' => false, 'message' => 'Please complete the reschedule request.'], 422);
    }

    $statement = elearn_db()->prepare(
        "INSERT INTO reschedule_requests
         (student_id, student_name, course_key, course_title, subject_key, subject_title, preferred_day, preferred_time, reason, admin_note)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    $studentId = (int) $account['id'];
    $studentName = $account['name'];
    $adminNote = '';
    $statement->bind_param('isssssssss', $studentId, $studentName, $courseKey, $courseTitle, $subjectKey, $subjectTitle, $preferredDay, $preferredTime, $reason, $adminNote);
    $statement->execute();
    $statement->close();

    elearn_send_json([
        'success' => true,
        'message' => 'Reschedule request submitted successfully.',
        'requests' => api_fetch_reschedules($studentId)
    ]);
}

function api_handle_update_reschedule(): void
{
    elearn_require_account('admin');
    elearn_require_method('POST');
    $data = api_data();

    $requestId = (int) ($data['id'] ?? 0);
    $status = trim((string) ($data['status'] ?? ''));
    $adminNote = trim((string) ($data['adminNote'] ?? ''));

    if ($requestId <= 0 || !in_array($status, ['Pending', 'Approved', 'Rejected'], true)) {
        elearn_send_json(['success' => false, 'message' => 'Reschedule update is invalid.'], 422);
    }

    $statement = elearn_db()->prepare("UPDATE reschedule_requests SET status = ?, admin_note = ? WHERE id = ?");
    $statement->bind_param('ssi', $status, $adminNote, $requestId);
    $statement->execute();
    $statement->close();

    elearn_send_json([
        'success' => true,
        'message' => 'Reschedule request updated successfully.',
        'requests' => api_fetch_reschedules()
    ]);
}

function api_handle_contact(): void
{
    elearn_require_method('POST');
    $data = api_data();
    $account = elearn_current_account();

    $name = trim((string) ($data['name'] ?? ''));
    $email = trim((string) ($data['email'] ?? ''));
    $message = trim((string) ($data['message'] ?? ''));

    if ($name === '' || $email === '' || $message === '') {
        elearn_send_json(['success' => false, 'message' => 'Please complete the contact form.'], 422);
    }

    $statement = elearn_db()->prepare(
        "INSERT INTO contact_messages (sender_name, sender_email, message, account_id)
         VALUES (?, ?, ?, ?)"
    );
    $accountId = $account ? (int) $account['id'] : null;
    $statement->bind_param('sssi', $name, $email, $message, $accountId);
    $statement->execute();
    $statement->close();

    elearn_send_json([
        'success' => true,
        'message' => 'Your message has been sent successfully.'
    ]);
}

try {
    $action = (string) ($_GET['action'] ?? $_POST['action'] ?? '');

    switch ($action) {
        case 'session':
            api_handle_session();
            break;
        case 'register_student':
            api_handle_register_student();
            break;
        case 'login_student':
            api_handle_login('student');
            break;
        case 'login_admin':
            api_handle_login('admin');
            break;
        case 'logout':
            api_handle_logout();
            break;
        case 'student_dashboard':
            api_handle_student_dashboard();
            break;
        case 'admin_dashboard':
            api_handle_admin_dashboard();
            break;
        case 'questions':
            api_handle_questions();
            break;
        case 'save_question':
            api_handle_save_question();
            break;
        case 'delete_question':
            api_handle_delete_question();
            break;
        case 'submit_attempt':
            api_handle_submit_attempt();
            break;
        case 'attempt':
            api_handle_attempt();
            break;
        case 'save_help_ticket':
            api_handle_save_help_ticket();
            break;
        case 'update_help_ticket':
            api_handle_update_help_ticket();
            break;
        case 'save_reschedule':
            api_handle_save_reschedule();
            break;
        case 'update_reschedule':
            api_handle_update_reschedule();
            break;
        case 'contact':
            api_handle_contact();
            break;
        default:
            elearn_send_json([
                'success' => false,
                'message' => 'Unknown API action.'
            ], 404);
    }
} catch (Throwable $exception) {
    elearn_send_json([
        'success' => false,
        'message' => $exception->getMessage()
    ], 500);
}
