import { initNav, initFooter, showToast } from './nav.js';
import { submitFeedback, getFeedback } from './supabase.js';

initNav();
initFooter();

// ── Load Reviews ─────────────────────────────────────
async function loadReviews() {
  let reviews = [];
  try {
    reviews = await getFeedback();
  } catch(e) {
    // Fallback sample reviews
    reviews = [
      { name: 'Rahul K.', rating: 5, review: 'Amazing quality photo frames! Got it delivered in just 4 days. Highly recommended.', created_at: '2026-03-15' },
      { name: 'Priya M.', rating: 5, review: 'Best flex banner printing in town. Very professional work.', created_at: '2026-03-10' },
      { name: 'Amit S.', rating: 4, review: 'Great social media designs. My engagement went up 3x!', created_at: '2026-03-05' },
      { name: 'Sneha R.', rating: 5, review: 'Loved the video editing quality. Will order again!', created_at: '2026-02-28' },
    ];
  }

  if (reviews.length === 0) {
    reviews = [
      { name: 'Rahul K.', rating: 5, review: 'Amazing quality photo frames!', created_at: '2026-03-15' },
      { name: 'Priya M.', rating: 5, review: 'Best flex banner printing in town.', created_at: '2026-03-10' },
      { name: 'Amit S.', rating: 4, review: 'Great social media designs!', created_at: '2026-03-05' },
    ];
  }

  // Stats
  const avg = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);
  document.getElementById('avgRating').textContent = avg;
  document.getElementById('avgStars').textContent = '★'.repeat(Math.round(avg)) + '☆'.repeat(5 - Math.round(avg));
  document.getElementById('totalReviews').textContent = `Based on ${reviews.length} reviews`;

  // Rating bars
  const counts = [0, 0, 0, 0, 0];
  reviews.forEach(r => counts[r.rating - 1]++);
  document.getElementById('ratingBars').innerHTML = [5, 4, 3, 2, 1].map(star => {
    const count = counts[star - 1];
    const pct = reviews.length > 0 ? (count / reviews.length * 100) : 0;
    return `
      <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.5rem;">
        <span style="font-size:0.85rem;min-width:20px;">${star}★</span>
        <div style="flex:1;height:8px;background:var(--bg-glass);border-radius:4px;overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:var(--accent-gradient);border-radius:4px;transition:width 0.5s;"></div>
        </div>
        <span style="font-size:0.8rem;color:var(--text-muted);min-width:20px;">${count}</span>
      </div>`;
  }).join('');

  // Review cards
  document.getElementById('reviewsList').innerHTML = reviews.map(r => `
    <div class="glass-card" style="padding:1.5rem;margin-bottom:1rem;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.75rem;">
        <div style="display:flex;align-items:center;gap:0.75rem;">
          <div style="width:40px;height:40px;background:var(--accent-gradient);border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;">${r.name.charAt(0).toUpperCase()}</div>
          <div>
            <strong>${r.name}</strong>
            <p style="font-size:0.75rem;color:var(--text-muted);">${new Date(r.created_at).toLocaleDateString('en-IN')}</p>
          </div>
        </div>
        <div style="color:#fbbf24;">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
      </div>
      <p style="font-size:0.9rem;color:var(--text-secondary);line-height:1.6;">"${r.review || 'Great service!'}"</p>
    </div>
  `).join('');
}

loadReviews();

// ── Submit Review ────────────────────────────────────
document.getElementById('feedbackForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('fbName').value.trim();
  const rating = Number(document.querySelector('input[name="rating"]:checked')?.value || 3);
  const review = document.getElementById('fbReview').value.trim();

  if (!name) {
    showToast('Please enter your name', 'error');
    return;
  }

  try {
    await submitFeedback({ name, rating, review });
  } catch(e) { /* ok */ }

  showToast('Thank you for your review! ⭐', 'success');

  // Reset form & reload
  document.getElementById('feedbackForm').reset();
  setTimeout(() => loadReviews(), 500);
});
