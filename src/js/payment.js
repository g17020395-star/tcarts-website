import { initNav, initFooter, showToast, formatPrice } from './nav.js';
import { updateOrder } from './supabase.js';

initNav();
initFooter();

const UPI_ID = 'g17020395-1@okicici';
const UPI_NAME = 'Gopi';

const params = new URLSearchParams(window.location.search);
const orderId = params.get('orderId') || 'N/A';
const amount = Number(params.get('amount') || 0);
const total = Number(params.get('total') || 0);
const name = params.get('name') || '';
const product = params.get('product') || '';
const paymentType = params.get('paymentType') || 'full';

// Display order info
document.getElementById('orderId').textContent = orderId.substring(0, 12) + '...';
document.getElementById('productName').textContent = product;
document.getElementById('totalAmount').textContent = formatPrice(total);
document.getElementById('payType').textContent = paymentType === 'advance' ? 'Advance (80%)' : 'Full (100%)';
document.getElementById('amountToPay').textContent = formatPrice(amount);

// Generate UPI deep link
const upiUrl = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${amount}&cu=INR&tn=Order-${orderId.substring(0, 8)}`;
document.getElementById('upiLink').href = upiUrl;

// Confirm payment
window.confirmPayment = async function () {
  const btn = document.getElementById('confirmBtn');
  btn.disabled = true;
  btn.textContent = '⏳ Confirming...';

  try {
    await updateOrder(orderId, {
      paid_amount: amount,
      remaining_amount: total - amount,
      payment_status: paymentType === 'full' ? 'paid' : 'partial',
    });
  } catch (e) {
    // Update local storage fallback
    const localOrder = localStorage.getItem('tc_order_' + orderId);
    if (localOrder) {
      const order = JSON.parse(localOrder);
      order.paid_amount = amount;
      order.remaining_amount = total - amount;
      order.payment_status = paymentType === 'full' ? 'paid' : 'partial';
      localStorage.setItem('tc_order_' + orderId, JSON.stringify(order));
    }
  }

  showToast('Payment confirmed! Redirecting to invoice...', 'success');
  setTimeout(() => {
    const invoiceParams = new URLSearchParams({
      orderId, name, product, total, paid: amount,
      remaining: total - amount, paymentType,
    });
    window.location.href = `/invoice.html?${invoiceParams.toString()}`;
  }, 1500);
};
