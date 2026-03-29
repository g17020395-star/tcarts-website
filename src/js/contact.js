import { initNav, initFooter, showToast } from './nav.js';
import { submitEnquiry } from './supabase.js';

initNav();
initFooter();

document.getElementById('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('contactName').value.trim();
  const msg = document.getElementById('contactMsg').value.trim();

  if (!name || !msg) {
    showToast('Please fill all fields', 'error');
    return;
  }

  // Save to Supabase enquiries table
  const { data, error } = await submitEnquiry({
    name: name,
    phone: '',
    product: 'Contact Form',
    message: msg,
  });

  if (error) {
    console.error('Enquiry submit error:', error);
    showToast('Error submitting. Opening WhatsApp instead...', 'error');
  } else {
    showToast('Message sent successfully! ✅', 'success');
  }

  // Also open WhatsApp
  const waText = `Hi TC Arts! I'm ${name}. ${msg}`;
  window.open(`https://wa.me/91XXXXXXXXXX?text=${encodeURIComponent(waText)}`, '_blank');
  document.getElementById('contactForm').reset();
});
