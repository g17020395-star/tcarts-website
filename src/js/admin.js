import { showToast, formatPrice, getCategoryLabel } from './nav.js';
import {
  getProducts, addProduct, updateProduct, deleteProduct,
  getOrders, updateOrder, getStats,
  getEnquiries, deleteEnquiry, submitEnquiry,
  subscribeToEnquiries, subscribeToOrders
} from './supabase.js';

const ADMIN_PASSWORD = 'tcarts2026';

// ══════════════════════════════════════════════════════
//  LOGIN
// ══════════════════════════════════════════════════════

document.getElementById('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const pass = document.getElementById('adminPass').value;
  if (pass === ADMIN_PASSWORD) {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    sessionStorage.setItem('admin_auth', 'true');
    initAdmin();
  } else {
    document.getElementById('loginError').style.display = 'block';
  }
});

// Check session
if (sessionStorage.getItem('admin_auth') === 'true') {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminDashboard').style.display = 'block';
  initAdmin();
}

window.logout = function () {
  sessionStorage.removeItem('admin_auth');
  window.location.reload();
};

// ══════════════════════════════════════════════════════
//  INIT — load everything + start realtime
// ══════════════════════════════════════════════════════

function initAdmin() {
  loadDashboard();
  startRealtime();
}

// ── Realtime Subscriptions ───────────────────────────
function startRealtime() {
  // Listen for new enquiries
  subscribeToEnquiries((newEnquiry) => {
    showToast(`🔔 New enquiry from ${newEnquiry.name}!`, 'info');

    // Refresh the active tab
    const activeTab = document.querySelector('.admin-tab.active')?.dataset?.tab;
    if (activeTab === 'dashboard') loadDashboard();
    if (activeTab === 'enquiries') loadEnquiries();

    // Update notification badge
    const badge = document.getElementById('notifCount');
    const current = parseInt(badge.textContent || '0');
    badge.textContent = current + 1;
    badge.style.display = 'flex';
  });

  // Listen for new orders
  subscribeToOrders((newOrder) => {
    showToast(`🔔 New order from ${newOrder.name}!`, 'info');

    const activeTab = document.querySelector('.admin-tab.active')?.dataset?.tab;
    if (activeTab === 'dashboard') loadDashboard();
    if (activeTab === 'orders') loadAllOrders();
  });
}

// ══════════════════════════════════════════════════════
//  TAB SWITCHING
// ══════════════════════════════════════════════════════

window.switchTab = function (tab) {
  document.querySelectorAll('.admin-content').forEach(c => c.style.display = 'none');
  document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + tab).style.display = 'block';
  document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

  if (tab === 'dashboard') loadDashboard();
  if (tab === 'products') loadAdminProducts();
  if (tab === 'orders') loadAllOrders();
  if (tab === 'enquiries') loadEnquiries();
};

// ══════════════════════════════════════════════════════
//  DASHBOARD
// ══════════════════════════════════════════════════════

async function loadDashboard() {
  try {
    const { totalOrders, totalEnquiries, revenue, pending, orders, enquiries } = await getStats();
    document.getElementById('statOrders').textContent = totalOrders;
    document.getElementById('statRevenue').textContent = formatPrice(revenue);
    document.getElementById('statPending').textContent = pending;
    document.getElementById('statEnquiries').textContent = totalEnquiries;

    // Recent orders
    const tbody = document.querySelector('#recentOrders tbody');
    const recent = orders.slice(0, 5);
    tbody.innerHTML = recent.length === 0
      ? '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:2rem;">No orders yet</td></tr>'
      : recent.map(o => `
        <tr>
          <td style="font-family:monospace;font-size:0.8rem;">${(o.id || '').substring(0, 8)}...</td>
          <td>${o.name}</td>
          <td>${o.product}</td>
          <td>${formatPrice(o.total_price)}</td>
          <td><span class="badge ${getStatusBadge(o.order_status)}">${formatStatus(o.order_status)}</span></td>
          <td style="font-size:0.8rem;color:var(--text-muted);">${new Date(o.created_at).toLocaleDateString('en-IN')}</td>
        </tr>
      `).join('');

    // Recent enquiries in dashboard
    const enqBody = document.querySelector('#recentEnquiries tbody');
    const recentEnq = enquiries.slice(0, 5);
    enqBody.innerHTML = recentEnq.length === 0
      ? '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:2rem;">No enquiries yet</td></tr>'
      : recentEnq.map(e => `
        <tr>
          <td><strong>${e.name}</strong></td>
          <td>${e.phone}</td>
          <td>${e.product || '—'}</td>
          <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${e.message || '—'}</td>
          <td style="font-size:0.8rem;color:var(--text-muted);">${new Date(e.created_at).toLocaleString('en-IN')}</td>
        </tr>
      `).join('');

    checkNewOrders(orders);
  } catch (e) {
    console.error('Dashboard load error:', e);
    document.getElementById('statOrders').textContent = '–';
    document.getElementById('statRevenue').textContent = '–';
    document.getElementById('statPending').textContent = '–';
    document.getElementById('statEnquiries').textContent = '–';
  }
}

