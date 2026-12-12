-- Bytes and Bites Canteen Management Database
-- Import this file into phpMyAdmin (XAMPP)

CREATE DATABASE IF NOT EXISTS `bytesandbites` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `bytesandbites`;

-- --------------------------------------------------------
-- Table: users (Students/Customers, Admins & Hotel Partners)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('user', 'admin', 'hotel') DEFAULT 'user',
  `hotel_name` VARCHAR(100) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `hotel_name`) VALUES
(1, 'Balaji', 'balaji.240014@cce.ritchennai.edu.in', 'codecrusaders', 'user', NULL),
(2, 'John Doe', 'john.doe@example.com', 'password123', 'user', NULL),
(3, 'Jane Doe', 'jane.doe@example.com', 'securepass', 'user', NULL),
(4, 'Canteen Admin', 'admin@bytesandbites.com', 'admin123', 'admin', NULL),
(5, 'Priya S', 'priya.240021@cce.ritchennai.edu.in', 'student123', 'user', NULL),
(6, 'Arjun K', 'arjun.240035@cce.ritchennai.edu.in', 'student123', 'user', NULL),
(7, 'Catina de Naples Kitchen', 'catina@bytesandbites.com', 'hotel123', 'hotel', 'Catina de Naples'),
(8, 'Aaharam Indian Deli Kitchen', 'aaharam@bytesandbites.com', 'hotel123', 'hotel', 'Aaharam indian deli'),
(9, 'The Pacific Cafe Kitchen', 'pacific@bytesandbites.com', 'hotel123', 'hotel', 'The pacific Cafe')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `role` = VALUES(`role`), `hotel_name` = VALUES(`hotel_name`);

-- --------------------------------------------------------
-- Table: hotels (Canteen Stalls / Restaurants)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `hotels` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL UNIQUE,
  `page_file` VARCHAR(120) NOT NULL,
  `image_path` VARCHAR(255) NOT NULL,
  `location` VARCHAR(100) DEFAULT 'Canteen',
  `hours` VARCHAR(100) DEFAULT 'Open 9:00 AM - 03:00 PM',
  `rating` DECIMAL(2,1) DEFAULT 4.5,
  `review_count` INT DEFAULT 0,
  `description` TEXT,
  `status` ENUM('Open', 'Closed') DEFAULT 'Open'
) ENGINE=InnoDB;

INSERT INTO `hotels` (`id`, `name`, `slug`, `page_file`, `image_path`, `location`, `hours`, `rating`, `review_count`, `description`, `status`) VALUES
(1, 'Catina de Naples', 'catina-de-naples', 'Catina de Naples.html', 'ish photography/Catina de Naples.png', 'Canteen', 'Open 9:00 AM - 03:00 PM', 4.3, 205, 'Savory pastas, flavorful noodles, crispy fries served in a relaxed, casual atmosphere. Perfect for comfort food lovers craving hearty classics with a modern twist.', 'Open'),
(2, 'Aaharam indian deli', 'aaharam-indian-deli', 'Aaharam indian deli.html', 'ish photography/Aharam indian delicacy.jpg', 'Canteen', 'Open 9:00 AM - 03:00 PM', 4.8, 187, 'Zesty chatpati idlis and flaky, golden parottas served in a vibrant, casual setting.', 'Open'),
(3, 'The pacific Cafe', 'the-pacific-cafe', 'The pacific Cafe.html', 'ish photography/The Pacific Cafe.jpg', 'Canteen', 'Open 9:00 AM - 03:00 PM', 4.2, 142, 'Relaxing atmosphere with specialty coffees and freshly baked pastries', 'Open')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- --------------------------------------------------------
-- Table: menu_items
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `menu_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `hotel_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `price` DECIMAL(10,2) NOT NULL,
  `rating` DECIMAL(2,1) DEFAULT 4.5,
  `image_path` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `is_available` TINYINT(1) DEFAULT 1,
  `total_sold` INT DEFAULT 0,
  FOREIGN KEY (`hotel_id`) REFERENCES `hotels`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT INTO `menu_items` (`id`, `hotel_id`, `name`, `price`, `rating`, `image_path`, `description`, `is_available`, `total_sold`) VALUES
