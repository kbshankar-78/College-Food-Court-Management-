# Bytes & Bites — College Food Court Management System


**Bytes & Bites** is a unified campus food court management and Quick Pickup portal built for students, partner hotel kitchens, and food court operations teams at RIT Canteen. It eliminates peak-hour counter queues and fragmented manual billing by synchronizing student pre-orders, real-time kitchen preparation queues, live menu stock availability, and automated **11:00 PM IST** daily financial settlements within a single domain-routed interface.

---

## Live Demo & Previews

* **Live Front-End Portal:** [https://kbshankar-78.github.io/College-Food-Court-Management-/](https://kbshankar-78.github.io/College-Food-Court-Management-/)
* **Featured Campus Outlets:**
  * ![RIT Food Court Banner](Canteen/hero-banner.jpg)
  * **Aaharam Indian Deli** • **Catina de Naples** • **The Pacific Cafe**

---

## Features & Tech Stack

### Core Capabilities
* **Domain-Aware Unified Login:** Automatically routes users to their respective workspace based on email domain (`@ritchennai.edu.in` → Student View, `@ritcanteen.in` → Hotel Kitchen Portal, `admin@ritcanteen.in` → Quick Pickup Admin Console) alongside one-click Guest Student Access.
* **Top-Right Panel Switcher:** Seamless role navigation across **User View**, **Hotel Kitchen**, and **Admin Portal** with synchronized live state.
* **Student Quick Pickup Ordering:** Multi-outlet menu browsing, live cart totals, real-time stock checks, and order tracking (`Placed` → `Preparing` → `Ready` → `Picked Up`).
* **Hotel Kitchen Display & Stock Control:** Live incoming order queue with one-click preparation stage transitions and instant dish availability toggles (`Available` / `Sold Out`).
* **Quick Pickup Admin Console:** Real-time gross volume and platform commission KPIs, automated **11:00 PM IST** daily hotel payout batches, payout audit logs, partner restaurant directory (with bank/IFSC details and commission rates), and onboarding request approvals.

### Tech Stack
* **Frontend:** HTML5, CSS3 (Custom Dark-Slate & Warm-Orange UI), Vanilla JavaScript (ES6+, `localStorage` live sync engine)
* **Backend:** PHP 8+ REST API (`PDO` with prepared statements)
* **Database:** MySQL / MariaDB (XAMPP compatible)

---

## Installation

### Option A: Front-End Only (Static / GitHub Pages)
No build tools or dependencies are required to run the interactive client portal:

```bash
**Full-Stack Local Setup (XAMPP + PHP + MySQL)
Clone into your XAMPP htdocs directory:

Bash
cd C:\xampp\htdocs
git clone [https://github.com/kbshankar-78/College-Food-Court-Management-.git](https://github.com/kbshankar-78/College-Food-Court-Management-.git) bytesandbites
Start Apache and MySQL from the XAMPP Control Panel.

Import the Database Schema & Seed Data:

Open http://localhost/phpmyadmin in your browser.

Run sql/schema.sql to create the rit_canteen database and tables (hotels, menu_items, orders, settlements).

Run sql/seed_data.sql to populate the initial campus outlets and menu items.

Launch the Application:
Navigate to http://localhost/bytesandbites/index.html.**
git clone [https://github.com/kbshankar-78/College-Food-Court-Management-.git](https://github.com/kbshankar-78/College-Food-Court-Management-.git)
cd College-Food-Court-Management-
