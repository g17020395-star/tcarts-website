import { initNav, initFooter, initScrollAnimations, formatPrice, getCategoryLabel } from './nav.js';
import { getProducts } from './supabase.js';

initNav();
initFooter();

let allProducts = [];

// ── Render Products ──────────────────────────────────
function renderProducts(products) {
  const grid = document.getElementById('productsGrid');
  const empty = document.getElementById('emptyState');

  if (products.length === 0) {
    grid.style.display = 'none';
    empty.style.display = 'block';
    return;
  }

  grid.style.display = '';
  empty.style.display = 'none';

  grid.innerHTML = products.map((p, i) => `
    <div class="product-card glass-card animate-fadeInUp delay-${(i % 4) + 1}">
      <div class="card-image">
        <img src="${p.image_url || 'https://via.placeholder.com/400x300?text=TC+Arts'}" alt="${p.name}" loading="lazy" />
        <span class="card-badge">${getCategoryLabel(p.category)}</span>
      </div>
      <div class="card-body">
        <span class="card-category">${getCategoryLabel(p.category)}</span>
        <h4 class="card-title">${p.name}</h4>
        <p class="card-desc">${p.description || ''}</p>
        <div class="card-footer">
          <span class="card-price">${formatPrice(p.price)}</span>
          <a href="/booking.html?product=${encodeURIComponent(p.name)}&price=${p.price}" class="btn btn-primary btn-sm">Book Now</a>
        </div>
      </div>
    </div>
  `).join('');
}

// ── Category Filters ─────────────────────────────────
function initFilters() {
  const chips = document.querySelectorAll('.filter-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const cat = chip.dataset.cat;
      const filtered = cat === 'all' ? allProducts : allProducts.filter(p => p.category === cat);
      renderProducts(filtered);
    });
  });
}

// ── Init ─────────────────────────────────────────────
async function init() {
  try {
    allProducts = await getProducts();
  } catch(e) {
    // Fallback sample data
    allProducts = [
      { name: 'Flex Banner 3x4', category: 'flex_banner', price: 450, image_url: 'https://images.unsplash.com/photo-1588420343618-6141b3784bce?w=400', description: 'High quality flex banner printing' },
      { name: 'Classic Photo Frame', category: 'photo_frame', price: 350, image_url: 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=400', description: 'Elegant classic photo frame' },
      { name: 'LED Board Small', category: 'led_board', price: 2500, image_url: 'https://images.unsplash.com/photo-1563305145-6c0b82df6587?w=400', description: 'Compact LED display board' },
      { name: 'Social Media Post', category: 'social_media', price: 199, image_url: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400', description: 'Professional social media design' },
      { name: 'Instagram Reel Edit', category: 'video_editing', price: 499, image_url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400', description: 'Trending reel editing' },
      { name: 'Premium Frame 12x18', category: 'photo_frame', price: 750, image_url: 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=400', description: 'Premium wooden photo frame' },
    ];
  }

  // Check URL for category filter
  const urlParams = new URLSearchParams(window.location.search);
  const catParam = urlParams.get('cat');
  if (catParam) {
    const chip = document.querySelector(`[data-cat="${catParam}"]`);
    if (chip) {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      renderProducts(allProducts.filter(p => p.category === catParam));
    } else {
      renderProducts(allProducts);
    }
  } else {
    renderProducts(allProducts);
  }
  initFilters();
}

init();
