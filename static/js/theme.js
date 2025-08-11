// Theme toggle + scroll progress + user preference persistence
(function() {
  function applyTheme(theme) {
    // Apply theme to document element and body
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);

    // Also apply to all major containers
    var containers = document.querySelectorAll('.hero, .hero-incredible, .destinations-carousel-section, .features, .cta-section, .footer');
    containers.forEach(function(container) {
      container.setAttribute('data-theme', theme);
    });

    try { localStorage.setItem('theme', theme); } catch (e) {}
    var icon = document.getElementById('themeIcon');
    if (icon) {
      if (theme === 'dark') {
        icon.className = 'fas fa-sun';
        icon.title = 'Switch to light mode';
        icon.setAttribute('aria-label', 'Switch to light mode');
      } else {
        icon.className = 'fas fa-moon';
        icon.title = 'Switch to dark mode';
        icon.setAttribute('aria-label', 'Switch to dark mode');
      }
    }
  }

  function initTheme() {
    var stored = null;
    try { stored = localStorage.getItem('theme'); } catch (e) {}
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored || (prefersDark ? 'dark' : 'light');
    applyTheme(theme);
  }

  function initToggle() {
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    btn.addEventListener('click', function() {
      var current = document.documentElement.getAttribute('data-theme') || 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  function initScrollProgress() {
    var bar = document.getElementById('scrollProgress');
    if (!bar) return;
    var update = function() {
      var scrolled = window.scrollY || window.pageYOffset;
      var doc = document.documentElement;
      var height = (doc.scrollHeight - window.innerHeight);
      var width = height > 0 ? (scrolled / height) * 100 : 0;
      bar.style.width = width + '%';
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  }

  // Initialize ASAP after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      initTheme();
      initToggle();
      initScrollProgress();
    });
  } else {
    initTheme();
    initToggle();
    initScrollProgress();
  }
})();

