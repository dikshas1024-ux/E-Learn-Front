<?php
declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

elearn_send_json([
    'success' => false,
    'message' => 'Use php/api.php?action=login_student or php/api.php?action=login_admin for authenticated logins.'
], 410);