-- Catina de Naples
(1, 1, 'Egg noodles', 50.00, 4.3, 'Canteen/Catina de Naples/Egg Noodles.jpeg', 'Our classic egg noodles, tossed to perfection with a rich, savory sauce, tender vegetables, and your choice of protein, all finished with a touch of fresh herbs for a hearty, flavorful experience.', 1, 148),
(2, 1, 'Egg pasta', 50.00, 4.9, 'Canteen/Catina de Naples/Egg Pasta.jpeg', 'Our classic pasta, cooked al dente and tossed in a rich, savory sauce with tender vegetables and your choice of protein, finished with a sprinkle of fresh herbs for a hearty, unforgettable experience.', 1, 192),
(3, 1, 'French Fries', 50.00, 4.8, 'Canteen/Catina de Naples/French Fries.jpeg', 'Crispy golden fries seasoned with our signature spice blend. Served with your choice of dipping sauce.', 1, 235),
(4, 1, 'Peri Peri fries', 60.00, 4.4, 'Canteen/Catina de Naples/Peri Peri Fries.jpeg', 'Crispy golden fries tossed in spicy, tangy peri-peri seasoning for a bold kick.', 1, 118),
(5, 1, 'Veg Noodle', 50.00, 4.2, 'Canteen/Catina de Naples/Veg Noodles.jpeg', 'Wok-tossed noodles loaded with crisp garden vegetables and aromatic Indo-Italian seasonings.', 1, 94),
(6, 1, 'Veg pasta', 35.00, 4.1, 'Canteen/Catina de Naples/Veg Pasta.jpeg', 'Penne pasta simmered in a rich tomato and herb sauce with fresh sauteed vegetables.', 1, 76),

-- Aaharam indian deli
(7, 2, 'Chappati', 50.00, 4.8, 'Canteen/Aharam indian deli/Chapati.jpeg', 'Soft whole-wheat chappatis served warm with flavorful homestyle South Indian kurma and gravy.', 1, 165),
(8, 2, 'Idly', 30.00, 4.9, 'Canteen/Aharam indian deli/Idly.jpeg', 'Steamed, fluffy South Indian rice cakes served with piping hot sambar and fresh coconut chutney.', 1, 260),
(9, 2, 'Parotta', 40.00, 4.5, 'Canteen/Aharam indian deli/Parotta.jpeg', 'Flaky, multi-layered Malabar parotta paired with rich, aromatic veg salna.', 1, 184),
(10, 2, 'Sambar Rice', 35.00, 4.9, 'Canteen/Aharam indian deli/Sambar Rice.jpg', 'Hearty, tangy lentil and rice comfort bowl tempered with ghee, curry leaves, and roasted spices.', 1, 210),
(11, 2, 'Veg biryani', 50.00, 4.4, 'Canteen/Aharam indian deli/Veg Biryani.jpeg', 'Fragrant basmati rice cooked with whole spices and garden vegetables, served with cooling raita.', 1, 132),

-- The pacific Cafe
(12, 3, 'Egg Puff', 25.00, 4.9, 'Canteen/The Pacific Cafe/Egg Puff.jpg', 'Golden, flaky puff pastry stuffed with spiced masala boiled egg.', 1, 245),
(13, 3, 'Cold Coffee', 45.00, 4.6, 'Canteen/The Pacific Cafe/Cold Coffee.jpeg', 'Chilled, creamy blended coffee topped with rich froth.', 1, 154),
(14, 3, 'Badam Milk', 35.00, 4.5, 'Canteen/The Pacific Cafe/Badam Milk.jpeg', 'Chilled saffron and almond infused milk garnished with crunchy nuts.', 1, 88),
(15, 3, 'Rose Milk', 30.00, 4.4, 'Canteen/The Pacific Cafe/Rose Milk.jpeg', 'Refreshing chilled milk sweetened with fragrant rose syrup.', 1, 102),
(16, 3, 'Maa', 20.00, 4.1, 'Canteen/The Pacific Cafe/Maa.jpeg', 'Chilled mango fruit drink for a quick midday refreshment.', 1, 41),
(17, 3, 'Sip up', 15.00, 4.0, 'Canteen/The Pacific Cafe/Sip up.jpeg', 'Chilled fruity ice pop treat to beat the afternoon heat.', 1, 34)
ON DUPLICATE KEY UPDATE `price` = VALUES(`price`);

