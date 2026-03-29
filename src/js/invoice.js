import { initNav, initFooter, showToast, formatPrice } from './nav.js';
import { jsPDF } from 'jspdf';

initNav();
initFooter();

const params = new URLSearchParams(window.location.search);
const orderId = params.get('orderId') || 'N/A';
const name = params.get('name') || 'Customer';
const product = params.get('product') || 'N/A';
const total = Number(params.get('total') || 0);
const paid = Number(params.get('paid') || 0);
const remaining = Number(params.get('remaining') || 0);
const paymentType = params.get('paymentType') || 'full';

// Fill invoice data
document.getElementById('invOrderId').textContent = orderId;
document.getElementById('invName').textContent = name;
document.getElementById('invProduct').textContent = product;
document.getElementById('invPayType').textContent = paymentType === 'advance' ? 'Advance (80%)' : 'Full (100%)';
document.getElementById('invTotal').textContent = formatPrice(total);
document.getElementById('invPaid').textContent = formatPrice(paid);
document.getElementById('invRemaining').textContent = formatPrice(remaining);
document.getElementById('invoiceDate').textContent = new Date().toLocaleDateString('en-IN', {
  year: 'numeric', month: 'long', day: 'numeric'
});

// WhatsApp link
const waText = `Hi TC Arts! My order ID is ${orderId}. Product: ${product}. Paid: ${formatPrice(paid)}. Please confirm.`;
document.getElementById('whatsappBtn').href = `https://wa.me/8608178951?text=${encodeURIComponent(waText)}`;

// ── PDF Download ─────────────────────────────────────
document.getElementById('downloadBtn').addEventListener('click', () => {
  const doc = new jsPDF();

  // Header
  doc.setFillColor(124, 58, 237);
  doc.rect(0, 0, 210, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('TC Arts', 20, 25);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Design Studio & Print Shop', 20, 33);
  doc.text('INVOICE', 170, 25);

  // Reset color
  doc.setTextColor(30, 30, 30);

  // Invoice info
  let y = 55;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Invoice Date:', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.text(new Date().toLocaleDateString('en-IN'), 70, y);

  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.text('Order ID:', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.text(orderId.substring(0, 30), 70, y);

  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.text('Customer:', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.text(name, 70, y);

  // Divider
  y += 12;
  doc.setDrawColor(200, 200, 200);
  doc.line(20, y, 190, y);

  // Product details
  y += 10;
  doc.setFillColor(245, 245, 255);
  doc.rect(20, y - 5, 170, 10, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Product', 25, y + 1);
  doc.text('Payment Type', 100, y + 1);
  doc.text('Amount', 160, y + 1);

  y += 12;
  doc.setFont('helvetica', 'normal');
  doc.text(product, 25, y);
  doc.text(paymentType === 'advance' ? 'Advance 80%' : 'Full 100%', 100, y);
  doc.text(formatPrice(total), 160, y);

  // Price breakdown
  y += 20;
  doc.line(20, y, 190, y);
  y += 10;

  doc.setFont('helvetica', 'bold');
  doc.text('Total Price:', 120, y);
  doc.text(formatPrice(total), 170, y);

  y += 8;
  doc.setTextColor(16, 185, 129);
  doc.text('Paid Amount:', 120, y);
  doc.text(formatPrice(paid), 170, y);

  y += 8;
  doc.setTextColor(245, 158, 11);
  doc.text('Remaining:', 120, y);
  doc.text(formatPrice(remaining), 170, y);

  // Footer
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  y += 25;
  doc.text('Delivery: 3-7 working days', 20, y);
  y += 5;
  doc.text('Cancellation after design: 30% charge applied', 20, y);
  y += 10;
  doc.text('Thank you for choosing TC Arts!', 20, y);
  doc.text('Contact: +91 8608178951', 130, y);

  doc.save(`TC-Arts-Invoice-${orderId.substring(0, 8)}.pdf`);
  showToast('Invoice downloaded!', 'success');
});
