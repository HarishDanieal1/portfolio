// Import anime.js (make sure to include the CDN in your HTML files)
// <script src="https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.1/anime.min.js"></script>

document.addEventListener('DOMContentLoaded', function() {
    
    // Hero section animations
    function heroAnimations() {
        // Profile image entrance animation
        anime({
            targets: '.hero img',
            scale: [0, 1],
            opacity: [0, 1],
            duration: 1200,
            easing: 'easeOutElastic(1, .8)',
            delay: 500
        });

        // Hero text animations
        anime({
            targets: '.hero h1',
            translateY: [-50, 0],
            opacity: [0, 1],
            duration: 800,
            easing: 'easeOutQuad',
            delay: 300
        });

        anime({
            targets: '.hero p',
            translateY: [30, 0],
            opacity: [0, 1],
            duration: 800,
            easing: 'easeOutQuad',
            delay: 600
        });

        // Social links staggered animation
        anime({
            targets: '.hero .social-links a',
            scale: [0, 1],
            opacity: [0, 1],
            duration: 600,
            easing: 'easeOutBack(1.7)',
            delay: anime.stagger(100, {start: 900})
        });
    }

    // Navigation menu animations
    function navAnimations() {
        anime({
            targets: '.navmenu a',
            translateX: [-100, 0],
            opacity: [0, 1],
            duration: 800,
            easing: 'easeOutQuad',
            delay: anime.stagger(100, {start: 200})
        });

        // Theme toggle button animation
        anime({
            targets: '.theme-toggle',
            rotate: [180, 0],
            scale: [0, 1],
            opacity: [0, 1],
            duration: 800,
            easing: 'easeOutBack(1.7)',
            delay: 400
        });
    }

    // Skills section progress bar animations
    function skillsAnimations() {
        const skillsSection = document.querySelector('#skills');
        if (!skillsSection) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Animate skill labels
                    anime({
                        targets: '.skills .skill',
                        translateX: [-50, 0],
                        opacity: [0, 1],
                        duration: 800,
                        easing: 'easeOutQuad',
                        delay: anime.stagger(100)
                    });

                    // Animate progress bars
                    const progressBars = document.querySelectorAll('.skills .progress-bar');
                    progressBars.forEach((bar, index) => {
                        const targetWidth = bar.getAttribute('aria-valuenow') + '%';
                        
                        anime({
                            targets: bar,
                            width: [0, targetWidth],
                            duration: 1500,
                            easing: 'easeOutQuart',
                            delay: 200 + (index * 100)
                        });
                    });
                    
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        observer.observe(skillsSection);
    }

    // Tech stack cards animation
    function techStackAnimations() {
        const techSection = document.querySelector('#tech-stack');
        if (!techSection) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    anime({
                        targets: '.tech-card',
                        scale: [0, 1],
                        opacity: [0, 1],
                        rotateY: [-90, 0],
                        duration: 800,
                        easing: 'easeOutBack(1.7)',
                        delay: anime.stagger(50)
                    });
                    
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        observer.observe(techSection);
    }

    // Projects section animations
    function projectsAnimations() {
        const projectsSection = document.querySelector('#projects');
        if (!projectsSection) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    anime({
                        targets: '.projects-stack',
                        translateY: [100, 0],
                        opacity: [0, 1],
                        scale: [0.8, 1],
                        duration: 1000,
                        easing: 'easeOutElastic(1, .8)',
                        delay: anime.stagger(150)
                    });
                    
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        observer.observe(projectsSection);
    }

    // Services section animations
    function servicesAnimations() {
        const servicesSection = document.querySelector('#services');
        if (!servicesSection) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Animate service items
                    anime({
                        targets: '.service-item',
                        translateY: [50, 0],
                        opacity: [0, 1],
                        rotateX: [-15, 0],
                        duration: 800,
                        easing: 'easeOutQuad',
                        delay: anime.stagger(200)
                    });

                    // Animate service icons
                    anime({
                        targets: '.service-item .icon i',
                        scale: [0, 1],
                        rotate: [180, 0],
                        duration: 1000,
                        easing: 'easeOutBack(1.7)',
                        delay: anime.stagger(200, {start: 400})
                    });
                    
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        observer.observe(servicesSection);
    }

    // Contact form animations
    function contactAnimations() {
        const contactSection = document.querySelector('#contact');
        if (!contactSection) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Animate info items
                    anime({
                        targets: '.contact .info-item',
                        translateX: [-100, 0],
                        opacity: [0, 1],
                        duration: 800,
                        easing: 'easeOutQuad',
                        delay: anime.stagger(150)
                    });

                    // Animate form fields
                    anime({
                        targets: '.php-email-form input, .php-email-form textarea, .php-email-form button',
                        translateY: [30, 0],
                        opacity: [0, 1],
                        duration: 600,
                        easing: 'easeOutQuad',
                        delay: anime.stagger(100, {start: 400})
                    });
                    
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        observer.observe(contactSection);
    }

    // Hover animations for interactive elements
    function setupHoverAnimations() {
        // Tech cards hover
        document.querySelectorAll('.tech-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                anime({
                    targets: card,
                    scale: 1.05,
                    rotateY: 5,
                    duration: 300,
                    easing: 'easeOutQuad'
                });
            });

            card.addEventListener('mouseleave', () => {
                anime({
                    targets: card,
                    scale: 1,
                    rotateY: 0,
                    duration: 300,
                    easing: 'easeOutQuad'
                });
            });
        });

        // Projects stack hover
        document.querySelectorAll('.projects-stack').forEach(project => {
            project.addEventListener('mouseenter', () => {
                anime({
                    targets: project,
                    translateY: -10,
                    scale: 1.02,
                    duration: 300,
                    easing: 'easeOutQuad'
                });
            });

            project.addEventListener('mouseleave', () => {
                anime({
                    targets: project,
                    translateY: 0,
                    scale: 1,
                    duration: 300,
                    easing: 'easeOutQuad'
                });
            });
        });

        // Service items hover
        document.querySelectorAll('.service-item').forEach(service => {
            service.addEventListener('mouseenter', () => {
                anime({
                    targets: service.querySelector('.icon i'),
                    scale: 1.2,
                    rotate: 360,
                    duration: 600,
                    easing: 'easeOutBack(1.7)'
                });
            });

            service.addEventListener('mouseleave', () => {
                anime({
                    targets: service.querySelector('.icon i'),
                    scale: 1,
                    rotate: 0,
                    duration: 300,
                    easing: 'easeOutQuad'
                });
            });
        });

        // Navigation hover
        document.querySelectorAll('.navmenu a').forEach(link => {
            link.addEventListener('mouseenter', () => {
                anime({
                    targets: link,
                    scale: 1.05,
                    translateX: 10,
                    duration: 200,
                    easing: 'easeOutQuad'
                });
            });

            link.addEventListener('mouseleave', () => {
                anime({
                    targets: link,
                    scale: 1,
                    translateX: 0,
                    duration: 200,
                    easing: 'easeOutQuad'
                });
            });
        });
    }

    // Page transition animations
    function pageTransitions() {
        // Fade in page content
        anime({
            targets: 'main',
            opacity: [0, 1],
            duration: 800,
            easing: 'easeOutQuad'
        });

        // Animate section titles
        const sectionTitles = document.querySelectorAll('.section-title h2');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    anime({
                        targets: entry.target,
                        translateY: [-30, 0],
                        opacity: [0, 1],
                        scale: [0.9, 1],
                        duration: 800,
                        easing: 'easeOutBack(1.7)'
                    });
                    
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        sectionTitles.forEach(title => observer.observe(title));
    }

    // Floating elements animation
    function floatingElements() {
        // Create floating animation for theme toggle
        anime({
            targets: '.theme-toggle',
            translateY: [-2, 2],
            duration: 2000,
            easing: 'easeInOutSine',
            direction: 'alternate',
            loop: true
        });

        // Subtle floating for service icons
        anime({
            targets: '.service-item .icon',
            translateY: [-3, 3],
            duration: 3000,
            easing: 'easeInOutSine',
            direction: 'alternate',
            loop: true,
            delay: anime.stagger(500)
        });
    }

    // Form submission animation
    function setupFormAnimations() {
        const form = document.querySelector('.php-email-form');
        if (!form) return;

        form.addEventListener('submit', function(e) {
            const button = form.querySelector('button[type="submit"]');
            
            anime({
                targets: button,
                scale: [1, 0.95, 1],
                duration: 200,
                easing: 'easeOutQuad',
                complete: function() {
                    // Add loading animation
                    anime({
                        targets: button,
                        rotate: 360,
                        duration: 1000,
                        easing: 'linear',
                        loop: true
                    });
                }
            });
        });
    }

    // Scroll-triggered animations
    function scrollAnimations() {
        let ticking = false;

        function updateAnimations() {
            const scrolled = window.pageYOffset;
            const rate = scrolled * -0.5;

            // Parallax effect for hero section
            const hero = document.querySelector('.hero');
            if (hero) {
                hero.style.transform = `translateY(${rate}px)`;
            }

            ticking = false;
        }

        function requestTick() {
            if (!ticking) {
                requestAnimationFrame(updateAnimations);
                ticking = true;
            }
        }

        window.addEventListener('scroll', requestTick);
    }

    // Initialize all animations
    function initAnimations() {
        heroAnimations();
        navAnimations();
        skillsAnimations();
        techStackAnimations();
        projectsAnimations();
        servicesAnimations();
        contactAnimations();
        setupHoverAnimations();
        pageTransitions();
        floatingElements();
        setupFormAnimations();
        scrollAnimations();
    }

    // Start animations after a short delay
    setTimeout(initAnimations, 100);

    // Theme toggle animation enhancement
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            anime({
                targets: this,
                rotate: 360,
                scale: [1, 1.2, 1],
                duration: 400,
                easing: 'easeOutBack(1.7)'
            });

            // Animate theme transition
            anime({
                targets: 'body',
                duration: 300,
                easing: 'easeOutQuad'
            });
        });
    }
});

// Additional utility animations
// ============================

// Animate elements when they come into view (generic function)
function animateOnScroll(selector, animationConfig = {}) {
  const elements = document.querySelectorAll(selector);
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        anime(entry.target, {
          opacity: [0, 1],
          translateY: [30, 0],
          duration: 600,
          ease: 'outQuad',
          ...animationConfig
        });
      }
    });
  }, { threshold: 0.2 });

  elements.forEach(el => observer.observe(el));
}

// Loading animation for page
window.addEventListener('load', function() {
  animate('body', {
    opacity: [0, 1],
    duration: 500,
    ease: 'outQuad'
  });
  <script src="assets/js/animations.js"></script>
});