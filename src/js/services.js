import { initNav, initFooter, initScrollAnimations } from './nav.js';

initNav();
initFooter();
setTimeout(() => initScrollAnimations(), 100);

// Toggle accordion sections
window.toggleSection = function(id) {
  const section = document.getElementById(id);
  const arrow = document.getElementById(id + '-arrow');
  if (section.style.display === 'none') {
    section.style.display = 'grid';
    arrow.style.transform = 'rotate(0deg)';
  } else {
    section.style.display = 'none';
    arrow.style.transform = 'rotate(-90deg)';
  }
};
