import { initNav, initFooter, formatPrice } from './nav.js';
import { getProducts } from './supabase.js';

initNav();
initFooter();

const FRAME_DATA = [
  { name: 'Classic Frame 8x10', size: '8x10', type: 'classic', price: 350, image_url: 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=400', description: 'Elegant classic wooden frame. Perfect for family photos and portraits.' },
  { name: 'Premium Frame 12x18', size: '12x18', type: 'premium', price: 750, image_url: 'https://images.unsplash.com/photo-1579541814924-49fef17c5be5?w=400', description: 'Premium quality frame with museum-grade finish. Ideal for large prints.' },
  { name: 'Classic Frame 12x18', size: '12x18', type: 'classic', price: 550, image_url: 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=400', description: 'Classic wooden frame in a larger 12x18 size. Great for living room décor.' },
  { name: 'Premium Frame 16x24', size: '16x24', type: 'premium', price: 1100, image_url: 'https://images.unsplash.com/photo-1579541814924-49fef17c5be5?w=400', description: 'Extra-large premium frame. Statement piece for your home or office.' },
  { name: 'Collage Frame 5-in-1', size: 'collage', type: 'collage', price: 1200, image_url: 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=400', description: 'Multi-photo collage frame. Display 5 photos in one stunning frame.' },
  { name: 'Classic Frame 16x24', size: '16x24', type: 'classic', price: 800, image_url: 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=400', description: 'Large classic frame. Perfect for wedding photos and special moments.' },
  { name: 'Collage Frame 8-in-1', size: 'collage', type: 'collage', price: 1500, image_url: 'https://images.unsplash.com/photo-1579541814924-49fef17c5be5?w=400', description: 'Holds up to 8 photos. Showcase your best memories in one display.' },
  { name: 'Premium Frame 8x10', size: '8x10', type: 'premium', price: 500, image_url: 'https://images.unsplash.com/photo-1579541814924-49fef17c5be5?w=400', description: 'Compact premium frame with velvet backing and anti-glare glass.' },
];

let frames = [...FRAME_DATA];

function renderFrames(items) {
  const grid = document.getElementById('framesGrid');
  if (items.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;"><p style="font-size:3rem;">🔍</p><h3>No frames match your filters</h3></div>`;
    return;
  }
  grid.innerHTML = items.map((f, i) => `
    <div class="glass-card product-card animate-fadeInUp delay-${(i % 3) + 1}">
      <div class="card-image">
        <img src="${f.image_url}" alt="${f.name}" loading="lazy" />
        <span class="card-badge">${f.size}</span>
      </div>
      <div class="card-body">
        <span class="card-category">${f.type.toUpperCase()} FRAME</span>
        <h4 class="card-title">${f.name}</h4>
        <p class="card-desc">${f.description}</p>
        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.75rem;">
          <span style="font-size:0.8rem;color:var(--text-muted);">📦 Delivery: 3–7 days</span>
        </div>
        <div class="card-footer">
          <span class="card-price">${formatPrice(f.price)}</span>
          <a href="/booking.html?product=${encodeURIComponent(f.name)}&price=${f.price}" class="btn btn-primary btn-sm">Book Now</a>
        </div>
      </div>
    </div>
  `).join('');
}

function applyFilters() {
  const size = document.getElementById('filterSize').value;
  const priceRange = document.getElementById('filterPrice').value;
  const type = document.getElementById('filterType').value;

  let filtered = [...frames];
  if (size !== 'all') filtered = filtered.filter(f => f.size === size);
  if (type !== 'all') filtered = filtered.filter(f => f.type === type);
  if (priceRange !== 'all') {
    if (priceRange === '0-500') filtered = filtered.filter(f => f.price < 500);
    else if (priceRange === '500-1000') filtered = filtered.filter(f => f.price >= 500 && f.price <= 1000);
    else if (priceRange === '1000+') filtered = filtered.filter(f => f.price > 1000);
  }
  renderFrames(filtered);
}

document.getElementById('filterSize').addEventListener('change', applyFilters);
document.getElementById('filterPrice').addEventListener('change', applyFilters);
document.getElementById('filterType').addEventListener('change', applyFilters);

// Load frames from Supabase if available, fall back to local data
async function init() {
  try {
    const products = await getProducts('photo_frame');
    if (products.length > 0) {
      frames = products.map(p => ({
        name: p.name,
        size: p.name.includes('8x10') ? '8x10' : p.name.includes('12x18') ? '12x18' : p.name.includes('16x24') ? '16x24' : p.name.toLowerCase().includes('collage') ? 'collage' : '8x10',
        type: p.name.toLowerCase().includes('premium') ? 'premium' : p.name.toLowerCase().includes('collage') ? 'collage' : 'classic',
        price: p.price,
        image_url: p.image_url,
        description: p.description,
      }));
    }
  } catch(e) { /* use fallback */ }
  renderFrames(frames);
}

init();
