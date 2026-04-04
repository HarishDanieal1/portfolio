class Particle {
  constructor(canvasWidth, canvasHeight) {
    this.x = Math.random() * canvasWidth;
    this.y = Math.random() * canvasHeight;
    this.size = Math.random() * 2 + 1;
    this.vx = (Math.random() - 0.5) * PARTICLE_CONFIG.particleSpeed;
    this.vy = (Math.random() - 0.5) * PARTICLE_CONFIG.particleSpeed;
  }

  update(mouse, butterfly, canvasWidth, canvasHeight) {
    // Butterfly influence (pull + swirl)
    if (butterfly && butterfly.x != null) {
      const dxB = butterfly.x - this.x;
      const dyB = butterfly.y - this.y;
      const distB = Math.sqrt(dxB * dxB + dyB * dyB) || 1;

      if (distB < butterfly.radius) {
        const force = (butterfly.radius - distB) / butterfly.radius;
        const nx = dxB / distB;
        const ny = dyB / distB;

        this.vx += nx * butterfly.force * force;
        this.vy += ny * butterfly.force * force;
        this.vx += -ny * butterfly.swirl * force;
        this.vy += nx * butterfly.swirl * force;
      }
    }

    // Mouse repulsion
    if (mouse.x != null) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < mouse.radius) {
        const force = (mouse.radius - distance) / mouse.radius;
        this.x -= dx * force * PARTICLE_CONFIG.repulsionForce;
        this.y -= dy * force * PARTICLE_CONFIG.repulsionForce;
      }
    }

    // Speed cap for stability
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    const maxSpeed = PARTICLE_CONFIG.particleSpeed * 2.2;
    if (speed > maxSpeed) {
      this.vx = (this.vx / speed) * maxSpeed;
      this.vy = (this.vy / speed) * maxSpeed;
    }

    // No damping: particles should not settle after interaction
    // this.vx *= 0.982;
    // this.vy *= 0.982;

    this.x += this.vx;
    this.y += this.vy;

    // Screen wrap-around
    if (this.x < 0) this.x = canvasWidth;
    if (this.x > canvasWidth) this.x = 0;
    if (this.y < 0) this.y = canvasHeight;
    if (this.y > canvasHeight) this.y = 0;
  }

  draw(ctx, colors) {
    ctx.fillStyle = colors.particle;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y - this.size);
    ctx.lineTo(this.x + this.size, this.y + this.size);
    ctx.lineTo(this.x - this.size, this.y + this.size);
    ctx.fill();
  }
}

class ParticleAnimation {
  constructor() {
    this.canvas = document.getElementById('animusCanvas');
    if (!this.canvas) return;
    
    this.isAndroid = /Android/.test(navigator.userAgent);
    this.ctx = this.canvas.getContext('2d', { 
      alpha: true, 
      desynchronized: !this.isAndroid 
    });
    this.particles = [];
    this.mouse = { x: null, y: null, radius: PARTICLE_CONFIG.mouseRadius };
    this.animationId = null;
    this.butterfly = {
      x: null,
      y: null,
      radius: (typeof BUTTERFLY_CONFIG !== 'undefined' ? BUTTERFLY_CONFIG.influenceRadius : 220),
      force: (typeof BUTTERFLY_CONFIG !== 'undefined' ? BUTTERFLY_CONFIG.influenceForce : 0.022),
      swirl: (typeof BUTTERFLY_CONFIG !== 'undefined' ? BUTTERFLY_CONFIG.swirlForce : 0.004)
    };

    this.init();
  }

  init() {
    this.setupCanvas();
    this.createParticles();
    this.setupEventListeners();
    this.animate();
  }

  setupCanvas() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  setupEventListeners() {
    document.addEventListener('mousemove', (e) => {
      this.mouse.x = e.x;
      this.mouse.y = e.y;
    });

    window.addEventListener('app:pointerleave', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });

    // restore butterfly position sync
    window.addEventListener('butterfly:move', (e) => {
      if (!e.detail) return;
      this.butterfly.x = e.detail.x;
      this.butterfly.y = e.detail.y;
      this.butterfly.radius = e.detail.radius || this.butterfly.radius;
    });

