if (!localStorage.getItem('initialized')) {
    localStorage.setItem('isLoggedIn', 'false');
    localStorage.setItem('initialized', 'true');
}

const fallbackUsers = {
    "balaji.240014@cce.ritchennai.edu.in": {
        password: "codecrusaders",
        name: "Balaji",
        phone: "+91 98401 24014",
        dept: "B.E. CCE - RIT Chennai",
        role: "user",
        memberType: "college"
    },
    "priya.240021@cce.ritchennai.edu.in": {
        password: "student123",
        name: "Priya S",
        phone: "+91 98402 24021",
        dept: "B.E. CCE - RIT Chennai",
        role: "user",
        memberType: "college"
    },
    "arjun.240035@cce.ritchennai.edu.in": {
        password: "student123",
        name: "Arjun K",
        phone: "+91 98403 24035",
        dept: "B.E. CCE - RIT Chennai",
        role: "user",
        memberType: "college"
    },
    "john.doe@example.com": {
        password: "password123",
        name: "John Doe",
        phone: "+91 98400 11223",
        dept: "Visitor / Guest",
        role: "user",
        memberType: "outsider"
    },
    "jane.doe@example.com": {
        password: "securepass",
        name: "Jane Doe",
        phone: "+91 98400 44556",
        dept: "Visitor / Guest",
        role: "user",
        memberType: "outsider"
    },
    "admin@bytesandbites.com": {
        password: "admin123",
        name: "Canteen Admin",
        phone: "+91 98435 74835",
        dept: "RIT Canteen Management",
        role: "admin",
        memberType: "admin"
    },
    "catina@bytesandbites.com": {
        password: "hotel123",
        name: "Catina de Naples Kitchen",
        phone: "+91 98410 11001",
        dept: "Catina de Naples",
        role: "hotel",
        hotelName: "Catina de Naples",
        memberType: "hotel"
    },
    "aaharam@bytesandbites.com": {
        password: "hotel123",
        name: "Aaharam Indian Deli Kitchen",
        phone: "+91 98410 11002",
        dept: "Aaharam indian deli",
        role: "hotel",
        hotelName: "Aaharam indian deli",
        memberType: "hotel"
    },
    "pacific@bytesandbites.com": {
        password: "hotel123",
        name: "The Pacific Cafe Kitchen",
        phone: "+91 98410 11003",
        dept: "The pacific Cafe",
        role: "hotel",
        hotelName: "The pacific Cafe",
        memberType: "hotel"
    }
};

function isValidCollegeEmail(email) {
    return email.endsWith('@cce.ritchennai.edu.in') || email.endsWith('@ritchennai.edu.in');
}

// Instant 1-click Demo Role Switcher (User | Admin | Hotel) in top-right corner
function switchDemoView(viewRole) {
    if (viewRole === 'user') {
        completeLogin(
            'balaji.240014@cce.ritchennai.edu.in',
            'Balaji',
            'user',
            '+91 98401 24014',
            'B.E. CCE - RIT Chennai',
            'college',
            null,
            'index.html'
        );
    } else if (viewRole === 'admin') {
        completeLogin(
            'admin@bytesandbites.com',
            'Canteen Admin',
            'admin',
            '+91 98435 74835',
            'RIT Canteen Management',
            'admin',
            null,
            'admin/dashboard.html'
        );
    } else if (viewRole === 'hotel') {
        completeLogin(
            'catina@bytesandbites.com',
            'Catina de Naples Kitchen',
            'hotel',
            '+91 98410 11001',
            'Catina de Naples',
            'hotel',
            'Catina de Naples',
            'hotel/dashboard.html'
        );
    }
}

