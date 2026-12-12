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

##Project Structure 

* **├── index.html                 # Campus Food Court landing page
├── login.html & login.js      # Domain-aware unified authentication
├── portal.html                # Integrated portal with top-right panel switcher
├── assets/
│   ├── css/styles.css         # Unified theme and responsive layout
│   └── js/                    # Synchronized store, student, hotel, and admin logic
├── admin/                     # Standalone Quick Pickup Admin dashboards & ledgers
├── hotel/                     # Standalone Hotel Kitchen live order display
├── api/                       # PHP REST endpoints (auth, orders, menu, settlements)
├── sql/                       # MySQL schema and seed data (rit_canteen)
├── Canteen/                   # Outlet branding and hero graphics
└── ish photography/           # Menu dish photography assets
