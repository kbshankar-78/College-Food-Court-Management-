<?php
require_once 'db.php';

$input = json_decode(file_get_contents('php://input'), true);

if (!$input || empty($input['items'])) {
    echo json_encode(['success' => false, 'message' => 'Cart is empty.']);
    exit;
}

$customer_name = trim($input['customer_name'] ?? 'Student Customer');
$customer_email = trim($input['customer_email'] ?? 'guest@bytesandbites.com');
$hotel_name = trim($input['hotel_name'] ?? 'Canteen Stall');
$payment_method = trim($input['payment_method'] ?? 'Online UPI - RIT CANTEEN (9843574835@fam)');
$items = $input['items'];
$total_amount = floatval($input['total_amount'] ?? 0);

// Generate Unique Order ID & 4-Digit Pickup Token Code
$order_id = 'ORD-' . date('Y') . '-' . random_int(1000, 9999);
$pickup_code = 'BNB-' . random_int(1000, 9999);
$items_json = json_encode($items, JSON_UNESCAPED_UNICODE);
$payment_status = 'Paid';
$order_status = 'Preparing';

$stmt = $conn->prepare("INSERT INTO orders (order_id, pickup_code, customer_name, customer_email, hotel_name, items_json, total_amount, payment_method, payment_status, order_status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())");
$stmt->bind_param("ssssssdsss", $order_id, $pickup_code, $customer_name, $customer_email, $hotel_name, $items_json, $total_amount, $payment_method, $payment_status, $order_status);

if ($stmt->execute()) {
    // Update total_sold counters for each purchased item
    $updateStmt = $conn->prepare("UPDATE menu_items SET total_sold = total_sold + ? WHERE name = ?");
    foreach ($items as $item) {
        $qty = intval($item['qty']);
        $name = $item['name'];
        $updateStmt->bind_param("is", $qty, $name);
        $updateStmt->execute();
    }

    echo json_encode([
        'success' => true,
        'order_id' => $order_id,
        'pickup_code' => $pickup_code,
        'total_amount' => $total_amount,
        'payment_method' => $payment_method,
        'hotel_name' => $hotel_name,
        'created_at' => date('Y-m-d H:i:s')
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to save order: ' . $stmt->error]);
}
?>
