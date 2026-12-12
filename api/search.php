<?php
require_once 'db.php';

$q = isset($_GET['q']) ? trim($_GET['q']) : '';

$sql = "SELECT m.id, m.name, m.price, m.rating, m.image_path, m.description, m.is_available,
               h.name AS restaurant, h.page_file AS link, h.status AS hotel_status
        FROM menu_items m
        JOIN hotels h ON m.hotel_id = h.id";

if ($q !== '') {
    $like = '%' . $q . '%';
    $stmt = $conn->prepare($sql . " WHERE m.name LIKE ? OR h.name LIKE ? OR m.description LIKE ? ORDER BY m.rating DESC");
    $stmt->bind_param("sss", $like, $like, $like);
    $stmt->execute();
    $result = $stmt->get_result();
} else {
    $result = $conn->query($sql . " ORDER BY m.rating DESC");
}

$items = [];
while ($row = $result->fetch_assoc()) {
    $items[] = $row;
}

echo json_encode(['success' => true, 'items' => $items]);
?>