-- --------------------------------------------------------
-- Table: orders (Connected across User, Hotel Kitchen & Admin)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` VARCHAR(30) NOT NULL UNIQUE,
  `pickup_code` VARCHAR(12) NOT NULL UNIQUE,
  `customer_name` VARCHAR(100) NOT NULL,
  `customer_email` VARCHAR(150) NOT NULL,
  `hotel_name` VARCHAR(100) NOT NULL,
  `items_json` TEXT NOT NULL,
  `total_amount` DECIMAL(10,2) NOT NULL,
  `payment_method` VARCHAR(100) NOT NULL DEFAULT 'UPI',
  `payment_status` ENUM('Paid', 'Pending', 'Refunded') DEFAULT 'Paid',
  `order_status` ENUM('Preparing', 'Prepared', 'Ready for Pickup', 'Completed', 'Cancelled') DEFAULT 'Preparing',
  `created_at` DATETIME NOT NULL
) ENGINE=InnoDB;

INSERT INTO `orders` (`order_id`, `pickup_code`, `customer_name`, `customer_email`, `hotel_name`, `items_json`, `total_amount`, `payment_method`, `payment_status`, `order_status`, `created_at`) VALUES
('ORD-2026-8410', 'BNB-4921', 'Balaji', 'balaji.240014@cce.ritchennai.edu.in', 'Catina de Naples', '[{"name":"Egg pasta","qty":2,"price":50},{"name":"French Fries","qty":1,"price":50}]', 150.00, 'UPI [9843574835@fam]', 'Paid', 'Completed', DATE_SUB(NOW(), INTERVAL 6 DAY)),
('ORD-2026-8411', 'BNB-7315', 'Priya S', 'priya.240021@cce.ritchennai.edu.in', 'Aaharam indian deli', '[{"name":"Idly","qty":2,"price":30},{"name":"Sambar Rice","qty":1,"price":35}]', 95.00, 'UPI [9843574835@fam]', 'Paid', 'Completed', DATE_SUB(NOW(), INTERVAL 5 DAY)),
('ORD-2026-8412', 'BNB-1084', 'Arjun K', 'arjun.240035@cce.ritchennai.edu.in', 'The pacific Cafe', '[{"name":"Egg Puff","qty":2,"price":25},{"name":"Cold Coffee","qty":1,"price":45}]', 95.00, 'Card', 'Paid', 'Completed', DATE_SUB(NOW(), INTERVAL 4 DAY)),
('ORD-2026-8413', 'BNB-6629', 'John Doe', 'john.doe@example.com', 'Catina de Naples', '[{"name":"Peri Peri fries","qty":2,"price":60},{"name":"Egg noodles","qty":1,"price":50}]', 170.00, 'UPI [9843574835@fam]', 'Paid', 'Prepared', DATE_SUB(NOW(), INTERVAL 15 MINUTE)),
('ORD-2026-8414', 'BNB-9150', 'Jane Doe', 'jane.doe@example.com', 'Aaharam indian deli', '[{"name":"Parotta","qty":2,"price":40},{"name":"Veg biryani","qty":1,"price":50}]', 130.00, 'Wallet', 'Paid', 'Completed', DATE_SUB(NOW(), INTERVAL 2 DAY)),
('ORD-2026-8415', 'BNB-3348', 'Balaji', 'balaji.240014@cce.ritchennai.edu.in', 'The pacific Cafe', '[{"name":"Badam Milk","qty":2,"price":35},{"name":"Egg Puff","qty":2,"price":25}]', 120.00, 'UPI [9843574835@fam]', 'Paid', 'Prepared', DATE_SUB(NOW(), INTERVAL 1 DAY)),
('ORD-2026-8416', 'BNB-5802', 'Priya S', 'priya.240021@cce.ritchennai.edu.in', 'Catina de Naples', '[{"name":"French Fries","qty":2,"price":50},{"name":"Egg pasta","qty":1,"price":50}]', 150.00, 'UPI [9843574835@fam]', 'Paid', 'Preparing', NOW()),
('ORD-2026-8417', 'BNB-7741', 'Arjun K', 'arjun.240035@cce.ritchennai.edu.in', 'Aaharam indian deli', '[{"name":"Chappati","qty":1,"price":50},{"name":"Sambar Rice","qty":1,"price":35}]', 85.00, 'Card', 'Pending', 'Preparing', NOW())
ON DUPLICATE KEY UPDATE `order_status` = VALUES(`order_status`);

-- --------------------------------------------------------
-- Table: reviews
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `reviews` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `hotel_name` VARCHAR(100) NOT NULL,
  `item_name` VARCHAR(100) NOT NULL,
  `reviewer_name` VARCHAR(100) NOT NULL,
  `rating` INT NOT NULL DEFAULT 5,
  `short_desc` VARCHAR(255) DEFAULT '',
  `comment` TEXT,
  `status` ENUM('Approved', 'Pending') DEFAULT 'Approved',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO `reviews` (`hotel_name`, `item_name`, `reviewer_name`, `rating`, `short_desc`, `comment`, `status`) VALUES
('Catina de Naples', 'Egg noodles', 'John Smith', 5, 'Rich & flavorful!', 'Absolutely delicious! Best egg noodles in the canteen. Will definitely come back for more!', 'Approved'),
('Catina de Naples', 'Egg pasta', 'Sarah Johnson', 5, 'Creamy & al dente', 'Great flavor and generous portion. The seasoning is spot on!', 'Approved'),
('Catina de Naples', 'French Fries', 'Mike Thompson', 5, 'Super crispy', 'Perfect portion size and served piping hot with great seasoning.', 'Approved'),
('Aaharam indian deli', 'Idly', 'Maria Romano', 5, 'Soft and fluffy', 'Authentic South Indian taste! The sambar and coconut chutney are super fresh.', 'Approved'),
('Aaharam indian deli', 'Sambar Rice', 'David Wilson', 5, 'Homestyle comfort', 'Hearty, tangy, and filling. Best lunch option on campus!', 'Approved'),
('The pacific Cafe', 'Egg Puff', 'Jennifer Brown', 5, 'Flaky and fresh', 'Warm, crispy layers with a well-spiced masala filling. Pairs great with Cold Coffee.', 'Approved');
