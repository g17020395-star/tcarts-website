import { initNav, initFooter, showToast } from './nav.js';
import { updateOrder, getOrder } from './supabase.js';

initNav();
initFooter();

document.getElementById('cancelBtn').addEventListener('click', async () => {
  const orderId = document.getElementById('cancelOrderId').value.trim();
  const phone = document.getElementById('cancelPhone').value.trim();
  const reason = document.getElementById('cancelReason').value.trim();

  if (!orderId || !phone) {
    showToast('Please enter Order ID and Phone number', 'error');
    return;
  }

  const btn = document.getElementById('cancelBtn');
  btn.disabled = true;
  btn.textContent = '⏳ Processing...';

  try {
    const order = await getOrder(orderId);
    if (!order) throw new Error('Order not found');
    if (order.order_status === 'delivered' || order.order_status === 'cancelled') {
      showToast('This order cannot be cancelled', 'error');
      btn.disabled = false;
      btn.textContent = 'Request Cancellation ✕';
      return;
    }

    // Calculate refund
    const designStarted = ['design_started', 'in_progress', 'completed'].includes(order.order_status);
    const deduction = designStarted ? order.paid_amount * 0.3 : 0;
    const refund = order.paid_amount - deduction;

    await updateOrder(orderId, {
      order_status: 'cancelled',
      cancel_status: true,
      refund_amount: refund,
    });

    showToast(`Order cancelled! Refund of ₹${refund.toLocaleString()} will be processed in 3–5 days.`, 'success');
    btn.textContent = '✅ Cancelled';
  } catch(e) {
    // Try localStorage fallback
    const localOrder = localStorage.getItem('tc_order_' + orderId);
    if (localOrder) {
      const order = JSON.parse(localOrder);
      order.order_status = 'cancelled';
      order.cancel_status = true;
      localStorage.setItem('tc_order_' + orderId, JSON.stringify(order));
      showToast('Cancellation request submitted', 'success');
      btn.textContent = '✅ Cancelled';
    } else {
      showToast('Order not found. Please check the Order ID.', 'error');
      btn.disabled = false;
      btn.textContent = 'Request Cancellation ✕';
    }
  }
});
