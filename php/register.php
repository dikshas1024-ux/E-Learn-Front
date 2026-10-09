<?php
declare(strict_types=1);

require __DIR__ . '/bootstrap.php';

elearn_send_json([
    'success' => false,
    'message' => 'Use php/api.php?action=register_student for student registration.'
], 410);
