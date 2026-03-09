/**
* Template Name: MyResume
* Template URL: https://bootstrapmade.com/free-html-bootstrap-template-my-resume/
* Updated: Jun 29 2024 with Bootstrap v5.3.3
* Author: BootstrapMade.com
* License: https://bootstrapmade.com/license/
*/

(function() {
  "use strict";

  /**
   * Initialize Animated Cursor using Anime.js
   */
  const initAnimatedCursor = () => {
    if (typeof anime === 'undefined') {
      console.warn('Anime.js is not loaded');
      return;
    }

    const $center = document.querySelector('.animated-cursor');
    const $ring = document.querySelector('.cursor-ring');
    if (!$center || !$ring) return;

    let cursorActive = false;
    let mouseX = 0;
    let mouseY = 0;
    let isDragging = false;

    // Ring position for smooth following
    let ringX = 0;
    let ringY = 0;
    const ringMinVelocity = 0.02;
    const ringMaxVelocity = 0.12;
    const ringPreferredDistance = 140;

    // Animation loop
    const animationLoop = () => {
      if (cursorActive) {
        // Smoothly interpolate ring position with distance-based speed
        const dx = mouseX - ringX;
        const dy = mouseY - ringY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const distanceRatio = Math.min(1, distance / ringPreferredDistance);
        const ringVelocity = ringMinVelocity + (ringMaxVelocity - ringMinVelocity) * distanceRatio;

        ringX += dx * ringVelocity;
        ringY += dy * ringVelocity;

        anime.set($ring, {
          left: ringX + 'px',
          top: ringY + 'px'
        });

      }
      requestAnimationFrame(animationLoop);
    };

    // Start animation loop
    requestAnimationFrame(animationLoop);

    const emitButterflyPointer =
      typeof BUTTERFLY_CONFIG === 'undefined' || !BUTTERFLY_CONFIG.roamOnly;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (emitButterflyPointer) {
        window.dispatchEvent(new CustomEvent('app:pointermove', {
          detail: { x: mouseX, y: mouseY }
        }));
      }

      if (!cursorActive) {
        $center.classList.add('active');
        $ring.classList.add('active');
        cursorActive = true;
        ringX = mouseX;
        ringY = mouseY;
      }

      // Center point follows mouse instantly
      anime.set($center, {
        left: mouseX + 'px',
        top: mouseY + 'px'
      });
    };

    const onMouseDown = (e) => {
      // Check if click is near center point (within 40px radius)
      const dist = Math.sqrt(
        Math.pow(e.clientX - mouseX, 2) + 
        Math.pow(e.clientY - mouseY, 2)
      );
      
      if (dist < 40) {
        isDragging = true;
        $center.classList.add('dragging');
        $ring.classList.add('dragging');
        ringX = mouseX;
        ringY = mouseY;
      }
    };

    const onMouseUp = () => {
      isDragging = false;
      $center.classList.remove('dragging');
      $ring.classList.remove('dragging');
    };

    const onMouseLeave = () => {
      $center.classList.remove('active');
      $ring.classList.remove('active');
      cursorActive = false;
      isDragging = false;
      $center.classList.remove('dragging');
      $ring.classList.remove('dragging');
      if (emitButterflyPointer) {
        window.dispatchEvent(new CustomEvent('app:pointerleave'));
      }
    };

    const onMouseEnter = () => {
      if (cursorActive) {
        $center.classList.add('active');
        $ring.classList.add('active');
      }
    };

    // Add event listeners
    document.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mousedown', onMouseDown, { passive: true });
    document.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    // Hide cursor on touch devices
    document.addEventListener('touchstart', () => {
      $center.classList.remove('active');
      $ring.classList.remove('active');
      if (emitButterflyPointer) {
        window.dispatchEvent(new CustomEvent('app:pointerleave'));
      }
    }, { passive: true });
  };

  // Initialize cursor after page loads
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnimatedCursor);
  } else {
    initAnimatedCursor();
  }

  /**
   * Header toggle
   */
  const headerToggleBtn = document.querySelector('.header-toggle');

  function headerToggle() {
    document.querySelector('#header').classList.toggle('header-show');
    headerToggleBtn.classList.toggle('bi-list');
    headerToggleBtn.classList.toggle('bi-x');
  }
  
  if (headerToggleBtn) {
    headerToggleBtn.addEventListener('click', headerToggle);
  }

  /**
   * Hide mobile nav on same-page/hash links
   */
  document.querySelectorAll('#navmenu a').forEach(navmenu => {
    navmenu.addEventListener('click', () => {
      if (document.querySelector('.header-show')) {
        headerToggle();
      }
    });

  });

  /**
   * Toggle mobile nav dropdowns
   */
  document.querySelectorAll('.navmenu .toggle-dropdown').forEach(navmenu => {
    navmenu.addEventListener('click', function(e) {
      e.preventDefault();
      this.parentNode.classList.toggle('active');
      this.parentNode.nextElementSibling.classList.toggle('dropdown-active');
      e.stopImmediatePropagation();
    });
  });

  /**
   * Preloader
   */
  const preloader = document.querySelector('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      preloader.remove();
    });
  }

  /**
   * Scroll top button
   */
  let scrollTop = document.querySelector('.scroll-top');

  function toggleScrollTop() {
    if (scrollTop) {
      window.scrollY > 100 ? scrollTop.classList.add('active') : scrollTop.classList.remove('active');
    }
  }
  if (scrollTop) {
    scrollTop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  window.addEventListener('load', toggleScrollTop);
  document.addEventListener('scroll', toggleScrollTop);

  /**
   * Animation on scroll function and init
   */
  function aosInit() {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });
  }
  window.addEventListener('load', aosInit);

  /**
   * Init typed.js
   */
  const selectTyped = document.querySelector('.typed');
  if (selectTyped) {
    let typed_strings = selectTyped.getAttribute('data-typed-items');
    typed_strings = typed_strings.split(',');
    new Typed('.typed', {
      strings: typed_strings,
      loop: true,
      typeSpeed: 100,
      backSpeed: 50,
      backDelay: 2000
    });
  }

  /**
   * Initiate Pure Counter
   */
  new PureCounter();

  /**
   * Animate the skills items on reveal
   */
  let skillsAnimation = document.querySelectorAll('.skills-animation');
  skillsAnimation.forEach((item) => {
    new Waypoint({
      element: item,
      offset: '80%',
      handler: function(direction) {
        let progress = item.querySelectorAll('.progress .progress-bar');
        progress.forEach(el => {
          el.style.width = el.getAttribute('aria-valuenow') + '%';
        });
      }
    });
  });

  /**
   * Initiate glightbox
   */
  const glightbox = GLightbox({
    selector: '.glightbox'
  });

  /**
   * Init isotope layout and filters
   */
  document.querySelectorAll('.isotope-layout').forEach(function(isotopeItem) {
    let layout = isotopeItem.getAttribute('data-layout') ?? 'masonry';
    let filter = isotopeItem.getAttribute('data-default-filter') ?? '*';
    let sort = isotopeItem.getAttribute('data-sort') ?? 'original-order';

    let initIsotope;
    imagesLoaded(isotopeItem.querySelector('.isotope-container'), function() {
      initIsotope = new Isotope(isotopeItem.querySelector('.isotope-container'), {
        itemSelector: '.isotope-item',
        layoutMode: layout,
        filter: filter,
        sortBy: sort
      });
    });

    isotopeItem.querySelectorAll('.isotope-filters li').forEach(function(filters) {
      filters.addEventListener('click', function() {
        isotopeItem.querySelector('.isotope-filters .filter-active').classList.remove('filter-active');
        this.classList.add('filter-active');
        initIsotope.arrange({
          filter: this.getAttribute('data-filter')
        });
        if (typeof aosInit === 'function') {
          aosInit();
        }
      }, false);
    });

  });

  /**
   * Init swiper sliders
   */
  function initSwiper() {
    document.querySelectorAll(".init-swiper").forEach(function(swiperElement) {
      let config = JSON.parse(
        swiperElement.querySelector(".swiper-config").innerHTML.trim()
      );

      if (swiperElement.classList.contains("swiper-tab")) {
        initSwiperWithCustomPagination(swiperElement, config);
      } else {
        new Swiper(swiperElement, config);
      }
    });
  }

  window.addEventListener("load", initSwiper);

  /**
   * Correct scrolling position upon page load for URLs containing hash links.
   */
  window.addEventListener('load', function(e) {
    if (window.location.hash) {
      if (document.querySelector(window.location.hash)) {
        setTimeout(() => {
          let section = document.querySelector(window.location.hash);
          let scrollMarginTop = getComputedStyle(section).scrollMarginTop;
          window.scrollTo({
            top: section.offsetTop - parseInt(scrollMarginTop),
            behavior: 'smooth'
          });
        }, 100);
      }
    }
  });

  /**
   * Navmenu Scrollspy
   */
  let navmenulinks = document.querySelectorAll('.navmenu a');

  function navmenuScrollspy() {
    navmenulinks.forEach(navmenulink => {
      if (!navmenulink.hash) return;
      let section = document.querySelector(navmenulink.hash);
      if (!section) return;
      let position = window.scrollY + 100;
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        document.querySelectorAll('.navmenu a.active').forEach(link => link.classList.remove('active'));
        navmenulink.classList.add('active');
      } else {
        navmenulink.classList.remove('active');
      }
    })
  }
  window.addEventListener('load', navmenuScrollspy);
  document.addEventListener('scroll', navmenuScrollspy);

})();