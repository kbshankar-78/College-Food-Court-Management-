<?php
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $hotel = $_GET['hotel'] ?? '';
    $item = $_GET['item'] ?? '';
    $stmt = $conn->prepare("SELECT * FROM reviews WHERE hotel_name = ? AND item_name = ? AND status = 'Approved' ORDER BY created_at DESC");
    $stmt->bind_param("ss", $hotel, $item);
    $stmt->execute();
    $res = $stmt->get_result();
    $reviews = [];
    while ($row = $res->fetch_assoc()) {
        $reviews[] = $row;
    }
    echo json_encode(['success' => true, 'reviews' => $reviews]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $hotel = trim($input['hotel_name'] ?? '');
    $item = trim($input['item_name'] ?? '');
    $reviewer = trim($input['reviewer_name'] ?? 'Anonymous');
    $rating = intval($input['rating'] ?? 5);
    $short_desc = trim($input['short_desc'] ?? '');
    $comment = trim($input['comment'] ?? '');

    $stmt = $conn->prepare("INSERT INTO reviews (hotel_name, item_name, reviewer_name, rating, short_desc, comment, status) VALUES (?, ?, ?, ?, ?, ?, 'Approved')");
    $stmt->bind_param("sssiss", $hotel, $item, $reviewer, $rating, $short_desc, $comment);
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Review submitted successfully!']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error saving review.']);
    }
}
?>