    // Listen for theme changes
    const observer = new MutationObserver(() => {
      // Colors will update on next frame
    });
    observer.observe(document.body, { attributes: true });
  }

  resize() {
    const newWidth = window.innerWidth;
    const newHeight = window.innerHeight;
    const oldWidth = this.canvas.width || newWidth;
    const oldHeight = this.canvas.height || newHeight;

    if (newWidth === oldWidth && newHeight === oldHeight) {
      return;
    }

    const widthRatio = newWidth / Math.max(oldWidth, 1);
    const heightRatio = newHeight / Math.max(oldHeight, 1);

    this.canvas.width = newWidth;
    this.canvas.height = newHeight;

    if (this.particles.length === 0) {
      this.createParticles();
      return;
    }

    // Preserve particle positions instead of resetting animation
    this.particles.forEach((p) => {
      p.x = Math.min(Math.max(p.x * widthRatio, 0), newWidth);
      p.y = Math.min(Math.max(p.y * heightRatio, 0), newHeight);
    });

    this.adjustParticleCount();
  }

  createParticles() {
    this.particles = [];
    const baseDensity = (this.canvas.width * this.canvas.height) / PARTICLE_CONFIG.densityRatio;
    // Reduce particle count on Android for better performance
    const density = this.isAndroid ? Math.floor(baseDensity * 0.5) : Math.floor(baseDensity);

    for (let i = 0; i < density; i++) {
      this.particles.push(new Particle(this.canvas.width, this.canvas.height));
    }
  }

  adjustParticleCount() {
    const baseDensity = (this.canvas.width * this.canvas.height) / PARTICLE_CONFIG.densityRatio;
    const targetCount = this.isAndroid ? Math.floor(baseDensity * 0.5) : Math.floor(baseDensity);

    if (this.particles.length < targetCount) {
      const missing = targetCount - this.particles.length;
      for (let i = 0; i < missing; i++) {
        this.particles.push(new Particle(this.canvas.width, this.canvas.height));
      }
    } else if (this.particles.length > targetCount) {
      this.particles.length = targetCount;
    }
  }

  getThemeColors() {
    const isDark = document.body.classList.contains('dark-theme');
    return isDark ? THEME_CONFIG.dark : THEME_CONFIG.light;
  }

  drawBackground() {
    const colors = this.getThemeColors();
    const gradient = this.ctx.createRadialGradient(
      this.canvas.width / 2, this.canvas.height / 2, 0,
      this.canvas.width / 2, this.canvas.height / 2, this.canvas.width / 1.2
    );
    gradient.addColorStop(0, colors.bgGradientStart);
    gradient.addColorStop(1, colors.bgGradientEnd);
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawButterflyAura() {
    if (this.butterfly.x == null) return;
    const g = this.ctx.createRadialGradient(
      this.butterfly.x, this.butterfly.y, 0,
      this.butterfly.x, this.butterfly.y, this.butterfly.radius * 0.7
    );
    g.addColorStop(0, 'rgba(120, 200, 255, 0.08)');
    g.addColorStop(1, 'rgba(120, 200, 255, 0)');
    this.ctx.fillStyle = g;
    this.ctx.beginPath();
    this.ctx.arc(this.butterfly.x, this.butterfly.y, this.butterfly.radius * 0.7, 0, Math.PI * 2);
    this.ctx.fill();
  }

  connect() {
    const colors = this.getThemeColors();

    // Optimize connection rendering: use spatial sampling on Android
    const step = this.isAndroid ? 2 : 1; // Check every 2nd particle on Android
    const maxConnections = this.isAndroid ? 300 : 800; // Limit total connections
    let connectionCount = 0;

    for (let i = 0; i < this.particles.length; i += step) {
      if (connectionCount >= maxConnections) break;
      
      for (let j = i + 1; j < this.particles.length; j += step) {
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < PARTICLE_CONFIG.connectionDistance) {
          const opacity = 1 - (distance / PARTICLE_CONFIG.connectionDistance);
          // Extract RGBA values from the connection color string and multiply opacity
          const opacityValue = this.isAndroid ? opacity * 0.6 : opacity * 0.7;
          const connectionColor = colors.connection;
          this.ctx.strokeStyle = connectionColor.replace(/[\d.]+\)/, `${opacityValue})`);
          this.ctx.lineWidth = this.isAndroid ? 1.0 : 1.2;
          this.ctx.beginPath();
          this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
          this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
          this.ctx.stroke();
          connectionCount++;
        }
      }
    }
  }

  animate = () => {
    this.drawBackground();
    this.drawButterflyAura();

    this.particles.forEach(p => {
      p.update(this.mouse, this.butterfly, this.canvas.width, this.canvas.height);
      p.draw(this.ctx, this.getThemeColors());
    });

    this.connect();
    this.animationId = requestAnimationFrame(this.animate);
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new ParticleAnimation();
  });
} else {
  new ParticleAnimation();
}