async function checkLogin(expectedRole = 'user', customEmailId = 'email', customPassId = 'password', memberType = 'college') {
    const emailEl = document.getElementById(customEmailId);
    const passEl = document.getElementById(customPassId);
    const email = emailEl ? emailEl.value.trim().toLowerCase() : '';
    const password = passEl ? passEl.value : '';

    if (!email) {
        alert("Please enter your Email ID.");
        return;
    }

    // Automatically route if admin or hotel demo credentials are entered
    let effectiveRole = expectedRole;
    if (email === 'admin@bytesandbites.com') effectiveRole = 'admin';
    if (email === 'catina@bytesandbites.com' || email === 'aaharam@bytesandbites.com' || email === 'pacific@bytesandbites.com') {
        effectiveRole = 'hotel';
    }

    // Verify College Member vs Outsider on Student/User login
    if (effectiveRole === 'user' && memberType === 'college') {
        if (!isValidCollegeEmail(email)) {
            alert("College Member Verification Failed!\nPlease enter a verified RIT college email ID ending with @cce.ritchennai.edu.in (e.g. balaji.240014@cce.ritchennai.edu.in) or switch to 'Outsider / Guest' mode.");
            return;
        }
    }

    if (!password && (effectiveRole === 'admin' || effectiveRole === 'hotel' || fallbackUsers[email])) {
        alert("Please enter your password.");
        return;
    }

    try {
        const res = await fetch('api/login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, role: effectiveRole, member_type: memberType })
        });
        const data = await res.json();
        if (data.success) {
            const extra = fallbackUsers[email] || {};
            completeLogin(
                data.user.email,
                data.user.name,
                data.user.role,
                extra.phone || '+91 98401 24014',
                memberType === 'outsider' ? 'Campus Guest / Outsider' : (extra.dept || 'RIT Chennai Campus'),
                memberType,
                data.user.hotel_name || extra.hotelName || 'Catina de Naples'
            );
            return;
        } else if (data.db_connected !== false) {
            alert(data.message || "Invalid credentials.");
            return;
        }
    } catch (e) {
        // Fallback offline/static verification
    }

    const record = fallbackUsers[email];
    if (record) {
        if (record.password !== password) {
            alert("Invalid password. Please check your credentials and try again.");
            return;
        }
        completeLogin(
            email,
            record.name,
            record.role,
            record.phone,
            record.dept,
            record.memberType || memberType,
            record.hotelName || 'Catina de Naples'
        );
        return;
    }

    // Verified RIT college email not in static demo map
    if (effectiveRole === 'user' && memberType === 'college' && isValidCollegeEmail(email)) {
        const rawName = email.split('@')[0].split('.')[0];
        const cleanName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
        completeLogin(email, cleanName, 'user', '+91 98400 00000', 'RIT Chennai Student', 'college', null);
        return;
    }

    // Outsider / Guest instant access with valid email
    if (effectiveRole === 'user' && memberType === 'outsider' && email.includes('@')) {
        const rawName = email.split('@')[0];
        const cleanName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
        completeLogin(email, cleanName + ' (Guest)', 'user', '+91 98400 00000', 'Campus Visitor / Outsider', 'outsider', null);
        return;
    }

    alert("Invalid email or password. Please try again.");
}

function completeLogin(email, name, role, phone = '+91 98401 24014', dept = 'RIT Chennai', memberType = 'college', hotelName = 'Catina de Naples', customRedirect = null) {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userName', name);
    localStorage.setItem('userRole', role);
    localStorage.setItem('userPhone', phone);
    localStorage.setItem('userDept', dept);
    localStorage.setItem('memberType', memberType);
    if (hotelName) {
        localStorage.setItem('hotelName', hotelName);
    }

    if (customRedirect) {
        window.location.href = customRedirect;
        return;
    }

    if (role === 'admin') {
        window.location.href = "admin/dashboard.html";
    } else if (role === 'hotel') {
        window.location.href = "hotel/dashboard.html";
    } else {
        window.location.href = "index.html";
    }
}

function logout() {
    localStorage.setItem('isLoggedIn', 'false');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userPhone');
    localStorage.removeItem('userDept');
    localStorage.removeItem('memberType');
    localStorage.removeItem('hotelName');
    window.location.href = "login.html";
}

function checkLoginStatus() {
    return localStorage.getItem('isLoggedIn') === 'true';
}

function toggleProfilePopover(event) {
    if (event) event.stopPropagation();
    const popover = document.getElementById('chrome-profile-popover');
    if (!popover) return;
    renderProfilePopoverContent();
    popover.classList.toggle('open');
}

