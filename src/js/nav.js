// ── Shared Navigation & Footer ──────────────────────
const PAGES = [
  { name: 'Home', href: '/' },
  { name: 'Products', href: '/products.html' },
  { name: 'Frames', href: '/frames.html' },
  { name: 'Services', href: '/services.html' },
  { name: 'Booking', href: '/booking.html' },
  { name: 'Feedback', href: '/feedback.html' },
  { name: 'Contact', href: '/contact.html' },
];

function getCurrentPage() {
  const path = window.location.pathname;
  if (path === '/' || path === '/index.html') return '/';
  return path;
}

export function initNav() {
  const currentPage = getCurrentPage();

  const nav = document.createElement('nav');
  nav.className = 'navbar';
  nav.innerHTML = `
    <div class="container">
      <a href="/" class="nav-brand">
        <div class="brand-icon">🎨</div>
        <span>TC <span class="gradient-text">Arts</span></span>
      </a>
      <div class="nav-links" id="navLinks">
        ${PAGES.map(p => `
          <a href="${p.href}" class="${currentPage === p.href ? 'active' : ''}">${p.name}</a>
        `).join('')}
        <a href="/admin.html" class="btn btn-primary btn-sm" style="margin-left: 0.5rem;">Admin</a>
      </div>
      <div class="nav-toggle" id="navToggle">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;

  document.body.prepend(nav);

  // Mobile menu toggle
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('active');
    links.classList.toggle('open');
  });

  // Close on link click (mobile)
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      toggle.classList.remove('active');
      links.classList.remove('open');
    });
  });

  // Navbar scroll effect
  window.addEventListener('scroll', () => {
    nav.style.background = window.scrollY > 50
      ? 'rgba(10, 10, 15, 0.95)'
      : 'rgba(10, 10, 15, 0.85)';
  });
}

export function initFooter() {
  const footer = document.createElement('footer');
  footer.className = 'footer';
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <h4>🎨 TC Arts</h4>
          <p>We Design Everything — From photo frames to social media posts, LED boards to video editing. Your one-stop design studio.</p>
        </div>
        <div class="footer-col">
          <h4>Quick Links</h4>
          ${PAGES.map(p => `<a href="${p.href}" style="display:block">${p.name}</a>`).join('')}
        </div>
        <div class="footer-col">
          <h4>Services</h4>
          <a href="/services.html" style="display:block">Flex Banners</a>
          <a href="/services.html" style="display:block">LED Boards</a>
          <a href="/frames.html" style="display:block">Photo Frames</a>
          <a href="/services.html" style="display:block">Video Editing</a>
        </div>
        <div class="footer-col">
          <h4>Contact</h4>
          <p>📞 +91 XXXXX XXXXX</p>
          <p>📧 tcarts@email.com</p>
          <p>📍 Your City, India</p>
        </div>
      </div>
      <div class="footer-bottom">
        &copy; ${new Date().getFullYear()} TC Arts. All rights reserved. Built with ❤️
      </div>
    </div>
  `;

  document.body.appendChild(footer);
}

// ── Toast Notifications ──────────────────────────────
let toastContainer;

export function showToast(message, type = 'info') {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(50px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ── Intersection Observer for Animations ─────────────
export function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-fadeInUp');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
}

// ── Format Price ─────────────────────────────────────
export function formatPrice(price) {
  return '₹' + Number(price).toLocaleString('en-IN');
}

// ── Category Labels ──────────────────────────────────
export const CATEGORY_LABELS = {
  flex_banner: 'Flex Banner',
  led_board: 'LED Board',
  photo_frame: 'Photo Frame',
  social_media: 'Social Media',
  video_editing: 'Video Editing',
};

export function getCategoryLabel(cat) {
  return CATEGORY_LABELS[cat] || cat;
}
