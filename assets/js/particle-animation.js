class Particle {
  constructor(canvasWidth, canvasHeight) {
    this.x = Math.random() * canvasWidth;
    this.y = Math.random() * canvasHeight;
    this.size = Math.random() * 2 + 1;
    this.vx = (Math.random() - 0.5) * PARTICLE_CONFIG.particleSpeed;
    this.vy = (Math.random() - 0.5) * PARTICLE_CONFIG.particleSpeed;
  }

  update(mouse, canvasWidth, canvasHeight) {
    this.x += this.vx;
    this.y += this.vy;

    // Screen wrap-around
    if (this.x < 0) this.x = canvasWidth;
    if (this.x > canvasWidth) this.x = 0;
    if (this.y < 0) this.y = canvasHeight;
    if (this.y > canvasHeight) this.y = 0;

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
    
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: null, y: null, radius: PARTICLE_CONFIG.mouseRadius };
    this.animationId = null;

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

    // Listen for theme changes
    const observer = new MutationObserver(() => {
      // Colors will update on next frame
    });
    observer.observe(document.body, { attributes: true });
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.createParticles();
  }

  createParticles() {
    this.particles = [];
    const density = (this.canvas.width * this.canvas.height) / PARTICLE_CONFIG.densityRatio;

    for (let i = 0; i < density; i++) {
      this.particles.push(new Particle(this.canvas.width, this.canvas.height));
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

  connect() {
    const colors = this.getThemeColors();

    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < PARTICLE_CONFIG.connectionDistance) {
          const opacity = 1 - (distance / PARTICLE_CONFIG.connectionDistance);
          const connectionColor = colors.connection;
          this.ctx.strokeStyle = connectionColor.replace(/[\d.]+\)/, `${opacity * 0.35})`);
          this.ctx.lineWidth = 0.8;
          this.ctx.beginPath();
          this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
          this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
          this.ctx.stroke();
        }
      }
    }
  }

  animate = () => {
    this.drawBackground();

    this.particles.forEach(p => {
      p.update(this.mouse, this.canvas.width, this.canvas.height);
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