function renderProfilePopoverContent() {
    const popover = document.getElementById('chrome-profile-popover');
    if (!popover) return;

    const isLoggedIn = checkLoginStatus();
    const name = localStorage.getItem('userName') || 'Guest Student';
    const email = localStorage.getItem('userEmail') || 'Not signed in';
    const phone = localStorage.getItem('userPhone') || '+91 98401 24014';
    const dept = localStorage.getItem('userDept') || 'RIT Chennai Campus';
    const role = localStorage.getItem('userRole') || 'user';
    const memberType = localStorage.getItem('memberType') || 'college';
    const initials = name.charAt(0).toUpperCase();

    const localOrders = JSON.parse(localStorage.getItem('bnb_local_orders') || '[]');
    const userOrders = localOrders.slice(0, 3);

    const ordersHtml = userOrders.length > 0
        ? userOrders.map(o => `
            <div class="mini-order-item">
              <div class="mini-order-top">
                <span>${o.order_id}</span>
                <span class="mini-order-token">${o.pickup_code}</span>
              </div>
              <div style="color:#57606f; margin-top:2px;">
                ${(o.items || []).map(i => `${i.name} x${i.qty}`).join(', ')} &bull; <strong>₹${parseFloat(o.total_amount).toFixed(0)}</strong>
              </div>
              <div style="margin-top:4px; font-size:0.72rem; font-weight:700; color:${o.order_status === 'Prepared' || o.order_status === 'Ready for Pickup' ? '#1eae58' : '#e67e22'};">
                <i class="fas fa-fire-alt"></i> Kitchen Status: ${o.order_status || 'Preparing'}
              </div>
            </div>
          `).join('')
        : `<p style="font-size:0.78rem; color:#747d8c; padding:6px 0;">No recent orders yet. Order from any canteen stall to get your pickup code!</p>`;

    if (isLoggedIn) {
        const badgeLabel = role === 'admin'
            ? 'Canteen Administrator'
            : (role === 'hotel' ? 'Hotel Kitchen Partner' : (memberType === 'outsider' ? 'Campus Visitor / Outsider' : 'RIT College Member Verified'));

        popover.innerHTML = `
          <div class="profile-popover-header">
            <div class="profile-avatar-lg">${initials}</div>
            <div class="profile-header-meta">
              <h4>${name}</h4>
              <p>${email}</p>
              <span class="profile-role-pill">${badgeLabel}</span>
            </div>
          </div>
          <div class="profile-popover-body">
            <div class="profile-info-list">
              <div class="profile-info-row">
                <span><i class="fas fa-user"></i> Username</span>
                <span>${name}</span>
              </div>
              <div class="profile-info-row">
                <span><i class="fas fa-envelope"></i> Email ID</span>
                <span style="max-width:175px; overflow:hidden; text-overflow:ellipsis;">${email}</span>
              </div>
              <div class="profile-info-row">
                <span><i class="fas fa-phone"></i> Phone No</span>
                <span>${phone}</span>
              </div>
              <div class="profile-info-row">
                <span><i class="fas fa-university"></i> Access Type</span>
                <span>${dept}</span>
              </div>
            </div>

            <div class="campus-offer-card">
              <h5><i class="fas fa-gift"></i> ${memberType === 'outsider' ? 'Visitor Canteen Pass' : 'RIT Student Campus Perks'}</h5>
              <p>${memberType === 'outsider'
                ? 'Welcome to RIT Canteen! Pre-order online via UPI and collect directly with your pickup token.'
                : 'Use code <strong>RITBITES10</strong> at counter pickup for complimentary extra chutney/dip & priority student queue!'}</p>
            </div>

            <div class="profile-orders-box">
              <h5>
                <span><i class="fas fa-history"></i> Live & Previous Orders</span>
                <span style="font-size:0.72rem; color:#747d8c;">${localOrders.length} total</span>
              </h5>
              ${ordersHtml}
            </div>

            <div class="profile-actions-footer">
              <a href="hotel/dashboard.html" class="btn-profile-action" style="background:#fff0f0; color:#ff6b6b; border:1px solid rgba(255,107,107,0.35);">
                <i class="fas fa-utensils"></i> Hotel Kitchen View (Catina de Naples)
              </a>
              <a href="admin/dashboard.html" class="btn-profile-action btn-admin-portal">
                <i class="fas fa-chart-line"></i> Open Admin Portal
              </a>
              <button type="button" class="btn-profile-action btn-logout-profile" onclick="logout()">
                <i class="fas fa-sign-out-alt"></i> Sign Out
              </button>
            </div>
          </div>
        `;
    } else {
        renderPopoverLoginForm(popover, false);
    }
}

function showPopoverAdminSwitch() {
    const popover = document.getElementById('chrome-profile-popover');
    if (popover) renderPopoverLoginForm(popover, true);
}

function renderPopoverLoginForm(popover, isSwitch = false) {
    popover.innerHTML = `
      <div class="profile-popover-header">
        <div class="profile-avatar-lg"><i class="fas fa-user"></i></div>
        <div class="profile-header-meta">
          <h4>${isSwitch ? 'Switch Account / Portal' : 'Sign in to Bytes & Bites'}</h4>
          <p>Student, Hotel Kitchen & Admin console</p>
        </div>
      </div>
      <div class="profile-popover-body">
        <form class="popover-login-form" onsubmit="event.preventDefault(); checkLogin('user', 'popover-login-email', 'popover-login-pass', 'college');">
          <div class="p-group">
            <label>Email ID (College, Hotel, or Admin)</label>
            <input type="email" id="popover-login-email" placeholder="e.g. balaji.240014@cce.ritchennai.edu.in" required>
          </div>
          <div class="p-group">
            <label>Password</label>
            <input type="password" id="popover-login-pass" placeholder="Enter password" required>
          </div>
          <button type="submit" class="btn-profile-action btn-admin-portal" style="background:#ff6b6b;">
            <i class="fas fa-sign-in-alt"></i> Sign In
          </button>
        </form>
        ${isSwitch ? `
          <button type="button" class="btn-profile-action" style="margin-top:8px; background:#f1f2f6; color:#2f3542;" onclick="renderProfilePopoverContent()">
            &larr; Back to Profile
          </button>` : ''}
      </div>
    `;
}

document.addEventListener('DOMContentLoaded', () => {
    const dot = document.getElementById('profile-status-dot');
    if (dot) {
        if (checkLoginStatus()) {
            dot.classList.remove('logged-out');
        } else {
            dot.classList.add('logged-out');
        }
    }

    document.addEventListener('click', (e) => {
        const popover = document.getElementById('chrome-profile-popover');
        if (popover && popover.classList.contains('open') && !e.target.closest('.profile-menu-wrapper')) {
            popover.classList.remove('open');
        }
    });
});
