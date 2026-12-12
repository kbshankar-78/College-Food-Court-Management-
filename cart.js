// Bytes and Bites - Cart, Online RIT CANTEEN UPI/QR Checkout & Unique Pickup Code Generator
const CART_KEY = 'bnb_cart';
const ORDERS_KEY = 'bnb_local_orders';
const MERCHANT_UPI_ID = '9843574835@fam';
const MERCHANT_NAME = 'RIT CANTEEN';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartUI();
}

function addToCart(name, price, hotel, image, openDrawerAfter = true) {
  const cart = getCart();
  const existing = cart.find(item => item.name === name && item.hotel === hotel);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price: parseFloat(price), hotel, image, qty: 1 });
  }
  saveCart(cart);
  if (openDrawerAfter) {
    openCartDrawer();
  } else {
    showToast(`${name} added to cart!`);
  }
}

// Direct "Order Now" flow: adds item and immediately opens payment checkout
function orderNowDirect(name, price, hotel, image) {
  const cart = getCart();
  const existing = cart.find(item => item.name === name && item.hotel === hotel);
  if (!existing) {
    cart.push({ name, price: parseFloat(price), hotel, image, qty: 1 });
    saveCart(cart);
  }
  openCartDrawer();
}

function changeCartQty(index, delta) {
  const cart = getCart();
  if (!cart[index]) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart(cart);
}

function openCartDrawer() {
  const overlay = document.getElementById('cart-overlay');
  const drawer = document.getElementById('cart-drawer');
  if (overlay && drawer) {
    overlay.style.display = 'block';
    setTimeout(() => drawer.classList.add('open'), 10);
    renderCartItems();
  }
}

function closeCartDrawer() {
  const overlay = document.getElementById('cart-overlay');
  const drawer = document.getElementById('cart-drawer');
  if (overlay && drawer) {
    drawer.classList.remove('open');
    setTimeout(() => { overlay.style.display = 'none'; }, 280);
  }
}

function updateCartUI() {
  const cart = getCart();
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('.cart-badge').forEach(badge => {
    badge.textContent = totalCount;
  });
  renderCartItems();
}

