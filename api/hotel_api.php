<?php
require_once 'db.php';

$action = $_GET['action'] ?? '';
$input = json_decode(file_get_contents('php://input'), true);
if (!$action && isset($input['action'])) {
    $action = $input['action'];
}

switch ($action) {
    case 'get_orders':
        $hotel_name = trim($_GET['hotel'] ?? 'Catina de Naples');

        // Get hotel info
        $hStmt = $conn->prepare("SELECT * FROM hotels WHERE LOWER(name) = LOWER(?) LIMIT 1");
        $hStmt->bind_param("s", $hotel_name);
        $hStmt->execute();
        $hotelInfo = $hStmt->get_result()->fetch_assoc();

        // Get all orders for this hotel (supports single-hotel and multi-hotel orders)
        $likeHotel = '%' . $hotel_name . '%';
        $oStmt = $conn->prepare("SELECT * FROM orders WHERE LOWER(hotel_name) LIKE LOWER(?) ORDER BY created_at DESC");
        $oStmt->bind_param("s", $likeHotel);
        $oStmt->execute();
        $oRes = $oStmt->get_result();
        $orders = [];
        while ($row = $oRes->fetch_assoc()) {
            $orders[] = $row;
        }

        // Get menu items for this hotel so kitchen can also toggle item availability
        $menu = [];
        if ($hotelInfo) {
            $mStmt = $conn->prepare("SELECT * FROM menu_items WHERE hotel_id = ? ORDER BY id ASC");
            $mStmt->bind_param("i", $hotelInfo['id']);
            $mStmt->execute();
            $mRes = $mStmt->get_result();
            while ($mRow = $mRes->fetch_assoc()) {
                $menu[] = $mRow;
            }
        }

        echo json_encode([
            'success' => true,
            'hotel' => $hotelInfo,
            'orders' => $orders,
            'menu' => $menu
        ]);
        break;

    case 'update_order_status':
        $id = intval($input['id'] ?? 0);
        $order_id = trim($input['order_id'] ?? '');
        $order_status = trim($input['order_status'] ?? 'Preparing');

        $allowed = ['Preparing', 'Prepared', 'Ready for Pickup', 'Completed', 'Cancelled'];
        if (!in_array($order_status, $allowed)) {
            echo json_encode(['success' => false, 'message' => 'Invalid status']);
            exit;
        }

        if ($id > 0) {
            $stmt = $conn->prepare("UPDATE orders SET order_status = ? WHERE id = ?");
            $stmt->bind_param("si", $order_status, $id);
            $stmt->execute();
        } elseif ($order_id !== '') {
            $stmt = $conn->prepare("UPDATE orders SET order_status = ? WHERE order_id = ?");
            $stmt->bind_param("ss", $order_status, $order_id);
            $stmt->execute();
        }

        echo json_encode(['success' => true, 'order_status' => $order_status]);
        break;

    case 'toggle_item_stock':
        $item_id = intval($input['item_id'] ?? 0);
        $is_available = intval($input['is_available'] ?? 1);
        $stmt = $conn->prepare("UPDATE menu_items SET is_available = ? WHERE id = ?");
        $stmt->bind_param("ii", $is_available, $item_id);
        $stmt->execute();
        echo json_encode(['success' => true]);
        break;

    case 'toggle_stall_status':
        $hotel_name = trim($input['hotel_name'] ?? 'Catina de Naples');
        $status = trim($input['status'] ?? 'Open');
        $stmt = $conn->prepare("UPDATE hotels SET status = ? WHERE LOWER(name) = LOWER(?)");
        $stmt->bind_param("ss", $status, $hotel_name);
        $stmt->execute();
        echo json_encode(['success' => true, 'status' => $status]);
        break;

    default:
        echo json_encode(['success' => false, 'message' => 'Invalid hotel action']);
}
?>
