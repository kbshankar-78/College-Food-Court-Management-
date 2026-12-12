<?php
session_start();
require_once 'db.php';

$input = json_decode(file_get_contents('php://input'), true);
$email = isset($input['email']) ? trim(strtolower($input['email'])) : '';
$password = isset($input['password']) ? $input['password'] : '';
$role = isset($input['role']) ? $input['role'] : 'user';
$member_type = isset($input['member_type']) ? $input['member_type'] : 'college';

if (empty($email)) {
    echo json_encode(['success' => false, 'message' => 'Email ID is required.']);
    exit;
}

// Verify RIT College Member domain if member_type is college
if ($member_type === 'college' && $role === 'user') {
    $isCollegeMail = (str_ends_with($email, '@cce.ritchennai.edu.in') || str_ends_with($email, '@ritchennai.edu.in'));
    if (!$isCollegeMail) {
        echo json_encode([
            'success' => false,
            'message' => 'College verification failed. Please enter a valid @cce.ritchennai.edu.in or @ritchennai.edu.in email ID, or select Outsider / Guest.'
        ]);
        exit;
    }
}

$stmt = $conn->prepare("SELECT id, name, email, password, role, hotel_name FROM users WHERE LOWER(email) = ? LIMIT 1");
$stmt->bind_param("s", $email);
$stmt->execute();
$res = $stmt->get_result();

if ($user = $res->fetch_assoc()) {
    if ($user['password'] === $password || password_verify($password, $user['password'])) {
        if ($role === 'admin' && $user['role'] !== 'admin') {
            echo json_encode(['success' => false, 'message' => 'Access denied. Admin privileges required.']);
            exit;
        }
        if ($role === 'hotel' && $user['role'] !== 'hotel' && $user['role'] !== 'admin') {
            echo json_encode(['success' => false, 'message' => 'Access denied. Hotel partner credentials required.']);
            exit;
        }
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['user_name'] = $user['name'];
        $_SESSION['user_email'] = $user['email'];
        $_SESSION['user_role'] = $user['role'];
        $_SESSION['hotel_name'] = $user['hotel_name'];

        echo json_encode([
            'success' => true,
            'user' => [
                'id' => $user['id'],
                'name' => $user['name'],
                'email' => $user['email'],
                'role' => $user['role'],
                'hotel_name' => $user['hotel_name'],
                'member_type' => $member_type
            ]
        ]);
        exit;
    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid password.']);
        exit;
    }
}

// Allow any verified RIT student email not yet in DB to sign in with campus verification
if ($member_type === 'college' && $role === 'user') {
    $studentName = ucfirst(explode('.', explode('@', $email)[0])[0]);
    echo json_encode([
        'success' => true,
        'user' => [
            'id' => 0,
            'name' => $studentName,
            'email' => $email,
            'role' => 'user',
            'hotel_name' => null,
            'member_type' => 'college'
        ]
    ]);
    exit;
}

echo json_encode(['success' => false, 'message' => 'Account not found. Please check your credentials.']);
?>