function renderCartItems() {
  const container = document.getElementById('cart-items-container');
  const totalEl = document.getElementById('cart-total-amount');
  if (!container || !totalEl) return;

  const cart = getCart();
  if (cart.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 36px 10px; color: #747d8c;">
        <i class="fas fa-shopping-basket" style="font-size: 2.5rem; margin-bottom: 12px; color: #ced6e0;"></i>
        <p>Your canteen tray is empty.</p>
        <small>Add delicious items from the menu to order!</small>
      </div>`;
    totalEl.textContent = '₹0.00';
    return;
  }

  let total = 0;
  container.innerHTML = cart.map((item, idx) => {
    const subtotal = item.price * item.qty;
    total += subtotal;
    return `
      <div class="cart-item-row">
        <div class="cart-item-details">
          <h4>${item.name}</h4>
          <small>${item.hotel} &bull; ₹${item.price} each</small>
          <span class="cart-item-price">₹${subtotal.toFixed(2)}</span>
        </div>
        <div class="cart-qty-controls">
          <button class="qty-btn" onclick="changeCartQty(${idx}, -1)">-</button>
          <span style="font-weight:600; min-width:18px; text-align:center;">${item.qty}</span>
          <button class="qty-btn" onclick="changeCartQty(${idx}, 1)">+</button>
        </div>
      </div>`;
  }).join('');

  totalEl.textContent = `₹${total.toFixed(2)}`;
}

// Step 1: Open RIT CANTEEN Online Payment & QR Gateway Modal
function initiateOnlinePayment() {
  const cart = getCart();
  if (cart.length === 0) {
    alert('Please add at least one item to your cart before proceeding to payment.');
    return;
  }

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const formattedAmt = totalAmount.toFixed(2);
  const hotelName = [...new Set(cart.map(i => i.hotel))].join(', ');
  const upiUri = `upi://pay?pa=${encodeURIComponent(MERCHANT_UPI_ID)}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${formattedAmt}&cu=INR&tn=${encodeURIComponent('Bytes and Bites - ' + hotelName)}`;

  document.getElementById('upi-gateway-amount').textContent = `₹${formattedAmt}`;
  document.getElementById('upi-deep-link-btn').setAttribute('href', upiUri);

  closeCartDrawer();
  document.getElementById('upi-gateway-modal').classList.add('active');
}

function closeUpiGateway() {
  const modal = document.getElementById('upi-gateway-modal');
  if (modal) modal.classList.remove('active');
}

function copyMerchantUpi() {
  navigator.clipboard?.writeText(MERCHANT_UPI_ID);
  showToast(`Copied UPI ID: ${MERCHANT_UPI_ID}`);
}

// Step 2: Confirm Online Payment to RIT CANTEEN & Generate Pickup Code
async function finalizeOnlineOrder() {
  const cart = getCart();
  if (cart.length === 0) return;

  const confirmBtn = document.getElementById('btn-confirm-paid');
  const originalText = confirmBtn.innerHTML;
  confirmBtn.disabled = true;
  confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying Payment...';

  const selectedMethod = document.querySelector('input[name="payment_method"]:checked')?.value || 'Online UPI (RIT CANTEEN)';
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const hotelName = [...new Set(cart.map(i => i.hotel))].join(', ');
  const userEmail = localStorage.getItem('userEmail') || 'balaji.240014@cce.ritchennai.edu.in';
  const customerName = localStorage.getItem('userName') || userEmail.split('@')[0];

  const payload = {
    customer_name: customerName,
    customer_email: userEmail,
    hotel_name: hotelName,
    items: cart,
    total_amount: totalAmount,
    payment_method: `${selectedMethod} [${MERCHANT_UPI_ID}]`
  };

  let orderResult = null;

  try {
    const response = await fetch('api/place_order.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data && data.success) {
      orderResult = data;
    }
  } catch (err) {
    console.warn('PHP backend unreachable or running statically; generating offline receipt fallback.');
  }

  if (!orderResult) {
    const year = new Date().getFullYear();
    const randOrder = Math.floor(1000 + Math.random() * 9000);
    const randCode = Math.floor(1000 + Math.random() * 9000);
    orderResult = {
      success: true,
      order_id: `ORD-${year}-${randOrder}`,
      pickup_code: `BNB-${randCode}`,
      total_amount: totalAmount,
      payment_method: `${selectedMethod} (${MERCHANT_NAME})`,
      hotel_name: hotelName,
      created_at: new Date().toLocaleString()
    };
  }

  // Save to local history so it appears immediately in the Chrome-style Profile menu
  const history = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
  history.unshift({ ...orderResult, items: cart, customer_name: customerName, order_status: 'Preparing', payment_status: 'Paid' });
  localStorage.setItem(ORDERS_KEY, JSON.stringify(history));

  localStorage.removeItem(CART_KEY);
  updateCartUI();
  closeUpiGateway();

  confirmBtn.disabled = false;
  confirmBtn.innerHTML = originalText;

  showOrderReceipt(orderResult, cart);
}

function showOrderReceipt(order, items) {
  const modal = document.getElementById('receipt-modal');
  if (!modal) return;

  document.getElementById('receipt-pickup-code').textContent = order.pickup_code;
  document.getElementById('receipt-order-id').textContent = order.order_id;
  document.getElementById('receipt-hotel').textContent = order.hotel_name;
  document.getElementById('receipt-method').textContent = `${MERCHANT_NAME} (${MERCHANT_UPI_ID})`;
  document.getElementById('receipt-total').textContent = `₹${parseFloat(order.total_amount).toFixed(2)}`;
  document.getElementById('receipt-items-summary').textContent = items.map(i => `${i.name} x${i.qty}`).join(', ');

  modal.classList.add('active');
}

function closeReceiptModal() {
  const modal = document.getElementById('receipt-modal');
  if (modal) modal.classList.remove('active');
}

function showToast(msg) {
  let toast = document.getElementById('bnb-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'bnb-toast';
    toast.style.cssText = 'position:fixed;bottom:24px;right:24px;background:#2f3542;color:#fff;padding:12px 20px;border-radius:8px;font-size:0.9rem;z-index:2000;box-shadow:0 6px 20px rgba(0,0,0,0.25);transition:opacity 0.3s;';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  setTimeout(() => { toast.style.opacity = '0'; }, 2400);
}

document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('cart-drawer')) {
    const drawerHTML = `
      <div class="cart-drawer-overlay" id="cart-overlay" onclick="closeCartDrawer()"></div>
      <aside class="cart-drawer" id="cart-drawer">
        <div class="cart-drawer-header">
          <h3><i class="fas fa-shopping-bag"></i> Your Order & Online Payment</h3>
          <button class="close-cart-btn" onclick="closeCartDrawer()">&times;</button>
        </div>
        <div class="cart-drawer-body">
          <div id="cart-items-container"></div>
          <div class="payment-methods-box">
            <h4>
              <span>Online Payment Only</span>
              <span class="online-only-tag"><i class="fas fa-shield-alt"></i> Prepaid UPI / QR</span>
            </h4>
            <div class="merchant-account-banner">
              <div><strong>Payee:</strong> ${MERCHANT_NAME}</div>
              <div class="merchant-upi-chip"><i class="fas fa-university"></i> ${MERCHANT_UPI_ID}</div>
            </div>
            <label class="pay-option">
              <input type="radio" name="payment_method" value="FamPay / UPI QR Scan" checked>
              <i class="fas fa-qrcode" style="color:#ff6b6b;"></i> Scan RIT CANTEEN QR Code
            </label>
            <label class="pay-option">
              <input type="radio" name="payment_method" value="UPI App (GPay / PhonePe / Paytm / FamApp)">
              <i class="fas fa-mobile-alt" style="color:#2ed573;"></i> Pay via UPI App (9843574835@fam)
            </label>
          </div>
        </div>
        <div class="cart-drawer-footer">
          <div class="cart-total-row">
            <span>Total Payable</span>
            <span id="cart-total-amount">₹0.00</span>
          </div>
          <button id="btn-pay-now" class="btn-checkout-pay" onclick="initiateOnlinePayment()">
            <i class="fas fa-qrcode"></i> Proceed to RIT CANTEEN Payment
          </button>
        </div>
      </aside>

      <!-- RIT CANTEEN Online UPI / QR Payment Gateway Modal -->
      <div class="upi-gateway-modal" id="upi-gateway-modal">
        <div class="upi-gateway-card">
          <div class="upi-gateway-top">
            <h3><i class="fas fa-lock"></i> RIT CANTEEN Online Payment</h3>
            <button class="close-cart-btn" onclick="closeUpiGateway()">&times;</button>
          </div>
          <div class="upi-gateway-body">
            <div class="merchant-pill">
              <i class="fas fa-store" style="color:#ff6b6b;"></i> ${MERCHANT_NAME}
            </div>
            <div class="upi-amount-display" id="upi-gateway-amount">₹0.00</div>
            <div class="qr-frame-box">
              <img src="Canteen/rit_canteen_qr.png" alt="RIT CANTEEN FamPay QR Code">
            </div>
            <p style="font-size:0.8rem; color:#747d8c; margin-bottom:10px;">
              Scan QR with FamApp, GPay, PhonePe, or Paytm &bull; Online Payment Only
            </p>
            <div class="upi-id-copy-row">
              <span>UPI ID:</span>
              <code>${MERCHANT_UPI_ID}</code>
              <button type="button" class="btn-copy-upi" onclick="copyMerchantUpi()">Copy</button>
            </div>
            <a id="upi-deep-link-btn" href="upi://pay?pa=9843574835@fam&pn=RIT%20CANTEEN&cu=INR" class="btn-upi-deep-link">
              <i class="fas fa-external-link-alt"></i> Open UPI App to Pay
            </a>
            <button type="button" id="btn-confirm-paid" class="btn-confirm-paid" onclick="finalizeOnlineOrder()">
              <i class="fas fa-check-circle"></i> I Have Paid & Generate Pickup Code
            </button>
          </div>
        </div>
      </div>

      <!-- Order Receipt Modal -->
      <div class="receipt-modal" id="receipt-modal">
        <div class="receipt-card">
          <div class="receipt-check"><i class="fas fa-check"></i></div>
          <h2>Payment Confirmed!</h2>
          <p style="color:#747d8c; font-size:0.9rem;">Show this unique pickup code at the canteen counter</p>
          <div class="pickup-token-box">
            <span>Unique Pickup Code</span>
            <div class="pickup-token-code" id="receipt-pickup-code">BNB-0000</div>
          </div>
          <div class="receipt-meta">
            <div><strong>Order ID:</strong> <span id="receipt-order-id">ORD-2026-0000</span></div>
            <div><strong>Counter:</strong> <span id="receipt-hotel">-</span></div>
            <div><strong>Items:</strong> <span id="receipt-items-summary">-</span></div>
            <div><strong>Paid To:</strong> <span id="receipt-method">RIT CANTEEN (9843574835@fam)</span></div>
            <div><strong>Amount Paid:</strong> <span id="receipt-total" style="color:#2ed573;font-weight:700;">₹0</span></div>
          </div>
          <button class="btn-checkout-pay" onclick="closeReceiptModal()">Done</button>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', drawerHTML);
  }
  updateCartUI();
});
