(function() {
  /**
   * @typedef {Object} ButterflyConfig
   * @property {number} influenceRadius - Radius of butterfly influence
   * @property {number} influenceForce - Force of influence
   * @property {number} swirlForce - Swirl animation force
   * @property {number} followEase - Base follow ease speed
   * @property {number} maxFollowEase - Maximum follow ease speed
   * @property {number} cursorOffsetX - Horizontal cursor offset
   * @property {number} cursorOffsetY - Vertical cursor offset
   * @property {boolean} roamOnly - Enable roam-only mode
   * @property {number} roamEase - Roaming ease speed
   * @property {number} roamStepMs - Milliseconds between roam target changes
   * @property {number} roamPadding - Screen edge padding for roaming
   * @property {number} opacity - Global opacity multiplier
   */
  const cfg = (typeof BUTTERFLY_CONFIG !== 'undefined') ? BUTTERFLY_CONFIG : {
    influenceRadius: 200,
    influenceForce: 0.016,
    swirlForce: 0.0028,
    followEase: 0.022,
    maxFollowEase: 0.04,
    cursorOffsetX: 70,
    cursorOffsetY: -35,
    roamOnly: true,
    roamEase: 0.006,
    roamStepMs: 4200,
    roamPadding: 120,
    opacity: 0.85
  };

  // Constants for better maintainability
  const WING_LAYERS = 22;
  const WING_SEGMENTS = 12;
  const WING_ANGLE_RANGE = Math.PI * 0.82;
  const WING_ANGLE_OFFSET = Math.PI * 0.41;
  const BOUNDARY_PADDING = 30;
  const MIN_PADDING = 40;
  const PADDING_SCALE = 0.12;
  const AURA_BLUE_RADIUS = 100;
  const AURA_RED_RADIUS = 85;

  // Expose and show movement speed values
  window.__butterflySpeed = {
    followEase: cfg.followEase,
    maxFollowEase: cfg.maxFollowEase,
    roamEase: cfg.roamEase
  };
  console.info('[Butterfly speed]', window.__butterflySpeed);

  const canvas = document.createElement('canvas');
  const isAndroid = /Android/.test(navigator.userAgent);
  const ctx = canvas.getContext('2d', { alpha: true, desynchronized: !isAndroid });
  
  if (!ctx) {
    console.error('[Butterfly] Canvas context not available');
    return;
  }

  canvas.id = 'butterflyCanvas';
  canvas.style.cssText = `
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    pointer-events: none;
    z-index: 1;
    will-change: transform;
  `;
  document.body.appendChild(canvas);

  let width = 0, height = 0, t = 0;
  let animationId = null;
  let lastTimestamp = 0;
  
  const state = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.35,
    targetX: window.innerWidth * 0.5,
    targetY: window.innerHeight * 0.35,
    radius: cfg.influenceRadius,
    mode: 'roam' // 'roam' | 'follow'
  };
  const idle = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };
  let lastRoamAt = 0;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    idle.x = window.innerWidth * 0.5;
    idle.y = window.innerHeight * 0.35;
  }

  function setTarget(x, y) {
    // keep butterfly close to cursor, not centered on it
    const nx = Math.max(BOUNDARY_PADDING, Math.min(width - BOUNDARY_PADDING, x - cfg.cursorOffsetX));
    const ny = Math.max(BOUNDARY_PADDING, Math.min(height - BOUNDARY_PADDING, y + cfg.cursorOffsetY));
    state.targetX = nx;
    state.targetY = ny;
  }

  function pickRoamTarget() {
    const pad = Math.min(cfg.roamPadding, Math.max(MIN_PADDING, Math.min(width, height) * PADDING_SCALE));
    setTarget(
      pad + Math.random() * (width - pad * 2),
      pad + Math.random() * (height - pad * 2)
    );
  }

  window.addEventListener('resize', resize);

  // Roam-only: do not follow cursor
  if (!cfg.roamOnly) {
    document.addEventListener('mousemove', (e) => {
      state.mode = 'follow';
      setTarget(e.clientX, e.clientY);
    }, { passive: true });

    window.addEventListener('app:pointermove', (e) => {
      if (!e.detail) return;
      state.mode = 'follow';
      setTarget(e.detail.x, e.detail.y);
    });

    window.addEventListener('app:pointerleave', () => {
      state.mode = 'roam';
      setTarget(idle.x, idle.y);
    });
  }

  function drawWing(side, time) {
    ctx.save();
    ctx.translate(state.x, state.y);
    ctx.globalCompositeOperation = 'lighter';
    const flap = Math.sin(time * 2.5) * 0.6;

    // Pre-calculate common values
    const timeFactors = {
      blue: time,
      red: time * 0.8,
      purple: time * 0.9,
      teal: time * 1.05,
      amber: time * 0.7,
      glow: time * 1.1
    };

    // Reduce layers on Android for better performance
    const layerCount = isAndroid ? Math.ceil(WING_LAYERS * 0.6) : WING_LAYERS;

    for (let i = 0; i < layerCount; i++) {
      const iNorm = i / layerCount;
      const blueHue = 190 + Math.sin(timeFactors.blue + i * 0.1) * 20;
      const redHue = 2 + Math.sin(timeFactors.red + i * 0.12) * 8;
      const purpleHue = 275 + Math.sin(timeFactors.purple + i * 0.14) * 12;
      const tealHue = 165 + Math.sin(timeFactors.teal + i * 0.09) * 10;
      const amberHue = 42 + Math.sin(timeFactors.amber + i * 0.11) * 8;

      ctx.beginPath();

      // Simplified gradients on Android
      const wingGrad = ctx.createLinearGradient(0, 0, side * 130, 130);
      wingGrad.addColorStop(0.00, `hsla(${blueHue}, 100%, 55%, ${(0.34 - i * 0.010) * cfg.opacity})`);
      wingGrad.addColorStop(0.50, `hsla(${redHue}, 96%, 56%, ${(0.26 - i * 0.008) * cfg.opacity})`);
      wingGrad.addColorStop(1.00, `hsla(${tealHue}, 100%, 55%, ${(0.20 - i * 0.006) * cfg.opacity})`);
      ctx.strokeStyle = wingGrad;

      ctx.lineWidth = 1.4;
      
      // Reduce shadow on Android
      if (!isAndroid) {
        ctx.shadowBlur = 14;
        const glowMix = 0.5 + 0.5 * Math.sin(timeFactors.glow + i * 0.2);
        const glowHue = (blueHue * (1 - glowMix) + redHue * glowMix + purpleHue * 0.5 + tealHue * 0.3 + amberHue * 0.2) / 1.7;
        ctx.shadowColor = `hsla(${glowHue}, 100%, 60%, 0.78)`;
      } else {
        ctx.shadowBlur = 0;
      }

      ctx.moveTo(0, 0);

      const wingAngle = iNorm * WING_ANGLE_RANGE - WING_ANGLE_OFFSET;
      const cosAngle = Math.cos(wingAngle);
      const sinAngle = Math.sin(wingAngle);
      
      for (let j = 0; j < WING_SEGMENTS; j++) {
        const pct = j / WING_SEGMENTS;
        const ripple = Math.sin((pct * 5) - time * 5 + i * 0.5) * (j * 1.8);
        const radius = j * 9.5;
        const xBase = cosAngle * radius * side;
        const yBase = sinAngle * radius + (pct * pct * 36);
        const x = xBase * Math.cos(flap) - (ripple * side * flap);
        const y = yBase + ripple;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawAura() {
    // existing blue aura
    const gBlue = ctx.createRadialGradient(state.x, state.y, 0, state.x, state.y, AURA_BLUE_RADIUS);
    gBlue.addColorStop(0, `rgba(120, 200, 255, ${0.12 * cfg.opacity})`);
    gBlue.addColorStop(1, 'rgba(120, 200, 255, 0)');
    ctx.fillStyle = gBlue;
    ctx.beginPath();
    ctx.arc(state.x, state.y, AURA_BLUE_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // subtle red aura layer
    const gRed = ctx.createRadialGradient(state.x, state.y, 0, state.x, state.y, AURA_RED_RADIUS);
    gRed.addColorStop(0, `rgba(255, 80, 80, ${0.07 * cfg.opacity})`);
    gRed.addColorStop(1, 'rgba(255, 80, 80, 0)');
    ctx.fillStyle = gRed;
    ctx.beginPath();
    ctx.arc(state.x, state.y, AURA_RED_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }

  function emit() {
    window.dispatchEvent(new CustomEvent('butterfly:move', {
      detail: { x: state.x, y: state.y, radius: state.radius }
    }));
  }

  function animate(ts = 0) {
    animationId = requestAnimationFrame(animate);
    
    // Frame-independent animation using delta time
    // Clamp deltaTime to prevent extreme values on tab switch/pause
    const rawDelta = lastTimestamp ? (ts - lastTimestamp) / 16.67 : 1;
    const deltaTime = Math.min(rawDelta, 3); // Cap at 3x to prevent jumps
    lastTimestamp = ts;
    
    ctx.clearRect(0, 0, width, height);
    t += 0.055 * deltaTime;

    // Force roam mode when roamOnly is enabled
    if (cfg.roamOnly) state.mode = 'roam';

    if (state.mode === 'roam' && ts - lastRoamAt > cfg.roamStepMs) {
      pickRoamTarget();
      lastRoamAt = ts;
    }

    const dx = state.targetX - state.x;
    const dy = state.targetY - state.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    const ease = state.mode === 'follow'
      ? Math.min(cfg.maxFollowEase, cfg.followEase + dist / 14000)
      : cfg.roamEase;

    state.x += dx * ease * deltaTime;
    state.y += dy * ease * deltaTime;

    drawAura();
    drawWing(1, t);
    drawWing(-1, t);
    emit();
    //    requestAnimationFrame(animate);
  }

  // Cleanup on page unload
  function cleanup() {
    if (animationId) {
      cancelAnimationFrame(animationId);
    }
    window.removeEventListener('resize', resize);
    if (canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
  }

  window.addEventListener('beforeunload', cleanup);

  resize();
  pickRoamTarget(); // free movement immediately after reload
  animate();
})();

//wingGrad.addColorStop(0.50, `hsla(${hue}, 100%, 55%, ${(0.35 - i * 0.01) * cfg.opacity})`);
//const glowMix = 0.5 + 0.5 * Math.sin(time * 1.1 + i * 0.2);
 //ctx.shadowColor = `hsla(${hue}, 100%, 60%, 0.75)`;
//const wingAngle = (i / 22) * Math.PI * 0.82 - (Math.PI * 0.41);