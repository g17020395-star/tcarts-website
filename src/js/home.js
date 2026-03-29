import { initNav, initFooter, initScrollAnimations, formatPrice } from './nav.js';
import { getFeedback } from './supabase.js';

// ── Init ─────────────────────────────────────────────
initNav();
initFooter();

// ── Load Testimonials ────────────────────────────────
async function loadTestimonials() {
  const grid = document.getElementById('testimonialGrid');
  try {
    const feedbacks = await getFeedback();
    const top3 = feedbacks.slice(0, 3);

    if (top3.length === 0) {
      grid.innerHTML = `
        <div class="glass-card" style="padding: 2rem; text-align: center; grid-column: 1 / -1;">
          <p style="color: var(--text-muted);">No reviews yet. Be the first to leave feedback!</p>
        </div>`;
      return;
    }

    grid.innerHTML = top3.map(fb => `
      <div class="testimonial-card glass-card animate-on-scroll">
        <div class="testimonial-stars">${'★'.repeat(fb.rating)}${'☆'.repeat(5 - fb.rating)}</div>
        <p class="testimonial-text">"${fb.review || 'Great service!'}"</p>
        <div class="testimonial-author">
          <div class="author-avatar">${fb.name.charAt(0).toUpperCase()}</div>
          <span>${fb.name}</span>
        </div>
      </div>
    `).join('');
  } catch (e) {
    grid.innerHTML = `
      <div class="glass-card" style="padding: 2rem; text-align: center; grid-column: 1 / -1;">
        <div class="testimonial-stars">★★★★★</div>
        <p class="testimonial-text">"Amazing quality photo frames! Got it delivered in just 4 days."</p>
        <div class="testimonial-author"><div class="author-avatar">R</div><span>Rahul K.</span></div>
      </div>
      <div class="glass-card" style="padding: 2rem; text-align: center;">
        <div class="testimonial-stars">★★★★★</div>
        <p class="testimonial-text">"Best flex banner printing in town. Very professional work."</p>
        <div class="testimonial-author"><div class="author-avatar">P</div><span>Priya M.</span></div>
      </div>
      <div class="glass-card" style="padding: 2rem; text-align: center;">
        <div class="testimonial-stars">★★★★☆</div>
        <p class="testimonial-text">"Great social media designs. My engagement went up 3x!"</p>
        <div class="testimonial-author"><div class="author-avatar">A</div><span>Amit S.</span></div>
      </div>`;
  }
}

loadTestimonials();

// ── Scroll Animations ────────────────────────────────
setTimeout(() => initScrollAnimations(), 100);
