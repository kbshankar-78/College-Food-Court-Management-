<?php
require_once 'db.php';

$action = $_GET['action'] ?? '';
$input = json_decode(file_get_contents('php://input'), true);
if (!$action && isset($input['action'])) {
    $action = $input['action'];
}

switch ($action) {
    case 'dashboard':
        // KPIs
        $revRes = $conn->query("SELECT COALESCE(SUM(total_amount),0) AS total_revenue, COUNT(*) AS total_orders FROM orders WHERE payment_status = 'Paid'");
        $kpi = $revRes->fetch_assoc();

        $pendingRes = $conn->query("SELECT COUNT(*) AS active_orders FROM orders WHERE order_status IN ('Preparing', 'Ready for Pickup')");
        $kpi['active_orders'] = $pendingRes->fetch_assoc()['active_orders'];

        $avgRatingRes = $conn->query("SELECT ROUND(AVG(rating), 2) AS avg_rating FROM menu_items");
        $kpi['avg_rating'] = $avgRatingRes->fetch_assoc()['avg_rating'];

        // Hotel Performance
        $hotels = [];
        $hRes = $conn->query("SELECT h.*, COALESCE(SUM(o.total_amount), 0) AS revenue, COUNT(o.id) AS order_count
                              FROM hotels h
                              LEFT JOIN orders o ON h.name = o.hotel_name AND o.payment_status = 'Paid'
                              GROUP BY h.id ORDER BY revenue DESC");
        while ($row = $hRes->fetch_assoc()) $hotels[] = $row;

        // Best & Worst Selling Items
        $bestItems = [];
        $bRes = $conn->query("SELECT m.*, h.name AS hotel_name FROM menu_items m JOIN hotels h ON m.hotel_id = h.id ORDER BY m.total_sold DESC LIMIT 5");
        while ($row = $bRes->fetch_assoc()) $bestItems[] = $row;

        $worstItems = [];
        $wRes = $conn->query("SELECT m.*, h.name AS hotel_name FROM menu_items m JOIN hotels h ON m.hotel_id = h.id ORDER BY m.total_sold ASC LIMIT 5");
        while ($row = $wRes->fetch_assoc()) $worstItems[] = $row;

        // All Menu Items
        $allMenu = [];
        $mRes = $conn->query("SELECT m.*, h.name AS hotel_name FROM menu_items m JOIN hotels h ON m.hotel_id = h.id ORDER BY h.id, m.id");
        while ($row = $mRes->fetch_assoc()) $allMenu[] = $row;

        // Orders & Payments
        $orders = [];
        $oRes = $conn->query("SELECT * FROM orders ORDER BY created_at DESC");
        while ($row = $oRes->fetch_assoc()) $orders[] = $row;

        // Payment Breakdown
        $payMethods = [];
        $pmRes = $conn->query("SELECT payment_method, COUNT(*) AS count, SUM(total_amount) AS amount FROM orders GROUP BY payment_method");
        while ($row = $pmRes->fetch_assoc()) $payMethods[] = $row;

        // Daily Revenue Trend (Last 7 days)
        $dailyTrend = [];
        $dtRes = $conn->query("SELECT DATE(created_at) AS order_date, SUM(total_amount) AS daily_total, COUNT(*) AS orders_count
                               FROM orders WHERE payment_status = 'Paid'
                               GROUP BY DATE(created_at) ORDER BY order_date ASC LIMIT 7");
        while ($row = $dtRes->fetch_assoc()) $dailyTrend[] = $row;

        // Reviews
        $reviews = [];
        $rRes = $conn->query("SELECT * FROM reviews ORDER BY created_at DESC");
        while ($row = $rRes->fetch_assoc()) $reviews[] = $row;

        echo json_encode([
            'success' => true,
            'kpi' => $kpi,
            'hotels' => $hotels,
            'best_items' => $bestItems,
            'worst_items' => $worstItems,
            'menu_items' => $allMenu,
            'orders' => $orders,
            'payment_methods' => $payMethods,
            'daily_trend' => $dailyTrend,
            'reviews' => $reviews
        ]);
        break;

    case 'update_order':
        $id = intval($input['id']);
        $order_status = $input['order_status'];
        $payment_status = $input['payment_status'];
        $stmt = $conn->prepare("UPDATE orders SET order_status = ?, payment_status = ? WHERE id = ?");
        $stmt->bind_param("ssi", $order_status, $payment_status, $id);
        $stmt->execute();
        echo json_encode(['success' => true]);
        break;

    case 'toggle_hotel':
        $id = intval($input['id']);
        $status = $input['status'];
        $stmt = $conn->prepare("UPDATE hotels SET status = ? WHERE id = ?");
        $stmt->bind_param("si", $status, $id);
        $stmt->execute();
        echo json_encode(['success' => true]);
        break;

    case 'update_item':
        $id = intval($input['id']);
        $price = floatval($input['price']);
        $rating = floatval($input['rating']);
        $is_available = intval($input['is_available']);
        $stmt = $conn->prepare("UPDATE menu_items SET price = ?, rating = ?, is_available = ? WHERE id = ?");
        $stmt->bind_param("ddii", $price, $rating, $is_available, $id);
        $stmt->execute();
        echo json_encode(['success' => true]);
        break;

    case 'add_item':
        $hotel_id = intval($input['hotel_id']);
        $name = trim($input['name']);
        $price = floatval($input['price']);
        $rating = floatval($input['rating'] ?? 4.5);
        $image_path = trim($input['image_path'] ?: 'Canteen/logo.jpg');
        $description = trim($input['description'] ?: 'Freshly prepared canteen specialty.');
        $stmt = $conn->prepare("INSERT INTO menu_items (hotel_id, name, price, rating, image_path, description) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("isddss", $hotel_id, $name, $price, $rating, $image_path, $description);
        $stmt->execute();
        echo json_encode(['success' => true]);
        break;

    case 'delete_review':
        $id = intval($input['id']);
        $stmt = $conn->prepare("DELETE FROM reviews WHERE id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        echo json_encode(['success' => true]);
        break;

    default:
        echo json_encode(['success' => false, 'message' => 'Unknown action']);
}
?>
