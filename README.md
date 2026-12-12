# Bytes and Bites - RIT Canteen Food Ordering, Hotel Kitchen & Admin Portal

## How to Run in XAMPP (PHP + MySQL)
1. Copy the `bytesandbites` project folder into `C:\xampp\htdocs\bytesandbites\`.
2. Copy your existing `Canteen/` and `ish photography/` image folders into `C:\xampp\htdocs\bytesandbites\` (keeping existing images intact).
3. Start **Apache** and **MySQL** in the XAMPP Control Panel.
4. Open `http://localhost/phpmyadmin`, click **Import**, and upload `sql/bytesandbites.sql` to create the `bytesandbites` database with tables and demo records.
5. Open `http://localhost/bytesandbites/login.html` to start at the RIT Canteen Login & Verification Portal.

## Three Connected Views (Top-Right Switcher)
- **User View (`index.html`):** Student / Outsider access, menu browsing, cart, online UPI QR payment, and live kitchen status tracking.
  - Demo College Mail: `balaji.240014@cce.ritchennai.edu.in` / `codecrusaders`
  - Outsider / Guest Mode: Toggle "Outsider / Guest" on `login.html`
- **Hotel Kitchen View (`hotel/dashboard.html`):** Live order tickets for **Catina de Naples** (and stall switcher), pickup code verification, and status updates (`Preparing`, `Prepared`, `Completed`).
  - Demo Hotel Login: `catina@bytesandbites.com` / `hotel123`
- **Admin View (`admin/dashboard.html`):** Full analytics, revenue charts, order & payment management, stall controls, and reviews.
  - Demo Admin Login: `admin@bytesandbites.com` / `admin123`