// ══════════════════════════════════════════════════════
//  ENQUIRIES MANAGEMENT (NEW!)
// ══════════════════════════════════════════════════════

async function loadEnquiries() {
  const tbody = document.querySelector('#allEnquiriesTable tbody');
  try {
    const enquiries = await getEnquiries();
    if (enquiries.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:2rem;">No enquiries yet</td></tr>';
      return;
    }

    tbody.innerHTML = enquiries.map(e => `
      <tr>
        <td style="font-family:monospace;font-size:0.8rem;">${e.id}</td>
        <td><strong>${e.name}</strong></td>
        <td>
          <a href="tel:${e.phone}" style="color:var(--accent-secondary);">${e.phone}</a>
        </td>
        <td>${e.product || '—'}</td>
        <td style="max-width:250px;">${e.message || '—'}</td>
        <td style="font-size:0.8rem;color:var(--text-muted);">${new Date(e.created_at).toLocaleString('en-IN')}</td>
        <td>
          <div style="display:flex;gap:0.25rem;">
            <a href="https://wa.me/${e.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hi ' + e.name + ', regarding your enquiry about ' + (e.product || 'our service') + '...')}"
               target="_blank" class="btn btn-success btn-sm" style="font-size:0.7rem;padding:0.3rem 0.5rem;">💬 WhatsApp</a>
            <button class="btn btn-danger btn-sm" style="font-size:0.7rem;padding:0.3rem 0.5rem;"
              onclick="removeEnquiry(${e.id}, '${e.name.replace(/'/g, "\\'")}')">🗑️</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    console.error('Enquiries load error:', err);
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--danger);padding:2rem;">Error loading enquiries. Check console.</td></tr>';
  }
}

window.removeEnquiry = async function (id, name) {
  if (!confirm(`Delete enquiry from "${name}"?`)) return;
  try {
    await deleteEnquiry(id);
    showToast('Enquiry deleted', 'success');
    loadEnquiries();
  } catch (e) {
    showToast('Error deleting enquiry', 'error');
  }
};

// ══════════════════════════════════════════════════════
//  PRODUCTS MANAGEMENT
// ══════════════════════════════════════════════════════

let adminProducts = [];

async function loadAdminProducts() {
  const grid = document.getElementById('adminProductsGrid');
  try {
    adminProducts = await getProducts();
  } catch (e) {
    adminProducts = [];
  }

  if (adminProducts.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:3rem;"><p style="font-size:3rem;">📦</p><h3>No products yet</h3><p style="color:var(--text-muted);">Click "Add Product" to get started</p></div>';
    return;
  }

  grid.innerHTML = adminProducts.map(p => `
    <div class="glass-card admin-product-card">
      <div class="card-image">
        <img src="${p.image_url || 'https://via.placeholder.com/400x250?text=No+Image'}" alt="${p.name}" />
      </div>
      <div class="card-body">
        <span style="font-size:0.75rem;color:var(--accent-secondary);text-transform:uppercase;">${getCategoryLabel(p.category)}</span>
        <h4 style="margin:0.25rem 0 0.5rem;font-size:1rem;">${p.name}</h4>
        <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:0.5rem;">${(p.description || '').substring(0, 60)}${(p.description || '').length > 60 ? '...' : ''}</p>
        <strong style="color:var(--success);font-size:1.1rem;">${formatPrice(p.price)}</strong>
        <div class="card-actions">
          <button class="btn btn-secondary btn-sm" onclick="editProduct('${p.id}')">✏️ Edit</button>
          <button class="btn btn-danger btn-sm" onclick="removeProduct('${p.id}', '${p.name.replace(/'/g, "\\'")}')">🗑️ Delete</button>
        </div>
      </div>
    </div>
  `).join('');
}

window.openProductModal = function (product = null) {
  document.getElementById('productModal').classList.add('active');
  const form = document.getElementById('productForm');
  form.reset();

  if (product) {
    document.getElementById('modalTitle').textContent = 'Edit Product';
    document.getElementById('prodSubmitBtn').textContent = 'Update Product';
    document.getElementById('editProductId').value = product.id;
    document.getElementById('prodName').value = product.name;
    document.getElementById('prodCategory').value = product.category;
    document.getElementById('prodPrice').value = product.price;
    document.getElementById('prodImage').value = product.image_url || '';
    document.getElementById('prodDesc').value = product.description || '';
  } else {
    document.getElementById('modalTitle').textContent = 'Add Product';
    document.getElementById('prodSubmitBtn').textContent = 'Add Product';
    document.getElementById('editProductId').value = '';
  }
};

window.closeProductModal = function () {
  document.getElementById('productModal').classList.remove('active');
};

window.editProduct = function (id) {
  const product = adminProducts.find(p => p.id === id);
  if (product) openProductModal(product);
};

window.removeProduct = async function (id, name) {
  if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
  try {
    await deleteProduct(id);
    showToast('Product deleted', 'success');
  } catch (e) {
    showToast('Error deleting product', 'error');
  }
  loadAdminProducts();
};

document.getElementById('productForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const editId = document.getElementById('editProductId').value;
  const product = {
    name: document.getElementById('prodName').value.trim(),
    category: document.getElementById('prodCategory').value,
    price: Number(document.getElementById('prodPrice').value),
    image_url: document.getElementById('prodImage').value.trim() || null,
    description: document.getElementById('prodDesc').value.trim(),
  };

  try {
    if (editId) {
      await updateProduct(editId, product);
      showToast('Product updated!', 'success');
    } else {
      await addProduct(product);
      showToast('Product added!', 'success');
    }
  } catch (e) {
    showToast('Error saving product', 'error');
  }

  closeProductModal();
  loadAdminProducts();
});

// ══════════════════════════════════════════════════════
//  ORDERS MANAGEMENT
// ══════════════════════════════════════════════════════

async function loadAllOrders() {
  const tbody = document.querySelector('#allOrdersTable tbody');
  try {
    const orders = await getOrders();
    if (orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;color:var(--text-muted);padding:2rem;">No orders yet</td></tr>';
      return;
    }

    tbody.innerHTML = orders.map(o => `
      <tr>
        <td style="font-family:monospace;font-size:0.75rem;">${(o.id || '').substring(0, 8)}</td>
        <td>${o.name}</td>
        <td style="font-size:0.85rem;">${o.phone}</td>
        <td>${o.product}</td>
        <td>${o.quantity}</td>
        <td>${formatPrice(o.total_price)}</td>
        <td style="color:var(--success);">${formatPrice(o.paid_amount)}</td>
        <td style="color:var(--warning);">${formatPrice(o.remaining_amount)}</td>
        <td style="font-size:0.8rem;">${o.payment_type === 'advance' ? '80%' : '100%'}</td>
        <td>
          <select class="status-select" onchange="updateStatus('${o.id}', this.value)">
            <option value="pending" ${o.order_status === 'pending' ? 'selected' : ''}>⏳ Pending</option>
            <option value="design_started" ${o.order_status === 'design_started' ? 'selected' : ''}>🎨 Design Started</option>
            <option value="in_progress" ${o.order_status === 'in_progress' ? 'selected' : ''}>🔄 In Progress</option>
            <option value="completed" ${o.order_status === 'completed' ? 'selected' : ''}>✅ Completed</option>
            <option value="delivered" ${o.order_status === 'delivered' ? 'selected' : ''}>📦 Delivered</option>
            <option value="cancelled" ${o.order_status === 'cancelled' ? 'selected' : ''}>❌ Cancelled</option>
          </select>
        </td>
        <td>
          ${o.order_status !== 'cancelled' && o.order_status !== 'delivered'
        ? `<button class="btn btn-danger btn-sm" onclick="cancelOrder('${o.id}')" style="font-size:0.75rem;padding:0.3rem 0.6rem;">Cancel</button>`
        : '–'}
        </td>
      </tr>
    `).join('');
  } catch (e) {
    tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;color:var(--text-muted);padding:2rem;">Error loading orders</td></tr>';
  }
}

window.updateStatus = async function (id, status) {
  try {
    await updateOrder(id, { order_status: status });
    showToast(`Status updated to ${formatStatus(status)}`, 'success');
  } catch (e) {
    showToast('Error updating status', 'error');
  }
};

window.cancelOrder = async function (id) {
  if (!confirm('Cancel this order?')) return;
  try {
    await updateOrder(id, { order_status: 'cancelled', cancel_status: true });
    showToast('Order cancelled', 'success');
    loadAllOrders();
  } catch (e) {
    showToast('Error cancelling order', 'error');
  }
};

// ══════════════════════════════════════════════════════
//  NOTIFICATIONS
// ══════════════════════════════════════════════════════

let lastOrderCount = 0;

function checkNewOrders(orders) {
  const count = orders.filter(o => o.order_status === 'pending').length;
  const badge = document.getElementById('notifCount');

  if (count > 0) {
    badge.style.display = 'flex';
    badge.textContent = count;
  } else {
    badge.style.display = 'none';
  }

  const pendingOrders = orders.filter(o => o.order_status === 'pending');
  if (pendingOrders.length > 0) {
    document.getElementById('notifList').innerHTML = pendingOrders.map(o => `
      <div class="glass-card" style="padding:1rem;margin-bottom:0.5rem;">
        <p style="font-weight:600;">🆕 New Order from ${o.name}</p>
        <p style="font-size:0.85rem;color:var(--text-muted);">${o.product} – ${formatPrice(o.total_price)}</p>
        <p style="font-size:0.75rem;color:var(--text-muted);">${new Date(o.created_at).toLocaleString('en-IN')}</p>
      </div>
    `).join('');
  }

  if (count > lastOrderCount && lastOrderCount > 0) {
    showToast(`🔔 ${count - lastOrderCount} new order(s)!`, 'info');
  }
  lastOrderCount = count;
}

document.getElementById('notifBell').addEventListener('click', () => {
  document.getElementById('notifPanel').classList.add('active');
});

window.closeNotifPanel = function (e) {
  if (e.target === e.currentTarget) {
    document.getElementById('notifPanel').classList.remove('active');
  }
};

// ══════════════════════════════════════════════════════
//  HELPERS
// ══════════════════════════════════════════════════════

function getStatusBadge(status) {
  const map = {
    pending: 'badge-pending',
    design_started: 'badge-progress',
    in_progress: 'badge-progress',
    completed: 'badge-completed',
    delivered: 'badge-delivered',
    cancelled: 'badge-cancelled',
  };
  return map[status] || 'badge-pending';
}

function formatStatus(status) {
  const map = {
    pending: 'Pending',
    design_started: 'Design Started',
    in_progress: 'In Progress',
    completed: 'Completed',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
  };
  return map[status] || status;
}

// Auto-refresh every 30 seconds
setInterval(() => {
  if (document.getElementById('adminDashboard').style.display !== 'none') {
    const activeTab = document.querySelector('.admin-tab.active')?.dataset?.tab;
    if (activeTab === 'dashboard') loadDashboard();
    if (activeTab === 'enquiries') loadEnquiries();
  }
}, 30000);
