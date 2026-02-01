class ThemeToggle {
  constructor() {
    this.themeBtn = document.getElementById('theme-toggle');
    if (!this.themeBtn) return;
    
    this.storageKey = 'theme';
    this.darkClass = 'dark-theme';

    this.init();
  }

  init() {
    this.loadSavedTheme();
    this.attachEventListeners();
  }

  attachEventListeners() {
    this.themeBtn.addEventListener('click', () => this.toggle());
    this.themeBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.toggle();
      }
    });
  }

  toggle() {
    document.body.classList.toggle(this.darkClass);
    this.updateIcon();
    this.saveTheme();
  }

  updateIcon() {
    const isDark = document.body.classList.contains(this.darkClass);
    this.themeBtn.innerHTML = isDark ? '<i class="bi bi-sun"></i>' : '<i class="bi bi-moon"></i>';
  }

  saveTheme() {
    const isDark = document.body.classList.contains(this.darkClass);
    localStorage.setItem(this.storageKey, isDark ? 'dark' : 'light');
  }

  loadSavedTheme() {
    const savedTheme = localStorage.getItem(this.storageKey);

    // Default to dark theme if no saved preference
    if (savedTheme === 'light') {
      document.body.classList.remove(this.darkClass);
    } else {
      document.body.classList.add(this.darkClass);
    }

    this.updateIcon();
  }
}

// Initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new ThemeToggle();
  });
} else {
  new ThemeToggle();
}
