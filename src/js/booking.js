import { initNav, initFooter, showToast, formatPrice } from './nav.js';
import { createOrder, submitEnquiry } from './supabase.js';

initNav();
initFooter();

let selectedFile = null;

// ── URL Params (pre-fill from product pages) ─────────
const urlParams = new URLSearchParams(window.location.search);
const preProduct = urlParams.get('product');
const prePrice = urlParams.get('price');

if (preProduct) {
  const sel = document.getElementById('productSelect');
  for (let opt of sel.options) {
    if (opt.value === preProduct || opt.value === decodeURIComponent(preProduct)) {
      opt.selected = true;
      break;
    }
  }
}

// ── Price Calculation ────────────────────────────────
function updatePrice() {
  const sel = document.getElementById('productSelect');
  const opt = sel.options[sel.selectedIndex];
  const unitPrice = Number(opt?.dataset?.price || prePrice || 0);
  const qty = Math.max(1, Number(document.getElementById('quantity').value));
  const total = unitPrice * qty;

  const paymentType = document.querySelector('input[name="paymentType"]:checked').value;
  const payNow = paymentType === 'advance' ? Math.round(total * 0.8) : total;
  const remaining = total - payNow;

  document.getElementById('unitPrice').textContent = formatPrice(unitPrice);
  document.getElementById('qtyDisplay').textContent = qty;
  document.getElementById('totalPrice').textContent = formatPrice(total);
  document.getElementById('payNow').textContent = formatPrice(payNow);
  document.getElementById('remaining').textContent = formatPrice(remaining);
}

document.getElementById('productSelect').addEventListener('change', updatePrice);
document.getElementById('quantity').addEventListener('input', updatePrice);
document.querySelectorAll('input[name="paymentType"]').forEach(r => r.addEventListener('change', updatePrice));
updatePrice();

// ── File Upload ──────────────────────────────────────
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');

uploadArea.addEventListener('click', () => fileInput.click());
uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.style.borderColor = 'var(--accent-primary)'; });
uploadArea.addEventListener('dragleave', () => { uploadArea.style.borderColor = 'var(--border-color)'; });
uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.style.borderColor = 'var(--border-color)';
  if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
});

fileInput.addEventListener('change', () => {
  if (fileInput.files.length) handleFile(fileInput.files[0]);
});

function handleFile(file) {
  if (file.size > 10 * 1024 * 1024) {
    showToast('File size must be under 10MB', 'error');
    return;
  }
  selectedFile = file;
  document.getElementById('filePreview').style.display = 'flex';
  document.getElementById('fileName').textContent = `📎 ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
  uploadArea.innerHTML = `<div class="upload-icon">✅</div><p>File selected: ${file.name}</p>`;
}

window.removeFile = function() {
  selectedFile = null;
  document.getElementById('filePreview').style.display = 'none';
  fileInput.value = '';
  uploadArea.innerHTML = `<div class="upload-icon">📁</div><p>Click to upload or drag & drop</p><p style="font-size:0.8rem;color:var(--text-muted);">Supports: JPG, PNG, PDF (Max 10MB)</p>`;
};

// ── Form Submit ──────────────────────────────────────
document.getElementById('bookingForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const sel = document.getElementById('productSelect');
  const opt = sel.options[sel.selectedIndex];
  const unitPrice = Number(opt?.dataset?.price || prePrice || 0);
  const qty = Math.max(1, Number(document.getElementById('quantity').value));
  const total = unitPrice * qty;
  const paymentType = document.querySelector('input[name="paymentType"]:checked').value;
  const payNow = paymentType === 'advance' ? Math.round(total * 0.8) : total;
  const remaining = total - payNow;

  const name = document.getElementById('custName').value.trim();
  const phone = document.getElementById('custPhone').value.trim();
  const address = document.getElementById('custAddress').value.trim();
  const product = sel.value;
  const notes = document.getElementById('notes').value.trim();

  if (!name || !phone || !product) {
    showToast('Please fill all required fields', 'error');
    return;
  }

  // 1) Always save to enquiries table (simple, guaranteed to work)
  await submitEnquiry({
    name,
    phone,
    product,
    message: `Qty: ${qty} | ${paymentType} payment | ${address ? 'Addr: ' + address : ''} ${notes ? '| Notes: ' + notes : ''}`.trim(),
  });

  // 2) Also save full order to orders table
  const order = {
    name, phone, address, product,
    quantity: qty,
    total_price: total,
    paid_amount: 0,
    remaining_amount: total,
    payment_type: paymentType,
    payment_status: 'pending',
    order_status: 'pending',
    notes,
  };

  // Try Supabase
  try {
    const { data, error } = await createOrder(order);
    if (error) throw error;
    const orderId = data?.[0]?.id || 'ORD-' + Date.now();
    // Redirect to payment page
    const params = new URLSearchParams({
      orderId, amount: payNow, total, name, product, paymentType
    });
    window.location.href = `/payment.html?${params.toString()}`;
  } catch(e) {
    // Fallback: generate local order ID
    const orderId = 'ORD-' + Date.now();
    localStorage.setItem('tc_order_' + orderId, JSON.stringify({...order, id: orderId, created_at: new Date().toISOString()}));
    const params = new URLSearchParams({
      orderId, amount: payNow, total, name, product, paymentType
    });
    window.location.href = `/payment.html?${params.toString()}`;
  }
});
