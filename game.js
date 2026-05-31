/**
 * Spore Flight: Bioluminescent Canopy
 * Core Game Engine & Rendering
 */

// Safe localStorage wrapper to prevent crashes in private windows or iframe previews
const storage = {
  getItem(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn("localStorage read blocked:", e);
      return null;
    }
  },
  setItem(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn("localStorage write blocked:", e);
    }
  }
};

class AudioSystem {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.localStorageKey = 'sporeflight_mute';
    
    // Load mute state
    const savedMute = storage.getItem(this.localStorageKey);
    this.muted = savedMute === 'true';
  }

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported', e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    storage.setItem(this.localStorageKey, this.muted);
    return this.muted;
  }

  playJump() {
    if (!this.ctx || this.muted) return;
    this.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    // Triangle wave for a softer, organic pop sound
    osc.type = 'triangle';
    
    const now = this.ctx.currentTime;
    
    // Pitch sweep upward
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.12);
    
    // Volume envelope
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
    
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playScore() {
    if (!this.ctx || this.muted) return;
    this.resume();

    const now = this.ctx.currentTime;
    
    // Ascending arpeggio (E5 -> A5 -> C#6) for a rewarding chiptune sound
    const playTone = (freq, startTime, duration, vol = 0.08) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'triangle'; // triangle wave gives a warmer, chiptune feel
      osc.frequency.setValueAtTime(freq, startTime);
      
      gain.gain.setValueAtTime(vol, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    playTone(659.25, now, 0.06, 0.08); // E5
    playTone(880.00, now + 0.05, 0.06, 0.08); // A5
    playTone(1109.73, now + 0.10, 0.18, 0.06); // C#6
  }

  playCoinSound() {
    if (!this.ctx || this.muted) return;
    this.resume();

    const now = this.ctx.currentTime;
    const playTone = (freq, startTime, duration, vol = 0.08) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(vol, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    playTone(987.77, now, 0.08, 0.06); // B5
    playTone(1318.51, now + 0.06, 0.20, 0.06); // E6
  }

  playHit() {
    if (!this.ctx || this.muted) return;
    this.resume();

    const now = this.ctx.currentTime;
    
    // Synthesize crash/impact sound
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sawtooth';
    
    // Pitch slides rapidly down
    osc.frequency.setValueAtTime(350, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);
    
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    
    osc.start(now);
    osc.stop(now + 0.25);

    // Add a low thud a split second later
    setTimeout(() => {
      if (this.muted) return;
      const thudOsc = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();
      
      thudOsc.connect(thudGain);
      thudGain.connect(this.ctx.destination);
      
      thudOsc.type = 'sine';
      thudOsc.frequency.setValueAtTime(80, this.ctx.currentTime);
      thudOsc.frequency.exponentialRampToValueAtTime(20, this.ctx.currentTime + 0.15);
      
      thudGain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      thudGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
      
      thudOsc.start(this.ctx.currentTime);
      thudOsc.stop(this.ctx.currentTime + 0.15);
    }, 50);
  }

  playDiamondChime() {
    if (!this.ctx || this.muted) return;
    this.resume();

    const now = this.ctx.currentTime;
    const playTone = (freq, startTime, duration, vol = 0.08, type = 'sine') => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(vol, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    // A beautiful crystal diamond-like arpeggio (C6 -> E6 -> G6 -> C7)
    playTone(1046.50, now, 0.06, 0.05, 'triangle'); // C6
    playTone(1318.51, now + 0.04, 0.06, 0.05, 'triangle'); // E6
    playTone(1567.98, now + 0.08, 0.06, 0.05, 'triangle'); // G6
    playTone(2093.00, now + 0.12, 0.25, 0.05, 'triangle'); // C7
  }

  playComboLevelUp() {
    if (!this.ctx || this.muted) return;
    this.resume();
    const now = this.ctx.currentTime;
    const playTone = (freq, startTime, duration, vol = 0.08) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(vol, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.start(startTime);
      osc.stop(startTime + duration);
    };
    playTone(523.25, now, 0.08, 0.08); // C5
    playTone(659.25, now + 0.06, 0.08, 0.08); // E5
    playTone(783.99, now + 0.12, 0.15, 0.08); // G5
  }

  playShieldCollect() {
    if (!this.ctx || this.muted) return;
    this.resume();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.3);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playMagnetCollect() {
    if (!this.ctx || this.muted) return;
    this.resume();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.linearRampToValueAtTime(800, now + 0.15);
    osc.frequency.linearRampToValueAtTime(400, now + 0.3);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playShieldPop() {
    if (!this.ctx || this.muted) return;
    this.resume();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.2);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playAchievementUnlock() {
    if (!this.ctx || this.muted) return;
    this.resume();
    const now = this.ctx.currentTime;
    const playTone = (freq, startTime, duration, vol = 0.08) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(vol, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.start(startTime);
      osc.stop(startTime + duration);
    };
    playTone(523.25, now, 0.08, 0.06); // C5
    playTone(659.25, now + 0.06, 0.08, 0.06); // E5
    playTone(783.99, now + 0.12, 0.08, 0.06); // G5
    playTone(1046.50, now + 0.18, 0.3, 0.05); // C6
  }
}

// Particle System for floating ambient spores and action effects
class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.spores = [];
    this.trails = [];
    this.splashes = [];
    this.insects = [];
    this.shockwaves = [];
    this.maxSpores = 30;
    this.maxInsects = 25;
  }

  init() {
    this.spores = [];
    this.trails = [];
    this.splashes = [];
    this.insects = [];
    this.shockwaves = [];
    // Initialize ambient background spores
    for (let i = 0; i < this.maxSpores; i++) {
      this.spores.push({
        x: Math.random() * this.canvas.clientWidth,
        y: Math.random() * this.canvas.clientHeight,
        size: 1 + Math.random() * 2.5,
        speedY: -0.2 - Math.random() * 0.6,
        speedX: -0.1 + Math.random() * 0.3,
        pulseSpeed: 0.02 + Math.random() * 0.03,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.4 ? 'rgba(0, 242, 195, ' : 'rgba(189, 0, 255, '
      });
    }

    // Initialize ambient scattering insects (glowflies)
    for (let i = 0; i < this.maxInsects; i++) {
      this.insects.push({
        x: Math.random() * this.canvas.clientWidth,
        y: Math.random() * this.canvas.clientHeight,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        baseVx: (Math.random() - 0.5) * 0.4,
        baseVy: (Math.random() - 0.5) * 0.4,
        size: 1.5 + Math.random() * 2.0,
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.03 + Math.random() * 0.04,
        color: 'rgba(200, 255, 120, ' // neon lime green/yellow glowfly
      });
    }
  }

  update(dt = 1.0, feverModeActive = false) {
    const speedMult = feverModeActive ? 2.5 : 1.0;
    // 1. Update Ambient background spores
    this.spores.forEach(s => {
      s.y += s.speedY * dt * speedMult;
      s.phase += s.pulseSpeed * dt * speedMult;
      s.x += (s.speedX * speedMult + Math.sin(s.phase) * 0.15) * dt;

      // Wrap-around
      if (s.y < -10) {
        s.y = this.canvas.clientHeight + 10;
        s.x = Math.random() * this.canvas.clientWidth;
      }
      if (s.x < -10) s.x = this.canvas.clientWidth + 10;
      if (s.x > this.canvas.clientWidth + 10) s.x = -10;
    });

    // 2. Update jump dust trails
    for (let i = this.trails.length - 1; i >= 0; i--) {
      const p = this.trails[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 0.04 * dt; // slight gravity
      p.size -= 0.05 * dt;
      p.alpha -= 0.02 * dt;

      if (p.alpha <= 0 || p.size <= 0) {
        this.trails.splice(i, 1);
      }
    }

    // 3. Update collision splash particles
    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const p = this.splashes[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.98, dt); // friction
      p.vy += 0.1 * dt; // gravity
      p.alpha -= 0.015 * dt;

      if (p.alpha <= 0) {
        this.splashes.splice(i, 1);
      }
    }

    // 4. Update ambient scattering insects
    this.insects.forEach(ins => {
      // Return towards base velocities (drag)
      ins.vx += (ins.baseVx - ins.vx) * 0.05 * dt;
      ins.vy += (ins.baseVy - ins.vy) * 0.05 * dt;

      // Bobbing noise
      ins.phase += ins.pulseSpeed * dt;
      const noiseX = Math.sin(ins.phase * 1.5) * 0.15;
      const noiseY = Math.cos(ins.phase) * 0.15;

      ins.x += (ins.vx + noiseX) * dt;
      ins.y += (ins.vy + noiseY) * dt;

      // Wrap-around
      if (ins.y < -10) {
        ins.y = this.canvas.clientHeight + 10;
        ins.x = Math.random() * this.canvas.clientWidth;
      }
      if (ins.y > this.canvas.clientHeight + 10) {
        ins.y = -10;
        ins.x = Math.random() * this.canvas.clientWidth;
      }
      if (ins.x < -10) ins.x = this.canvas.clientWidth + 10;
      if (ins.x > this.canvas.clientWidth + 10) ins.x = -10;
    });

    // Update shockwaves
    if (!this.shockwaves) this.shockwaves = [];
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radiusX += sw.expandSpeedX * dt;
      sw.radiusY += sw.expandSpeedY * dt;
      sw.alpha -= sw.decay * dt;
      if (sw.alpha <= 0) {
        this.shockwaves.splice(i, 1);
      }
    }
  }

  applyWindForce(px, py, radius, forceIntensity) {
    this.insects.forEach(ins => {
      const dx = ins.x - px;
      const dy = ins.y - py;
      const distSq = dx * dx + dy * dy;
      const radSq = radius * radius;
      if (distSq < radSq && distSq > 10) {
        const dist = Math.sqrt(distSq);
        // Force decays with distance
        const force = (1.0 - dist / radius) * forceIntensity;
        const dirX = dx / dist;
        const dirY = dy / dist;
        ins.vx += dirX * force;
        ins.vy += dirY * force;
      }
    });
  }

  spawnJumpTrail(x, y, color = '#00f2c3') {
    // Spawn dust under mushroom stem
    const count = 5 + Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i++) {
      this.trails.push({
        x: x + (Math.random() - 0.5) * 15,
        y: y + 15,
        size: 2 + Math.random() * 3,
        vx: (Math.random() - 0.5) * 1.5,
        vy: 1 + Math.random() * 2, // shoot downwards
        alpha: 0.8,
        color: color
      });
    }
  }

  spawnShockwave(x, y, color = '#00f2c3') {
    if (!this.shockwaves) this.shockwaves = [];
    this.shockwaves.push({
      x: x,
      y: y + 12, // center shockwave under mushroom body
      radiusX: 6,
      radiusY: 2,
      expandSpeedX: 3.8,
      expandSpeedY: 1.4,
      alpha: 0.85,
      decay: 0.04,
      color: color,
      lineWidth: 2.2,
      shadowBlur: 12
    });
  }

  spawnShieldPopParticles(x, y) {
    const count = 30;
    const colors = ['#00baff', '#00e5ff', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 4.5;
      this.splashes.push({
        x: x,
        y: y,
        size: 2 + Math.random() * 3,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1.0,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  spawnRainbowTrail(x, y) {
    const hue = (Date.now() / 10) % 360;
    const color = `hsla(${hue}, 100%, 60%, 1)`;
    const count = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < count; i++) {
      this.trails.push({
        x: x - 10 + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        size: 3 + Math.random() * 3,
        vx: -1.5 - Math.random() * 1.5,
        vy: (Math.random() - 0.5) * 1.0,
        alpha: 0.8,
        color: color
      });
    }
  }

  spawnCollisionSplash(x, y) {
    // 20% less visual particles (from 25-35 down to 20-27)
    const count = 20 + Math.floor(Math.random() * 8);
    const colors = ['#ff3c69', '#00f2c3', '#ffffff', '#bd00ff'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 5;
      this.splashes.push({
        x: x,
        y: y,
        size: 2 + Math.random() * 4,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1, // slight upward bias
        alpha: 1.0,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  drawAmbient(ctx) {
    ctx.save();
    this.spores.forEach(s => {
      const alpha = 0.2 + (Math.sin(s.phase) * 0.15) + 0.15; // pulse opacity
      ctx.fillStyle = s.color + alpha + ')';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw ambient scattering insects (glowflies)
    this.insects.forEach(ins => {
      const alpha = 0.45 + (Math.sin(ins.phase * 2.5) * 0.25); // pulsing opacity
      
      // Outer soft glow matching bug color
      const glowGrad = ctx.createRadialGradient(
        ins.x, ins.y, 0,
        ins.x, ins.y, ins.size * 3.5
      );
      glowGrad.addColorStop(0, ins.color + alpha + ')');
      glowGrad.addColorStop(1, ins.color + '0)');
      
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(ins.x, ins.y, ins.size * 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Glowing core (white)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ins.x, ins.y, ins.size * 0.6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  drawEffects(ctx) {
    ctx.save();
    
    // Draw Jump Trail
    this.trails.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Splashes
    this.splashes.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Shockwaves
    if (this.shockwaves) {
      this.shockwaves.forEach(sw => {
        ctx.save();
        ctx.globalAlpha = sw.alpha;
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = sw.lineWidth;
        ctx.shadowBlur = sw.shadowBlur;
        ctx.shadowColor = sw.color;
        
        ctx.beginPath();
        ctx.ellipse(sw.x, sw.y, sw.radiusX, sw.radiusY, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
    }

    ctx.restore();
  }
}

// Parallax scrolling background manager
class ParallaxBackground {
  constructor(canvas) {
    this.canvas = canvas;
    this.layers = [];
    this.activeThemeColors = null;
    this.baseThemeName = 'classic';
    this.allThemeColors = null;
    this.colorProgress = 0.0;

    this.themeProgressions = {
      classic: ['classic', 'biolume', 'purple'],
      glowfly: ['glowfly', 'amber', 'red'],
      amber: ['amber', 'orange', 'red'],
      ice: ['ice', 'biolume', 'purple'],
      purple: ['purple', 'crimson', 'biolume'],
      red: ['red', 'crimson', 'purple'],
      orange: ['orange', 'red', 'crimson'],
      green: ['green', 'biolume', 'ice'],
      crimson: ['crimson', 'purple', 'biolume'],
      biolume: ['biolume', 'ice', 'purple']
    };

    // Level 2 custom background image (forest_bg.png) - shown from score 20 to 40
    this.bg2Image = new Image();
    this.bg2Image.src = 'forest_bg.png';
    this.bg2Loaded = false;
    this.bg2Image.onload = () => {
      this.bg2Loaded = true;
    };
    this.bg2Opacity = 0.0;
    this.bg2Scroll = 0;

    // Level 3 custom background image (forest_bg2.png) - shown from score 40 onwards
    this.bg3Image = new Image();
    this.bg3Image.src = 'forest_bg2.png';
    this.bg3Loaded = false;
    this.bg3Image.onload = () => {
      this.bg3Loaded = true;
    };
    this.bg3Opacity = 0.0;
    this.bg3Scroll = 0;
  }

  setTheme(themeColors, themeName, allThemeColors) {
    this.baseThemeName = themeName || 'classic';
    this.allThemeColors = allThemeColors;
    this.activeThemeColors = JSON.parse(JSON.stringify(themeColors));
    this.bg2Tinted = false;
    this.bg3Tinted = false;
  }

  init(obstaclesPassed = 0) {
    this.bg2Opacity = (obstaclesPassed >= 15 && obstaclesPassed < 30) ? 1.0 : 0.0;
    this.bg2Scroll = 0;
    this.bg3Opacity = (obstaclesPassed >= 30) ? 1.0 : 0.0;
    this.bg3Scroll = 0;
    this.colorProgress = (obstaclesPassed < 15) ? 0.0 : (obstaclesPassed < 30 ? 1.0 : 2.0);
    this.layers = [
      // Layer 0: Sky with static twinkling stars
      {
        scrollVal: 0,
        speedFactor: 0,
        draw: (ctx) => this.drawSky(ctx)
      },
      // Layer 1: Slower silhouettes (Far canopy)
      {
        scrollVal: 0,
        speedFactor: 0.12,
        draw: (ctx, scroll) => this.drawFarForest(ctx, scroll)
      },
      // Layer 2: Medium speed silhouettes (Mid canopy)
      {
        scrollVal: 0,
        speedFactor: 0.35,
        draw: (ctx, scroll) => this.drawMidForest(ctx, scroll)
      }
    ];

    // Initialize stars
    this.stars = [];
    for (let i = 0; i < 40; i++) {
      this.stars.push({
        x: Math.random() * this.canvas.clientWidth,
        y: Math.random() * (this.canvas.clientHeight * 0.65),
        size: 0.5 + Math.random() * 1.5,
        twinkleSpeed: 0.01 + Math.random() * 0.02,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  update(baseSpeed, obstaclesPassed = 0, dt = 1.0, feverModeActive = false) {
    this.feverModeActive = feverModeActive;
    this.layers.forEach(layer => {
      const activeSpeed = feverModeActive ? baseSpeed * 2.0 : baseSpeed;
      layer.scrollVal = (layer.scrollVal + activeSpeed * layer.speedFactor * dt) % this.canvas.clientWidth;
    });

    const speedMult = feverModeActive ? 4.0 : 1.0;
    // Twinkle stars
    this.stars.forEach(star => {
      star.phase += star.twinkleSpeed * dt * speedMult;
      
      if (feverModeActive) {
        // Scroll stars left quickly to simulate warp speed (normally they are static)
        star.x -= 15 * dt;
        if (star.x < -40) {
          star.x = this.canvas.clientWidth + 40;
          star.y = Math.random() * (this.canvas.clientHeight * 0.65);
        }
      }
    });

    // Handle progressive background transitions:
    // - Default background: 0 to 15 passed obstacles (both opacities are 0.0)
    // - Second background: 15 to 30 passed obstacles (bg2Opacity transitions to 1.0)
    // - Third background: 30+ passed obstacles (bg3Opacity transitions to 1.0)
    const targetBg2Opacity = (obstaclesPassed >= 15 && obstaclesPassed < 30) ? 1.0 : 0.0;
    const targetBg3Opacity = (obstaclesPassed >= 30) ? 1.0 : 0.0;

    // Smooth transition for second background
    if (this.bg2Opacity < targetBg2Opacity) {
      this.bg2Opacity = Math.min(targetBg2Opacity, this.bg2Opacity + 0.025 * dt);
    } else if (this.bg2Opacity > targetBg2Opacity) {
      this.bg2Opacity = Math.max(targetBg2Opacity, this.bg2Opacity - 0.025 * dt);
    }

    // Smooth transition for third background
    if (this.bg3Opacity < targetBg3Opacity) {
      this.bg3Opacity = Math.min(targetBg3Opacity, this.bg3Opacity + 0.025 * dt);
    } else if (this.bg3Opacity > targetBg3Opacity) {
      this.bg3Opacity = Math.max(targetBg3Opacity, this.bg3Opacity - 0.025 * dt);
    }

    // Smooth color progression shifting
    const targetProgress = (obstaclesPassed < 15) ? 0.0 : (obstaclesPassed < 30 ? 1.0 : 2.0);
    if (this.colorProgress < targetProgress) {
      this.colorProgress = Math.min(targetProgress, this.colorProgress + 0.015 * dt);
    } else if (this.colorProgress > targetProgress) {
      this.colorProgress = Math.max(targetProgress, this.colorProgress - 0.015 * dt);
    }

    const interpolateColor = (hex1, hex2, factor) => {
      if (!hex1 || !hex2) return hex1 || hex2;
      if (hex1.startsWith('rgba') || hex2.startsWith('rgba')) {
        const parseRgba = (rgbaStr) => {
          const matches = rgbaStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
          if (matches) {
            return [parseInt(matches[1]), parseInt(matches[2]), parseInt(matches[3]), parseFloat(matches[4] !== undefined ? matches[4] : 1.0)];
          }
          return [0, 242, 195, 0.45];
        };
        const [r1, g1, b1, a1] = parseRgba(hex1);
        const [r2, g2, b2, a2] = parseRgba(hex2);
        const r = Math.round(r1 + (r2 - r1) * factor);
        const g = Math.round(g1 + (g2 - g1) * factor);
        const b = Math.round(b1 + (b2 - b1) * factor);
        const a = a1 + (a2 - a1) * factor;
        return `rgba(${r}, ${g}, ${b}, ${a})`;
      }
      
      const r1 = parseInt(hex1.slice(1, 3), 16);
      const g1 = parseInt(hex1.slice(3, 5), 16);
      const b1 = parseInt(hex1.slice(5, 7), 16);
      const r2 = parseInt(hex2.slice(1, 3), 16);
      const g2 = parseInt(hex2.slice(3, 5), 16);
      const b2 = parseInt(hex2.slice(5, 7), 16);
      
      const r = Math.round(r1 + (r2 - r1) * factor);
      const g = Math.round(g1 + (g2 - g1) * factor);
      const b = Math.round(b1 + (b2 - b1) * factor);
      
      const rHex = r.toString(16).padStart(2, '0');
      const gHex = g.toString(16).padStart(2, '0');
      const bHex = b.toString(16).padStart(2, '0');
      return `#${rHex}${gHex}${bHex}`;
    };

    if (this.allThemeColors) {
      const prog = this.themeProgressions[this.baseThemeName] || ['classic', 'classic', 'classic'];
      const themeName1 = prog[0];
      const themeName2 = prog[1] || prog[0];
      const themeName3 = prog[2] || themeName2;

      const theme1 = this.allThemeColors[themeName1];
      const theme2 = this.allThemeColors[themeName2];
      const theme3 = this.allThemeColors[themeName3];

      if (theme1 && theme2 && theme3) {
        const startTheme = this.colorProgress <= 1.0 ? theme1 : theme2;
        const endTheme = this.colorProgress <= 1.0 ? theme2 : theme3;
        const factor = this.colorProgress <= 1.0 ? this.colorProgress : this.colorProgress - 1.0;

        const keys = ['sky0', 'sky1', 'sky2', 'farSilhouette', 'midSilhouette', 'moss', 'vein'];
        keys.forEach(key => {
          if (startTheme[key] && endTheme[key]) {
            const newColor = interpolateColor(startTheme[key], endTheme[key], factor);
            if (this.activeThemeColors[key] !== newColor) {
              this.activeThemeColors[key] = newColor;
              if (key === 'moss' || key === 'vein') {
                this.bg2Tinted = false;
                this.bg3Tinted = false;
              }
            }
          }
        });
      }
    }

    // Update scroll offsets for parallax effect
    if (this.bg2Loaded) {
      const scale = this.canvas.clientHeight / this.bg2Image.height;
      const drawWidth = this.bg2Image.width * scale;
      this.bg2Scroll = (this.bg2Scroll + baseSpeed * 0.7 * dt) % drawWidth;
    }
    if (this.bg3Loaded) {
      const scale = this.canvas.clientHeight / this.bg3Image.height;
      const drawWidth = this.bg3Image.width * scale;
      this.bg3Scroll = (this.bg3Scroll + baseSpeed * 0.7 * dt) % drawWidth;
    }
  }

  drawSky(ctx) {
    // Dark moody background sky gradient
    const colors = this.activeThemeColors || { sky0: '#020504', sky1: '#05100e', sky2: '#020706' };
    const grad = ctx.createLinearGradient(0, 0, 0, this.canvas.clientHeight);
    grad.addColorStop(0, colors.sky0);
    grad.addColorStop(0.5, colors.sky1);
    grad.addColorStop(1, colors.sky2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.canvas.clientWidth, this.canvas.clientHeight);

    // Draw twinkling stars
    ctx.save();
    this.stars.forEach(star => {
      const alpha = 0.2 + (Math.sin(star.phase) * 0.6) + 0.4;
      
      if (this.feverModeActive) {
        // Draw star as a horizontal warp/streak line
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.7})`;
        ctx.lineWidth = star.size * 0.8;
        ctx.beginPath();
        ctx.moveTo(star.x, star.y);
        ctx.lineTo(star.x + star.size * 14, star.y); // Streak to the right
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  }

  drawFarForest(ctx, scroll) {
    ctx.save();
    const colors = this.activeThemeColors || { farSilhouette: '#061311' };
    ctx.fillStyle = colors.farSilhouette; // Far canopy silhouette
    
    // Draw repeating forest line using bezier waves to look like large tree layers
    const drawSilhouettes = (offset) => {
      ctx.beginPath();
      ctx.moveTo(offset, this.canvas.clientHeight);
      ctx.lineTo(offset, this.canvas.clientHeight * 0.45);
      
      let x = offset;
      const width = this.canvas.clientWidth;
      const step = 80;
      
      while (x < offset + width + step) {
        ctx.quadraticCurveTo(
          x + step/2, this.canvas.clientHeight * 0.4 - (x % 3 === 0 ? 15 : 5),
          x + step, this.canvas.clientHeight * 0.45
        );
        x += step;
      }
      ctx.lineTo(offset + width + step, this.canvas.clientHeight);
      ctx.closePath();
      ctx.fill();
    };

    // Draw double to allow looping scroll
    drawSilhouettes(-scroll);
    drawSilhouettes(-scroll + this.canvas.clientWidth);
    ctx.restore();
  }

  drawMidForest(ctx, scroll) {
    ctx.save();
    const colors = this.activeThemeColors || { midSilhouette: '#091c18' };
    ctx.fillStyle = colors.midSilhouette; // Mid canopy silhouette
    
    const drawSilhouettes = (offset) => {
      ctx.beginPath();
      ctx.moveTo(offset, this.canvas.clientHeight);
      ctx.lineTo(offset, this.canvas.clientHeight * 0.55);
      
      let x = offset;
      const width = this.canvas.clientWidth;
      const step = 60;
      
      // Jagged/pointed forest peaks (resembling conifers or glowing crystal tips)
      while (x < offset + width + step) {
        ctx.lineTo(x + step * 0.3, this.canvas.clientHeight * 0.5);
        ctx.lineTo(x + step * 0.5, this.canvas.clientHeight * 0.46); // tree top
        ctx.lineTo(x + step * 0.7, this.canvas.clientHeight * 0.5);
        ctx.lineTo(x + step, this.canvas.clientHeight * 0.55);
        x += step;
      }
      
      ctx.lineTo(offset + width + step, this.canvas.clientHeight);
      ctx.closePath();
      ctx.fill();
    };

    drawSilhouettes(-scroll);
    drawSilhouettes(-scroll + this.canvas.clientWidth);
    ctx.restore();
  }

  drawLayer(ctx, index) {
    if (this.layers[index]) {
      this.layers[index].draw(ctx, this.layers[index].scrollVal);
    }
  }

  drawLevel2(ctx) {
    const clientWidth = this.canvas.clientWidth;
    const clientHeight = this.canvas.clientHeight;

    // Draw second background if visible
    if (this.bg2Opacity > 0 && this.bg2Loaded) {
      const scale = clientHeight / this.bg2Image.height;
      const drawWidth = Math.ceil(this.bg2Image.width * scale);
      const drawHeight = clientHeight;

      if (!this.bg2Tinted || !this.tintedBg2Canvas || this.tintedBg2Canvas.width !== drawWidth || this.tintedBg2Canvas.height !== drawHeight) {
        this.tintedBg2Canvas = document.createElement('canvas');
        this.tintedBg2Canvas.width = drawWidth;
        this.tintedBg2Canvas.height = drawHeight;
        const tempCtx = this.tintedBg2Canvas.getContext('2d');
        tempCtx.drawImage(this.bg2Image, 0, 0, drawWidth, drawHeight);
        
        // Remove solid black background pixels to make it transparent
        try {
          const imgData = tempCtx.getImageData(0, 0, drawWidth, drawHeight);
          const data = imgData.data;
          for (let i = 0; i < data.length; i += 4) {
            if (data[i] < 18 && data[i+1] < 18 && data[i+2] < 18) {
              data[i+3] = 0; // Set opacity to 0
            }
          }
          tempCtx.putImageData(imgData, 0, 0);
        } catch (e) {
          console.warn("Failed to clear background image sky pixels:", e);
        }

        // Darken the forest image to blend into the night background (no color tinting)
        tempCtx.globalCompositeOperation = 'source-atop';
        tempCtx.fillStyle = '#000000';
        tempCtx.globalAlpha = 0.58; // 58% black overlay to dim it down
        tempCtx.fillRect(0, 0, drawWidth, drawHeight);
        
        this.bg2Tinted = true;
      }

      ctx.save();
      ctx.globalAlpha = this.bg2Opacity;
      let x = -this.bg2Scroll;
      while (x < clientWidth) {
        ctx.drawImage(this.tintedBg2Canvas, x, 0, drawWidth, drawHeight);
        x += drawWidth;
      }
      ctx.restore();
    }

    // Draw third background if visible
    if (this.bg3Opacity > 0 && this.bg3Loaded) {
      const scale = clientHeight / this.bg3Image.height;
      const drawWidth = Math.ceil(this.bg3Image.width * scale);
      const drawHeight = clientHeight;

      if (!this.bg3Tinted || !this.tintedBg3Canvas || this.tintedBg3Canvas.width !== drawWidth || this.tintedBg3Canvas.height !== drawHeight) {
        this.tintedBg3Canvas = document.createElement('canvas');
        this.tintedBg3Canvas.width = drawWidth;
        this.tintedBg3Canvas.height = drawHeight;
        const tempCtx = this.tintedBg3Canvas.getContext('2d');
        tempCtx.drawImage(this.bg3Image, 0, 0, drawWidth, drawHeight);
        
        // Remove solid black background pixels to make it transparent
        try {
          const imgData = tempCtx.getImageData(0, 0, drawWidth, drawHeight);
          const data = imgData.data;
          for (let i = 0; i < data.length; i += 4) {
            if (data[i] < 18 && data[i+1] < 18 && data[i+2] < 18) {
              data[i+3] = 0; // Set opacity to 0
            }
          }
          tempCtx.putImageData(imgData, 0, 0);
        } catch (e) {
          console.warn("Failed to clear background image sky pixels:", e);
        }

        // Darken the forest image to blend into the night background (no color tinting)
        tempCtx.globalCompositeOperation = 'source-atop';
        tempCtx.fillStyle = '#000000';
        tempCtx.globalAlpha = 0.58; // 58% black overlay to dim it down
        tempCtx.fillRect(0, 0, drawWidth, drawHeight);
        
        this.bg3Tinted = true;
      }

      ctx.save();
      ctx.globalAlpha = this.bg3Opacity;
      let x = -this.bg3Scroll;
      while (x < clientWidth) {
        ctx.drawImage(this.tintedBg3Canvas, x, 0, drawWidth, drawHeight);
        x += drawWidth;
      }
      ctx.restore();
    }
  }
}

// Player Mushroom Class
class Player {
  constructor(canvas) {
    this.canvas = canvas;
    this.reset();
  }

  reset() {
    this.radius = 18; // Bounding circle radius
    this.x = this.canvas.clientWidth * 0.28; // Standard flappy bird starting X
    this.y = this.canvas.clientHeight * 0.45;
    this.vy = 0;
    
    // Physics parameters (restored to original natural snappy values)
    this.gravity = 0.38;
    this.jumpForce = -6.5;
    this.terminalVelocity = 9.0;
    
    // Animation properties
    this.rotation = 0;
    this.squishX = 1.0;
    this.squishY = 1.0;
    this.glowPulse = 0;
    this.eyesStatus = 'normal'; // 'normal', 'up', 'down', 'dead'
  }

  jump(particles, audioSystem, trailColor = '#e02476') {
    this.vy = this.jumpForce;
    
    // Trigger squish/stretch jump animation
    this.squishX = 0.78;
    this.squishY = 1.25;
    this.eyesStatus = 'up';
    
    // Trigger sound and trail
    audioSystem.playJump();
    particles.spawnJumpTrail(this.x, this.y, trailColor);

    // Apply wind force vectors generated by flaps
    particles.applyWindForce(this.x, this.y, 120, 7.5);
  }

  update(dt = 1.0) {
    // Apply gravity
    this.vy += this.gravity * dt;
    if (this.vy > this.terminalVelocity) {
      this.vy = this.terminalVelocity;
    }

    this.y += this.vy * dt;
    
    // Rotational physics: tilt depending on vertical velocity
    // Tilts up slightly when rising, tilts down heavily when falling
    const targetRot = this.vy * 0.06;
    this.rotation += (targetRot - this.rotation) * (1.0 - Math.pow(1.0 - 0.15, dt));
    
    // Constrain rotation to reasonable angles (-25 deg to +50 deg)
    const minRot = -25 * Math.PI / 180;
    const maxRot = 55 * Math.PI / 180;
    if (this.rotation < minRot) this.rotation = minRot;
    if (this.rotation > maxRot) this.rotation = maxRot;

    // Reset squish values slowly back to 1.0
    this.squishX += (1.0 - this.xScaleToUse()) * (1.0 - Math.pow(1.0 - 0.08, dt));
    this.squishY += (1.0 - this.yScaleToUse()) * (1.0 - Math.pow(1.0 - 0.08, dt));

    // Adjust eyes based on velocity
    if (this.eyesStatus !== 'dead') {
      if (this.vy < -1) {
        this.eyesStatus = 'up';
      } else if (this.vy > 2.5) {
        this.eyesStatus = 'down';
      } else {
        this.eyesStatus = 'normal';
      }
    }

    // Spore glow oscillation
    this.glowPulse += 0.05 * dt;
  }

  updateIdle(dt = 1.0) {
    // Spore glow oscillation
    this.glowPulse += 0.05 * dt;
    
    // Gentle hovering motion up and down
    this.y = this.canvas.clientHeight * 0.36 + Math.sin(this.glowPulse) * 5;
    
    // Center horizontally under the "SPORE FLIGHT" sign on start overlay
    this.x = this.canvas.clientWidth / 2;
    
    this.vy = 0;
    this.rotation = 0;
    this.squishX = 1.0;
    this.squishY = 1.0;
    this.eyesStatus = 'normal';
  }

  // Animation scaling accessors
  xScaleToUse() { return this.squishX; }
  yScaleToUse() { return this.squishY; }

  hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // Draw the Mushroom Player dynamically
  draw(ctx, isInvulnerable = false, colors = null, comboMultiplier = 1, shieldActive = false, magnetActive = false) {
    if (!colors) {
      colors = {
        capLight: '#ff5e9c',
        capMain: '#e02476',
        capDark: '#7a053c',
        glow: '#e02476',
        spots: '#00f2c3'
      };
    }
    ctx.save();
    
    if (isInvulnerable) {
      const flicker = Math.floor(Date.now() / 80) % 2 === 0;
      if (flicker) {
        ctx.globalAlpha = 0.25;
      }
    }
    
    // Translate and rotate around the mushroom's center
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.scale(this.squishX, this.squishY);

    // Draw bioluminescent ground glow behind the mushroom
    let glowColor = colors.glow;
    let glowAlpha = 0.25;
    if (comboMultiplier === 5) {
      glowColor = '#ffd700'; // Gold glow
      glowAlpha = 0.5; // Stronger glow
    }
    const glowRad = (comboMultiplier === 5 ? 28 : 20) + Math.sin(this.glowPulse) * 4;
    const glowGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, glowRad);
    glowGrad.addColorStop(0, this.hexToRgba(glowColor, glowAlpha));
    glowGrad.addColorStop(1, this.hexToRgba(glowColor, 0));
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, glowRad, 0, Math.PI * 2);
    ctx.fill();

    // 1. Draw Stem
    ctx.fillStyle = '#f9f5eb'; // Cream white
    ctx.beginPath();
    ctx.roundRect(-8, -4, 16, 26, 8); // roundRect is Baseline 2023
    ctx.fill();

    // Stem bottom shading
    const stemShade = ctx.createLinearGradient(0, 10, 0, 22);
    stemShade.addColorStop(0, 'rgba(213, 207, 192, 0)');
    stemShade.addColorStop(1, 'rgba(213, 207, 192, 0.7)');
    ctx.fillStyle = stemShade;
    ctx.beginPath();
    ctx.roundRect(-8, -4, 16, 26, 8);
    ctx.fill();

    // 2. Draw Cap (The mushroom cap)
    ctx.save();
    ctx.shadowBlur = (comboMultiplier === 5 ? 24 : 12) + Math.sin(this.glowPulse) * 4;
    ctx.shadowColor = comboMultiplier === 5 ? '#ffd700' : colors.glow;

    const capGrad = ctx.createRadialGradient(-6, -16, 5, 0, -10, 28);
    capGrad.addColorStop(0, colors.capLight);
    capGrad.addColorStop(0.7, colors.capMain);
    capGrad.addColorStop(1, colors.capDark);
    
    ctx.fillStyle = capGrad;
    ctx.beginPath();
    // Cap path: flat rounded bottom, domed top
    ctx.moveTo(-22, -4);
    ctx.quadraticCurveTo(-22, -26, 0, -26);
    ctx.quadraticCurveTo(22, -26, 22, -4);
    ctx.quadraticCurveTo(18, 0, 0, 0);
    ctx.quadraticCurveTo(-18, 0, -22, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3. Draw Bioluminescent Spots on the Cap
    ctx.fillStyle = colors.spots;
    ctx.save();
    ctx.shadowBlur = 6;
    ctx.shadowColor = colors.spots;
    
    // Draw spots (only 2 spots: one larger left, one smaller right, as requested)
    ctx.beginPath();
    ctx.arc(-6, -14, 4.2, 0, Math.PI * 2); // Left spot
    ctx.arc(6, -10, 2.8, 0, Math.PI * 2);  // Right spot
    ctx.fill();
    ctx.restore();

    // 4. Draw Cute Face (only 2 small black oval eyes, no mouth/cheeks, as requested)
    ctx.fillStyle = '#051210';
    ctx.beginPath();
    ctx.ellipse(-5, 6, 1.3, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(5, 6, 1.3, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (shieldActive) {
      // Draw bubble shield around player (centered at 0, 0 in local space)
      ctx.save();
      ctx.shadowBlur = 12 + Math.sin(this.glowPulse * 1.5) * 4;
      ctx.shadowColor = '#00baff';
      ctx.strokeStyle = 'rgba(0, 186, 255, 0.8)';
      ctx.lineWidth = 2.5;
      
      const shieldGrad = ctx.createRadialGradient(0, 0, 18, 0, 0, 28);
      shieldGrad.addColorStop(0, 'rgba(0, 186, 255, 0)');
      shieldGrad.addColorStop(0.85, 'rgba(0, 186, 255, 0.05)');
      shieldGrad.addColorStop(1, 'rgba(0, 186, 255, 0.25)');
      ctx.fillStyle = shieldGrad;
      
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (magnetActive) {
      // Draw magnetic field ripple ring around player (centered at 0, 0)
      ctx.save();
      const rippleRadius = 24 + ((Date.now() / 15) % 16);
      const rippleAlpha = 0.5 - (rippleRadius - 24) / 16;
      ctx.strokeStyle = `rgba(0, 229, 255, ${rippleAlpha})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, rippleRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }
}

// Obstacle (Forest Roots) Class
class RootObstacle {
  constructor(canvas, xVal, lastCenter = null, score = 0, obstacleCount = 0, levelConfig = null, themeColors = null) {
    this.canvas = canvas;
    this.x = xVal;
    this.width = 65;

    // Set level configurations
    this.obstacleType = (levelConfig && levelConfig.obstacleType) ? levelConfig.obstacleType : 'standard';
    this.pulsing = levelConfig ? !!levelConfig.pulsing : false;
    this.horizontalSlide = levelConfig ? !!levelConfig.horizontalSlide : false;
    this.widthPulsing = levelConfig ? !!levelConfig.widthPulsing : false;
    this.widthOffset = 0;
    
    // Custom Level 1: Alternating pathways
    if (levelConfig && levelConfig.obstacleType === 'alternate') {
      this.obstacleType = (obstacleCount % 2 === 0) ? 'top_only' : 'bottom_only';
    }

    this.theme = (levelConfig && levelConfig.theme) ? levelConfig.theme : 'classic';
    this.themeColors = themeColors;
    if (!this.themeColors) {
      this.themeColors = {
        classic: {
          base0: '#0a1d1a',
          base4: '#13352f',
          base8: '#0b201c',
          base10: '#050f0d',
          vein: 'rgba(0, 242, 195, 0.45)',
          moss: '#00f2c3'
        }
      };
    }

    // Gap settings
    if (levelConfig) {
      if (levelConfig.name === 'ENDLESS MODE') {
        this.gapMin = 135;
        this.gapMax = 175;
        this.gap = Math.max(135, 175 - Math.min(40, score * 1.5));
      } else {
        this.gapMin = levelConfig.gapMin;
        this.gapMax = levelConfig.gapMax || levelConfig.gapMin;
        this.gap = this.pulsing ? (this.gapMin + this.gapMax) / 2 : levelConfig.gapMin;
      }
    } else {
      this.gapMin = 135;
      this.gapMax = 175;
      this.gap = Math.max(135, 175 - Math.min(40, score * 1.5));
    }
    
    // Pulse movement properties
    this.pulsePhase = Math.random() * Math.PI * 2;
    this.pulseSpeed = 0.04;

    // Horizontal sliding properties
    this.slidePhase = Math.random() * Math.PI * 2;
    this.slideSpeed = 0.035;
    this.xOffset = 0;

    // Vertical movement properties
    if (levelConfig) {
      this.isMoving = !!levelConfig.isMoving;
      this.moveSpeed = levelConfig.moveSpeed || 1.0;
      this.moveDirection = Math.random() < 0.5 ? 1 : -1;
    } else {
      this.isMoving = score >= 10 && Math.random() < Math.min(0.8, (score - 5) * 0.05);
      this.moveSpeed = 0.5 + Math.min(1.5, (score - 10) * 0.04);
      this.moveDirection = Math.random() < 0.5 ? 1 : -1;
    }

    const isLevel7Plus = levelConfig && (
      levelConfig.name === 'WINDING CANOPY TUNNEL' ||
      levelConfig.name === 'MAZE OF VINES' ||
      levelConfig.name === 'BIOLUME STORM'
    );

    this.useSineWaveMoving = isLevel7Plus;
    if (this.useSineWaveMoving) {
      this.sineBaseCenter = 0; // Will be set after gapCenter is finalized below
      this.sinePhase = Math.random() * Math.PI * 2;
      this.sineSpeed = 0.025 + Math.random() * 0.015;
      this.sineAmplitude = 55 + Math.random() * 25;
    }


    this.minCenter = this.canvas.clientHeight * 0.22;
    this.maxCenter = this.canvas.clientHeight * 0.65;
    
    if (levelConfig && levelConfig.isTunnel) {
      // Tunnel waves up and down smoothly like a roller coaster
      const waveFreq = 0.55;
      const centerY = this.canvas.clientHeight * 0.43;
      const amplitude = this.canvas.clientHeight * 0.18;
      this.gapCenter = centerY + Math.sin(obstacleCount * waveFreq) * amplitude;
    } else if (levelConfig && levelConfig.staggered) {
      if (obstacleCount % 2 === 0) {
        this.gapCenter = this.canvas.clientHeight * 0.26;
      } else {
        this.gapCenter = this.canvas.clientHeight * 0.61;
      }
    } else {
      if (lastCenter !== null) {
        const maxStep = 130;
        const targetMin = Math.max(this.minCenter, lastCenter - maxStep);
        const targetMax = Math.min(this.maxCenter, lastCenter + maxStep);
        this.gapCenter = targetMin + Math.random() * (targetMax - targetMin);
      } else {
        this.gapCenter = this.minCenter + Math.random() * (this.maxCenter - this.minCenter);
      }
    }

    if (this.useSineWaveMoving) {
      this.sineBaseCenter = this.gapCenter;
    }

    this.passed = false;
    this.veinPhase = Math.random() * Math.PI * 2;

    // Diamond spawn check: starts at 20th obstacle and spawns every 10th obstacle (20, 30, 40, etc.)
    this.hasDiamond = obstacleCount >= 20 && (obstacleCount - 20) % 10 === 0;
    this.diamondCollected = false;

    // Spore Coin and Powerup properties
    this.hasCoin = false;
    this.hasShield = false;
    this.hasMagnet = false;
    this.coinCollected = false;

    // Coins are scattered randomly on screen (35% spawn chance)
    if (!this.hasDiamond && Math.random() < 0.35) {
      this.hasCoin = true;
    }

    // Shields and magnets spawn in the gap (8% chance)
    if (!this.hasDiamond && !this.hasCoin && Math.random() < 0.08) {
      if (Math.random() < 0.70) {
        this.hasShield = true;
      } else {
        this.hasMagnet = true;
      }
    }

    this.coinRadius = 9;
    this.coinAngle = Math.random() * Math.PI * 2;
    this.coinsList = [];

    if (this.hasCoin) {
      const isCluster = Math.random() < 0.30; // 30% chance for cluster
      const minSafeY = 90;
      const maxSafeY = this.canvas.clientHeight - 140;
      const spawnDistance = (levelConfig && levelConfig.spawnDistance) ? levelConfig.spawnDistance : 290;
      
      if (isCluster) {
        const count = Math.random() < 0.5 ? 3 : 4;
        
        // Midpoint of open space between obstacles
        const spacing = 38;
        const midX = (this.width + spawnDistance) / 2;
        const baseXOffset = midX - ((count - 1) / 2) * spacing;
        
        // Center the cluster vertically around the gap center of the obstacle
        const isPeak = Math.random() < 0.7; // 70% chance of a peak (arch), 30% chance of a valley (U-shape)
        const maxHOffset = (count - 1) / 2;
        const heightScale = 22; // peak height of the curve
        
        for (let i = 0; i < count; i++) {
          const hOffset = i - maxHOffset;
          const curveOffset = (maxHOffset * maxHOffset - hOffset * hOffset) * heightScale;
          const finalY = isPeak ? (this.gapCenter - curveOffset) : (this.gapCenter + curveOffset);
          
          // Clamp finalY to safety bounds
          const clampedY = Math.max(minSafeY, Math.min(maxSafeY, finalY));
          
          this.coinsList.push({
            xOffset: baseXOffset + i * spacing,
            y: clampedY,
            collected: false,
            angle: Math.random() * Math.PI * 2,
            magnetVx: 0,
            magnetVy: 0
          });
        }
      } else {
        // Single coin: center it horizontally in the open space, and keep its height close to the gap
        const midX = (this.width + spawnDistance) / 2;
        const baseXOffset = midX + (Math.random() * 2 - 1) * 30; // centered with small jitter
        const coinYOffset = (Math.random() * 2 - 1) * 50; // within +/- 50px of the gap center
        const finalY = Math.max(minSafeY, Math.min(maxSafeY, this.gapCenter + coinYOffset));
        
        this.coinsList.push({
          xOffset: baseXOffset,
          y: finalY,
          collected: false,
          angle: Math.random() * Math.PI * 2,
          magnetVx: 0,
          magnetVy: 0
        });
      }
    } else {
      // Shields, magnets, or diamonds inside the gap
      this.coinXOffset = 177.5;
      const sign = Math.random() < 0.5 ? 1 : -1;
      this.coinYOffset = sign * (35 + Math.random() * 15);
      
      const minSafeY = 60;
      const maxSafeY = this.canvas.clientHeight - 130;
      this.coinY = Math.max(minSafeY, Math.min(maxSafeY, this.gapCenter + this.coinYOffset));
      this.coinYOffset = this.coinY - this.gapCenter;
    }

    // Magnet velocities
    this.magnetVx = 0;
    this.magnetVy = 0;

    // Glowfly Swarm properties for Level 1
    this.hasGlowflySwarm = (levelConfig && levelConfig.name === 'GLOWFLY VALE');
    if (this.hasGlowflySwarm) {
      this.glowflyBobPhase = Math.random() * Math.PI * 2;
      this.glowflyBobSpeed = 0.05;
      
      const ch = this.canvas.clientHeight || 580;
      const gy = ch - 85; // groundY estimate
      
      if (this.obstacleType === 'top_only') {
        // Swarm is in the bottom area
        this.glowflyY = gy - 130 - Math.random() * 40;
      } else {
        // Swarm is in the top area
        this.glowflyY = 130 + Math.random() * 40;
      }
      this.glowflyYOffset = 0;
      this.glowflyRadius = 13;
    }

    this.nearMissTriggered = false;
  }

  update(speed, dt = 1.0) {
    this.x -= speed * dt;
    this.veinPhase += 0.03 * dt;

    // Update pulsing gap
    if (this.pulsing) {
      this.pulsePhase += this.pulseSpeed * dt;
      const halfDiff = (this.gapMax - this.gapMin) / 2;
      const avgGap = (this.gapMax + this.gapMin) / 2;
      this.gap = avgGap + Math.sin(this.pulsePhase) * halfDiff;
    }

    // Update pulsing width (breathing effect)
    if (this.widthPulsing) {
      this.pulsePhase += this.pulseSpeed * dt;
      this.widthOffset = Math.sin(this.pulsePhase) * 22; // oscillates by +/- 22px
      this.width = 65 + this.widthOffset;
    } else {
      this.width = 65;
    }

    // Update horizontal slide
    if (this.horizontalSlide) {
      this.slidePhase += this.slideSpeed * dt;
      this.xOffset = Math.sin(this.slidePhase) * 45;
    } else {
      this.xOffset = 0;
    }

    // Apply vertical scrolling motion if this root is moving
    if (this.useSineWaveMoving) {
      this.sinePhase += this.sineSpeed * dt;
      this.gapCenter = this.sineBaseCenter + Math.sin(this.sinePhase) * this.sineAmplitude;
      if (this.gapCenter < this.minCenter) this.gapCenter = this.minCenter;
      if (this.gapCenter > this.maxCenter) this.gapCenter = this.maxCenter;
    } else if (this.isMoving) {
      this.gapCenter += this.moveSpeed * this.moveDirection * dt;
      if (this.gapCenter < this.minCenter) {
        this.gapCenter = this.minCenter;
        this.moveDirection = 1;
      } else if (this.gapCenter > this.maxCenter) {
        this.gapCenter = this.maxCenter;
        this.moveDirection = -1;
      }
    }

    // Update Y in sync with moving gap for shields/magnets/diamonds, but keep coin Y independent
    if ((this.hasShield || this.hasMagnet) && !this.coinCollected) {
      this.coinY = this.gapCenter + this.coinYOffset;
    }
    if ((this.hasCoin || this.hasShield || this.hasMagnet) && !this.coinCollected) {
      this.coinAngle += 0.06 * dt;
    }
    if (this.hasCoin && this.coinsList) {
      this.coinsList.forEach(coin => {
        if (!coin.collected) {
          coin.angle += 0.08 * dt;
        }
      });
    }

    // Update diamond Y in sync with moving gap and animate spinning
    if (this.hasDiamond && !this.diamondCollected) {
      this.coinY = this.gapCenter + this.coinYOffset;
      this.coinAngle += 0.06 * dt;
    }

    // Update glowfly swarm bobbing animation
    if (this.hasGlowflySwarm) {
      this.glowflyBobPhase += this.glowflyBobSpeed * dt;
      this.glowflyYOffset = Math.sin(this.glowflyBobPhase) * 20;
    }
  }

  // Draw the root columns or horizontal barricade
  draw(ctx, groundY) {
    ctx.save();
    
    // Look up theme colors
    const theme = this.themeColors[this.theme] || this.themeColors.classic;
    
    const drawHorizontalLog = (logX, logY, logW, logH) => {
      // 1. Draw Log Base Solid Gradient (vertical gradient to make it look cylindrical)
      const grad = ctx.createLinearGradient(logX, logY, logX, logY + logH);
      grad.addColorStop(0, theme.base10 || '#050f0d');
      grad.addColorStop(0.3, theme.base4 || '#13352f');
      grad.addColorStop(0.7, theme.base0 || '#0a1d1a');
      grad.addColorStop(1, theme.base10 || '#050f0d');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(logX, logY, logW, logH, 4);
      ctx.fill();

      // 2. Draw Bark Shading Lines (Horizontal texture)
      ctx.strokeStyle = 'rgba(10, 20, 18, 0.4)';
      ctx.lineWidth = 2.5;
      const lineStep = 12;
      for (let ly = logY + 8; ly < logY + logH - 4; ly += lineStep) {
        ctx.beginPath();
        ctx.moveTo(logX, ly);
        ctx.quadraticCurveTo(logX + logW / 2, ly + (ly % 2 === 0 ? 3 : -3), logX + logW, ly);
        ctx.stroke();
      }

      // 3. Draw Bioluminescent Glowing Rune/Vein horizontally along the log
      ctx.save();
      const veinOpacity = 0.45 + Math.sin(this.veinPhase) * 0.35; // Pulse glow
      ctx.strokeStyle = (theme.vein || 'rgba(0, 242, 195, 0.45)').replace(/[\d\.]+\)$/, `${veinOpacity})`);
      ctx.shadowBlur = 10;
      ctx.shadowColor = theme.moss || '#00f2c3';
      ctx.lineWidth = 2.0;

      ctx.beginPath();
      ctx.moveTo(logX, logY + logH / 2);
      const segmentCount = 4;
      const segW = logW / segmentCount;
      for (let i = 1; i <= segmentCount; i++) {
        const offset = Math.sin(this.veinPhase + i) * 5;
        ctx.lineTo(logX + i * segW, logY + logH / 2 + offset);
      }
      ctx.stroke();
      ctx.restore();

      // 4. Draw Moss Caps on both left & right edges
      const drawMossCap = (isLeft) => {
        const capW = 8;
        const capH = logH + 4;
        const capX = isLeft ? logX - 2 : logX + logW - capW + 2;
        const capY = logY - 2;

        const capGrad = ctx.createLinearGradient(capX, capY, capX + capW, capY);
        capGrad.addColorStop(0, isLeft ? (theme.moss || '#00f2c3') : (theme.base4 || '#13352f'));
        capGrad.addColorStop(1, isLeft ? (theme.base4 || '#13352f') : (theme.moss || '#00f2c3'));

        ctx.fillStyle = capGrad;
        ctx.save();
        ctx.shadowBlur = 8;
        ctx.shadowColor = theme.moss || '#00f2c3';
        ctx.beginPath();
        ctx.roundRect(capX, capY, capW, capH, 4);
        ctx.fill();
        ctx.restore();
      };

      drawMossCap(true);  // Left cap
      drawMossCap(false); // Right cap

      // 5. Draw tiny cute glowing mini-mushroom sprouting upwards from the log
      ctx.save();
      ctx.fillStyle = '#bd00ff'; // Neon Purple mini-mushrooms
      ctx.shadowBlur = 6;
      ctx.shadowColor = '#bd00ff';
      ctx.beginPath();
      ctx.arc(logX + logW / 2, logY, 4, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillRect(logX + logW / 2 - 1.5, logY, 3, 4);
      ctx.restore();
    };

    if (this.obstacleType === 'horizontal_bar') {
      drawHorizontalLog(this.x + this.xOffset, this.gapCenter - 25, this.width, 50);
    } else if (this.obstacleType === 'double_floating_bar') {
      // Draw top log floating near ceiling
      drawHorizontalLog(this.x + this.xOffset, this.gapCenter - this.gap / 2 - 25, this.width, 50);
      // Draw bottom log floating near ground
      drawHorizontalLog(this.x + this.xOffset, this.gapCenter + this.gap / 2 - 25, this.width, 50);
    } else {
      const topHeight = this.gapCenter - this.gap / 2;
      const bottomY = this.gapCenter + this.gap / 2;
      const bottomHeight = groundY - bottomY;

      // Helper to draw a single twisted root column
      const drawRootSegment = (x, y, w, h, isTop) => {
        // 1. Draw Root Base Solid Gradient
        const grad = ctx.createLinearGradient(x, y, x + w, y);
        grad.addColorStop(0, theme.base0 || '#0a1d1a');
        grad.addColorStop(0.4, theme.base4 || '#13352f');
        grad.addColorStop(0.8, theme.base8 || '#0b201c');
        grad.addColorStop(1, theme.base10 || '#050f0d');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, w, h);

        // 2. Draw Bark Shading Lines (Twisted texture)
        ctx.strokeStyle = 'rgba(10, 20, 18, 0.4)';
        ctx.lineWidth = 3.5;
        
        const lineStep = 18;
        for (let lx = x + 10; lx < x + w - 5; lx += lineStep) {
          ctx.beginPath();
          ctx.moveTo(lx, y);
          
          const segmentH = h / 3;
          ctx.lineTo(lx - 4, y + segmentH);
          ctx.lineTo(lx + 4, y + segmentH * 2);
          ctx.lineTo(lx, y + h);
          ctx.stroke();
        }

        // 3. Draw Bioluminescent Glowing Rune/Vein along root
        ctx.save();
        const veinOpacity = 0.45 + Math.sin(this.veinPhase) * 0.35; // Pulse glow
        ctx.strokeStyle = (theme.vein || 'rgba(0, 242, 195, 0.45)').replace(/[\d\.]+\)$/, `${veinOpacity})`);
        ctx.shadowBlur = 10;
        ctx.shadowColor = theme.moss || '#00f2c3';
        ctx.lineWidth = 2.0;

        ctx.beginPath();
        const centerX = x + w / 2;
        ctx.moveTo(centerX, y);
        
        const segmentCount = 6;
        const segH = h / segmentCount;
        for (let i = 1; i <= segmentCount; i++) {
          const offset = Math.sin(this.veinPhase + i) * 6;
          ctx.lineTo(centerX + offset, y + i * segH);
        }
        ctx.stroke();
        ctx.restore();

        // 4. Draw Root Cap (Endings at the gap: mossy, rounded endings)
        const capY = isTop ? y + h - 5 : y;
        const capGrad = ctx.createLinearGradient(x, capY, x + w, capY);
        capGrad.addColorStop(0, theme.base4 || '#13352f');
        capGrad.addColorStop(0.5, theme.moss || '#00f2c3'); // Glowing moss cap
        capGrad.addColorStop(1, theme.base0 || '#0a1d1a');
        
        ctx.fillStyle = capGrad;
        ctx.save();
        ctx.shadowBlur = 8;
        ctx.shadowColor = theme.moss || '#00f2c3';
        
        ctx.beginPath();
        if (isTop) {
          ctx.roundRect(x - 2, y + h - 10, w + 4, 12, 6);
        } else {
          ctx.roundRect(x - 2, y - 2, w + 4, 12, 6);
        }
        ctx.fill();
        ctx.restore();

        // 5. Draw tiny cute glowing side mushrooms
        ctx.save();
        ctx.fillStyle = '#bd00ff'; // Neon Purple mini-mushrooms
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#bd00ff';

        if (h > 120) {
          const shroomY = y + h * 0.45;
          if (isTop) {
            ctx.beginPath();
            ctx.arc(x, shroomY, 5, Math.PI * 0.5, Math.PI * 1.5);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.fillRect(x, shroomY - 2, 4, 3);
          } else {
            ctx.beginPath();
            ctx.arc(x + w, shroomY, 5, Math.PI * 1.5, Math.PI * 0.5);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.fillRect(x + w - 4, shroomY - 2, 4, 3);
          }
        }
        ctx.restore();
      };

      // Draw Top Root if not bottom_only
      if (this.obstacleType !== 'bottom_only') {
        drawRootSegment(this.x + this.xOffset, 0, this.width, topHeight, true);
      }
      // Draw Bottom Root if not top_only
      if (this.obstacleType !== 'top_only') {
        drawRootSegment(this.x + this.xOffset, bottomY, this.width, bottomHeight, false);
      }

      // Draw glowflies hovering around the moss caps (Level 1 specific visual effect)
      if (this.widthPulsing) {
        ctx.save();
        ctx.fillStyle = '#ffeb3b'; // yellow glowfly particle
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#ffeb3b';
        const cx = this.x + this.xOffset + this.width / 2;
        const cy = (this.obstacleType === 'top_only') ? topHeight - 5 : bottomY + 5;
        for (let i = 0; i < 3; i++) {
          const angle = this.veinPhase + i * (Math.PI * 2 / 3);
          const fx = cx + Math.cos(angle) * (this.width / 2 + 10);
          const fy = cy + Math.sin(angle) * 15;
          ctx.beginPath();
          ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    ctx.restore();

    // Draw Glowfly Swarm if present (Level 1)
    if (this.hasGlowflySwarm) {
      ctx.save();
      const gx = this.x + this.xOffset + this.width / 2;
      const gy = this.glowflyY + this.glowflyYOffset;
      
      // 1. Draw glowing background aura
      const glowRad = 32 + Math.sin(this.glowflyBobPhase * 2) * 6;
      const aura = ctx.createRadialGradient(gx, gy, 2, gx, gy, glowRad);
      aura.addColorStop(0, 'rgba(255, 235, 59, 0.55)');
      aura.addColorStop(0.3, 'rgba(255, 193, 7, 0.3)');
      aura.addColorStop(1, 'rgba(255, 193, 7, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(gx, gy, glowRad, 0, Math.PI * 2);
      ctx.fill();
      
      // 2. Draw core bright orb
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#ffeb3b';
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(gx, gy, 6, 0, Math.PI * 2);
      ctx.fill();
      
      // 3. Draw multiple orbiting little glowflies
      ctx.shadowBlur = 6;
      ctx.fillStyle = '#ffeb3b';
      const numGlowflies = 4;
      for (let i = 0; i < numGlowflies; i++) {
        const orbitAngle = this.glowflyBobPhase * 1.5 + i * (Math.PI * 2 / numGlowflies);
        const orbitRadiusX = 16 + Math.sin(this.glowflyBobPhase + i) * 3;
        const orbitRadiusY = 12 + Math.cos(this.glowflyBobPhase + i) * 2;
        const fx = gx + Math.cos(orbitAngle) * orbitRadiusX;
        const fy = gy + Math.sin(orbitAngle) * orbitRadiusY;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Draw Spore Coin inside the gap
    this.drawCoin(ctx);

    // Draw Diamond inside the gap
    this.drawDiamond(ctx);

    // Draw Shield powerup inside the gap
    this.drawShield(ctx);

    // Draw Magnet powerup inside the gap
    this.drawMagnet(ctx);
  }

  drawCoin(ctx) {
    if (!this.hasCoin || !this.coinsList) return;
    
    this.coinsList.forEach(coin => {
      if (coin.collected) return;
      
      ctx.save();
      const cx = this.x + this.xOffset + coin.xOffset;
      const cy = coin.y;
      
      // Draw glowing back circle
      const glowRad = 15 + Math.sin(coin.angle * 2) * 3;
      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowRad);
      glow.addColorStop(0, 'rgba(255, 215, 0, 0.4)');
      glow.addColorStop(1, 'rgba(255, 215, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, glowRad, 0, Math.PI * 2);
      ctx.fill();
      
      // Draw spinning coin using scaling on horizontal axis
      ctx.translate(cx, cy);
      const scaleX = Math.sin(coin.angle);
      ctx.scale(scaleX, 1.0);
      
      // Draw 3D gold coin thickness (edge)
      const direction = Math.cos(coin.angle) > 0 ? 1 : -1;
      const thickness = 2.0;
      ctx.fillStyle = '#b59300'; // dark gold/bronze edge
      for (let t = 0; t < 3; t++) {
        ctx.beginPath();
        ctx.arc((t / 3) * thickness * direction, 0, this.coinRadius, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Gold base circle (main face)
      ctx.fillStyle = '#ffd700'; // gold
      ctx.strokeStyle = '#b59300'; // dark gold/bronze
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(thickness * direction, 0, this.coinRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Inner details (star/spore mark)
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(thickness * direction, 0, this.coinRadius * 0.45, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    });
  }

  drawDiamond(ctx) {
    if (!this.hasDiamond || this.diamondCollected) return;

    ctx.save();
    const cx = this.x + this.xOffset + this.coinXOffset;
    const cy = this.coinY;

    // Glowing back circle for diamond (cyan glow)
    const glowRad = 18 + Math.sin(this.coinAngle * 2.5) * 4;
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowRad);
    glow.addColorStop(0, 'rgba(0, 186, 255, 0.55)');
    glow.addColorStop(0.5, 'rgba(0, 186, 255, 0.2)');
    glow.addColorStop(1, 'rgba(0, 186, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, glowRad, 0, Math.PI * 2);
    ctx.fill();

    // Translate to center and draw a rotating diamond shape
    ctx.translate(cx, cy);
    const scaleX = Math.sin(this.coinAngle * 1.2); // slightly different spin speed, true horizontal flip
    ctx.scale(scaleX, 1.0);

    const direction = Math.cos(this.coinAngle * 1.2) > 0 ? 1 : -1;
    const thickness = 2.0;

    const drawRhombus = (ox) => {
      ctx.beginPath();
      ctx.moveTo(ox, -this.coinRadius * 1.2); // Top vertex
      ctx.lineTo(ox + this.coinRadius * 0.9, 0); // Right vertex
      ctx.lineTo(ox, this.coinRadius * 1.2); // Bottom vertex
      ctx.lineTo(ox - this.coinRadius * 0.9, 0); // Left vertex
      ctx.closePath();
    };

    // Draw 3D edge (dark cyan/teal)
    ctx.fillStyle = '#008ba3'; // dark cyan outline/edge
    for (let t = 0; t < 3; t++) {
      drawRhombus((t / 3) * thickness * direction);
      ctx.fill();
    }

    // Cyan diamond gem shape (main face)
    ctx.fillStyle = '#00e5ff'; // bright cyan
    ctx.strokeStyle = '#008ba3'; // dark cyan outline
    ctx.lineWidth = 1.5;
    drawRhombus(thickness * direction);
    ctx.fill();
    ctx.stroke();

    // Inside sparkle highlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    const fx = thickness * direction;
    ctx.moveTo(fx, -this.coinRadius * 0.6);
    ctx.lineTo(fx + this.coinRadius * 0.45, 0);
    ctx.lineTo(fx, this.coinRadius * 0.6);
    ctx.lineTo(fx - this.coinRadius * 0.45, 0);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawShield(ctx) {
    if (!this.hasShield || this.coinCollected) return;
    ctx.save();
    const cx = this.x + this.xOffset + this.coinXOffset;
    const cy = this.coinY;

    // Glowing back circle for shield seed (blue glow)
    const glowRad = 16 + Math.sin(this.coinAngle * 2.2) * 3;
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowRad);
    glow.addColorStop(0, 'rgba(0, 186, 255, 0.55)');
    glow.addColorStop(1, 'rgba(0, 186, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, glowRad, 0, Math.PI * 2);
    ctx.fill();

    // Translate to center and draw a teardrop/seed shape
    ctx.translate(cx, cy);
    ctx.rotate(this.coinAngle * 0.4);

    ctx.fillStyle = '#00baff'; // bright blue
    ctx.strokeStyle = '#ffffff'; // white outline/highlight
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.quadraticCurveTo(7, -2, 4, 6);
    ctx.quadraticCurveTo(0, 9, -4, 6);
    ctx.quadraticCurveTo(-7, -2, 0, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing core
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 1, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawMagnet(ctx) {
    if (!this.hasMagnet || this.coinCollected) return;
    ctx.save();
    const cx = this.x + this.xOffset + this.coinXOffset;
    const cy = this.coinY;

    // Glowing back circle for magnetic orchid (cyan-yellow glow)
    const glowRad = 16 + Math.sin(this.coinAngle * 2.0) * 3;
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowRad);
    glow.addColorStop(0, 'rgba(0, 229, 255, 0.4)');
    glow.addColorStop(0.5, 'rgba(255, 235, 59, 0.2)');
    glow.addColorStop(1, 'rgba(0, 229, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, glowRad, 0, Math.PI * 2);
    ctx.fill();

    // Translate to center and draw orchid/flower
    ctx.translate(cx, cy);
    ctx.rotate(this.coinAngle * 0.35);

    ctx.fillStyle = '#ffd700'; // yellow petals
    ctx.shadowBlur = 4;
    ctx.shadowColor = '#00e5ff';
    
    // Draw 4 petals
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(0, -5, 4, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(Math.PI / 2);
    }

    // Draw center core
    ctx.fillStyle = '#00e5ff'; // cyan core
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // AABB-Circle collision check
  collidesWithCircle(cx, cy, radius, groundY) {
    if (this.hasGlowflySwarm) {
      const gx = this.x + this.xOffset + this.width / 2;
      const gy = this.glowflyY + this.glowflyYOffset;
      const distSq = (cx - gx) * (cx - gx) + (cy - gy) * (cy - gy);
      const minDist = radius + this.glowflyRadius;
      if (distSq < minDist * minDist) {
        return true;
      }
    }

    if (this.obstacleType === 'horizontal_bar') {
      const rx = this.x + this.xOffset;
      const ry = this.gapCenter - 25;
      const rw = this.width;
      const rh = 50;
      return this.checkCircleBoxCollision(cx, cy, radius, rx, ry, rw, rh);
    } else if (this.obstacleType === 'double_floating_bar') {
      // Check Top Log
      const rxTop = this.x + this.xOffset;
      const ryTop = this.gapCenter - this.gap / 2 - 25;
      if (this.checkCircleBoxCollision(cx, cy, radius, rxTop, ryTop, this.width, 50)) {
        return true;
      }
      // Check Bottom Log
      const rxBottom = this.x + this.xOffset;
      const ryBottom = this.gapCenter + this.gap / 2 - 25;
      if (this.checkCircleBoxCollision(cx, cy, radius, rxBottom, ryBottom, this.width, 50)) {
        return true;
      }
      return false;
    } else {
      const topHeight = this.gapCenter - this.gap / 2;
      const bottomY = this.gapCenter + this.gap / 2;
      
      // Check Top Root collision box (if not bottom_only)
      if (this.obstacleType !== 'bottom_only') {
        if (this.checkCircleBoxCollision(cx, cy, radius, this.x + this.xOffset, 0, this.width, topHeight)) {
          return true;
        }
      }
      // Check Bottom Root collision box (if not top_only)
      if (this.obstacleType !== 'top_only') {
        if (this.checkCircleBoxCollision(cx, cy, radius, this.x + this.xOffset, bottomY, this.width, groundY - bottomY)) {
          return true;
        }
      }
      return false;
    }
  }

  // Box vs Circle math
  checkCircleBoxCollision(cx, cy, r, rx, ry, rw, rh) {
    // Find closest point on rectangle to circle center
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));

    // Distance between closest point and circle center
    const distX = cx - closestX;
    const distY = cy - closestY;
    const distSquared = (distX * distX) + (distY * distY);

    // Collision if distance is less than circle radius
    return distSquared < (r * r);
  }

  checkNearMiss(cx, cy, radius, groundY) {
    if (this.nearMissTriggered) return false;
    
    // We only check near-misses if the player is actually passing/approaching the obstacle horizontally
    const rx = this.x + this.xOffset;
    const rw = this.width;
    if (cx + radius < rx - 10 || cx - radius > rx + rw + 10) {
      return false; // too far away horizontally
    }

    let minDistance = Infinity;

    if (this.hasGlowflySwarm) {
      const gx = this.x + this.xOffset + this.width / 2;
      const gy = this.glowflyY + this.glowflyYOffset;
      const dist = Math.sqrt((cx - gx) ** 2 + (cy - gy) ** 2) - (radius + this.glowflyRadius);
      if (dist >= 0 && dist < minDistance) minDistance = dist;
    }

    if (this.obstacleType === 'horizontal_bar') {
      const ry = this.gapCenter - 25;
      const rh = 50;
      const dist = this.getCircleBoxDistance(cx, cy, radius, rx, ry, rw, rh);
      if (dist >= 0 && dist < minDistance) minDistance = dist;
    } else if (this.obstacleType === 'double_floating_bar') {
      const ryTop = this.gapCenter - this.gap / 2 - 25;
      const distTop = this.getCircleBoxDistance(cx, cy, radius, rx, ryTop, rw, 50);
      if (distTop >= 0 && distTop < minDistance) minDistance = distTop;

      const ryBottom = this.gapCenter + this.gap / 2 - 25;
      const distBottom = this.getCircleBoxDistance(cx, cy, radius, rx, ryBottom, rw, 50);
      if (distBottom >= 0 && distBottom < minDistance) minDistance = distBottom;
    } else {
      const topHeight = this.gapCenter - this.gap / 2;
      const bottomY = this.gapCenter + this.gap / 2;
      
      if (this.obstacleType !== 'bottom_only') {
        const distTop = this.getCircleBoxDistance(cx, cy, radius, rx, 0, rw, topHeight);
        if (distTop >= 0 && distTop < minDistance) minDistance = distTop;
      }
      if (this.obstacleType !== 'top_only') {
        const distBottom = this.getCircleBoxDistance(cx, cy, radius, rx, bottomY, rw, groundY - bottomY);
        if (distBottom >= 0 && distBottom < minDistance) minDistance = distBottom;
      }
    }

    // If the closest distance to any boundary is less than 12px (and >= 0, i.e., no collision)
    if (minDistance >= 0 && minDistance < 12) {
      this.nearMissTriggered = true;
      return true;
    }
    return false;
  }

  getCircleBoxDistance(cx, cy, r, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const distX = cx - closestX;
    const distY = cy - closestY;
    const distSquared = (distX * distX) + (distY * distY);
    return Math.sqrt(distSquared) - r;
  }
}

// Wind Zone Class for vertical drafts
class WindZone {
  constructor(canvas, xVal, width, type = 'updraft') {
    this.canvas = canvas;
    this.x = xVal;
    this.width = width;
    this.type = type; // 'updraft' or 'downdraft'
    this.particles = [];
    
    // Spawn initial vertical particles
    const particleCount = 15;
    for (let i = 0; i < particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.canvas.clientHeight,
        speed: 1.5 + Math.random() * 2.5,
        size: 1 + Math.random() * 3,
        color: this.type === 'updraft' ? 'rgba(0, 242, 195, 0.45)' : 'rgba(255, 60, 105, 0.45)'
      });
    }
  }

  update(speed, dt = 1.0) {
    this.x -= speed * dt;

    // Update vertical scrolling particles inside the zone
    this.particles.forEach(p => {
      if (this.type === 'updraft') {
        p.y -= p.speed * dt;
        if (p.y < 0) {
          p.y = this.canvas.clientHeight;
          p.x = Math.random() * this.width;
        }
      } else {
        p.y += p.speed * dt;
        if (p.y > this.canvas.clientHeight) {
          p.y = 0;
          p.x = Math.random() * this.width;
        }
      }
    });
  }

  draw(ctx) {
    // Draw semi-transparent background zone
    const grad = ctx.createLinearGradient(this.x, 0, this.x + this.width, 0);
    const color = this.type === 'updraft' ? '0, 242, 195' : '255, 60, 105';
    grad.addColorStop(0, `rgba(${color}, 0)`);
    grad.addColorStop(0.5, `rgba(${color}, 0.08)`);
    grad.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(this.x, 0, this.width, this.canvas.clientHeight);

    // Draw scrolling draft particles
    this.particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(this.x + p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  containsPlayer(player) {
    return player.x + player.radius > this.x && player.x - player.radius < this.x + this.width;
  }
}

// Main Game Controller
class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    
    this.audio = new AudioSystem();
    this.particles = new ParticleSystem(this.canvas);
    this.bg = new ParallaxBackground(this.canvas);
    this.player = new Player(this.canvas);
    
    this.obstacles = [];
    this.score = 0;
    this.highScore = 0;
    
    // Game States
    this.STATE_USERNAME = 0;
    this.STATE_START = 1;
    this.STATE_PLAYING = 2;
    this.STATE_GAMEOVER = 3;
    this.STATE_DYING = 4;
    this.STATE_RECOVERING = 5;
    this.STATE_ADVENTURE_GAMEOVER = 6;
    this.state = this.STATE_USERNAME;

    // Screen shake & visual juice state
    this.shakeTimer = 0;
    this.shakeDuration = 0;
    this.shakeIntensity = 0;

    this.radialFlashTimer = 0;
    this.radialFlashDuration = 0;
    this.radialFlashColor = '255, 215, 0'; // RGB triple (gold default)

    // Time scale / slow-motion near-misses
    this.timeScale = 1.0;
    this.timeWarpTimer = 0;

    // Combo Fever Mode / Power Up
    this.feverModeActive = false;
    this.powerUpTimer = 0;

    // Wind Zones state
    this.windZones = [];
    this.distanceSinceLastWind = 0;
    this.windWarningTimer = 0;

    // Daily Quests state
    this.dailyQuests = [];
    this.runFlaps = 0;

    // Coins, diamonds, adventure mode, skins, and notifications state
    this.coins = 0;
    const savedCoins = storage.getItem('sporeflight_coins');
    if (savedCoins) {
      this.coins = parseInt(savedCoins, 10);
    }

    this.diamonds = 0;
    const savedDiamonds = storage.getItem('sporeflight_diamonds');
    if (savedDiamonds) {
      this.diamonds = parseInt(savedDiamonds, 10);
    }

    this.adventureUnlocked = false;
    // Cost to unlock Adventure Mode. Tunable in one place.
    this.adventureUnlockCostCoins = 150;
    this.adventureUnlockCostDiamonds = 5;
    const savedAdventure = storage.getItem('sporeflight_adventure_unlocked');
    if (savedAdventure) {
      this.adventureUnlocked = savedAdventure === 'true';
    }

    this.skins = [
      {
        id: 'classic',
        name: 'CLASSIC PINK',
        cost: 0,
        purchased: true,
        colors: {
          capLight: '#ff5e9c',
          capMain: '#e02476',
          capDark: '#7a053c',
          glow: '#e02476',
          spots: '#00f2c3'
        }
      },
      {
        id: 'emerald',
        name: 'EMERALD GREEN',
        cost: 15,
        purchased: false,
        colors: {
          capLight: '#33ff99',
          capMain: '#00b359',
          capDark: '#004d26',
          glow: '#00ff80',
          spots: '#ffd700'
        }
      },
      {
        id: 'cosmic',
        name: 'COSMIC BLUE',
        cost: 30,
        purchased: false,
        colors: {
          capLight: '#33ccff',
          capMain: '#0055ff',
          capDark: '#002266',
          glow: '#00baff',
          spots: '#ff3c69'
        }
      },
      {
        id: 'golden',
        name: 'GOLDEN SPORE',
        cost: 50,
        purchased: false,
        colors: {
          capLight: '#fff2a3',
          capMain: '#ffd700',
          capDark: '#b59300',
          glow: '#ffd700',
          spots: '#ffffff'
        }
      }
    ];
    this.activeSkinId = 'classic';
    this.currentLevel = 0; // 0: Endless Mode, 1-9: Adventure Levels
    this.levelConfigs = [
      // Level 0: Endless Mode
      {
        name: 'ENDLESS MODE',
        theme: 'classic',
        gapMin: 135,
        gapMax: 175,
        speed: 2.0,
        speedMultiplier: 1.0,
        isMoving: false,
        movingChance: 0.0,
        pulsing: false,
        horizontalSlide: false,
        obstacleType: 'standard',
        description: 'Survive as long as you can in the deep forest.'
      },
      // Level 1: Glowfly Vale (Alternate Path)
      {
        name: 'GLOWFLY VALE',
        theme: 'glowfly',
        gapMin: 125,
        gapMax: 125,
        speed: 2.1,
        speedMultiplier: 1.1,
        isMoving: false,
        movingChance: 0.0,
        pulsing: false,
        horizontalSlide: false,
        widthPulsing: true,
        spawnDistance: 230,
        obstacleType: 'alternate',
        description: 'Level 1: Dodge alternating breathing roots while navigating around floating, glowing glowfly swarms!'
      },
      // Level 2: Constricted Passage (Narrow Crevice)
      {
        name: 'CONSTRICTED PASSAGE',
        theme: 'ice',
        gapMin: 120,
        gapMax: 120,
        speed: 2.1,
        speedMultiplier: 1.05,
        isMoving: false,
        movingChance: 0.0,
        pulsing: false,
        horizontalSlide: false,
        obstacleType: 'standard',
        description: 'Level 2: Extremely tight spaces. High precision required.'
      },
      // Level 3: Canopy Winds (Drifting Gaps)
      {
        name: 'CANOPY WINDS',
        theme: 'amber',
        gapMin: 145,
        gapMax: 145,
        speed: 2.1,
        speedMultiplier: 1.1,
        isMoving: true,
        movingChance: 1.0,
        moveSpeed: 0.8,
        pulsing: false,
        horizontalSlide: false,
        obstacleType: 'standard',
        description: 'Level 3: Gaps sway vertically. Time your flaps carefully.'
      },
      // Level 4: Creeping Roots (Horizontal Slide)
      {
        name: 'CREEPING ROOTS',
        theme: 'red',
        gapMin: 140,
        gapMax: 140,
        speed: 2.2,
        speedMultiplier: 1.1,
        isMoving: false,
        movingChance: 0.0,
        pulsing: false,
        horizontalSlide: true,
        obstacleType: 'standard',
        description: 'Level 4: Roots slide horizontally, shifting spacing.'
      },
      // Level 5: Pulsating Spores (Expanding Gaps)
      {
        name: 'PULSATING SPORES',
        theme: 'purple',
        gapMin: 110,
        gapMax: 170,
        speed: 2.2,
        speedMultiplier: 1.1,
        isMoving: false,
        movingChance: 0.0,
        pulsing: true,
        horizontalSlide: false,
        obstacleType: 'standard',
        description: 'Level 5: Gaps breathe! Shrinking and expanding corridors.'
      },
      // Level 6: Staggered Steps (High-Low Steps)
      {
        name: 'STAGGERED STEPS',
        theme: 'orange',
        gapMin: 135,
        gapMax: 135,
        speed: 2.3,
        speedMultiplier: 1.15,
        isMoving: false,
        movingChance: 0.0,
        pulsing: false,
        horizontalSlide: false,
        staggered: true,
        obstacleType: 'standard',
        description: 'Level 6: Extreme height variations. Ascend and descend rapidly.'
      },
      // Level 7: Winding Canopy Tunnel (Narrow Passage)
      {
        name: 'WINDING CANOPY TUNNEL',
        theme: 'green',
        gapMin: 135,
        gapMax: 135,
        speed: 2.2,
        speedMultiplier: 1.1,
        isMoving: false,
        movingChance: 0.0,
        pulsing: false,
        horizontalSlide: false,
        isTunnel: true,
        spawnDistance: 170,
        obstacleType: 'standard',
        description: 'Level 7: Fly through a narrow, waving canopy tunnel.'
      },
      // Level 8: Maze of Vines (Combined Chaos)
      {
        name: 'MAZE OF VINES',
        theme: 'crimson',
        gapMin: 130,
        gapMax: 130,
        speed: 2.3,
        speedMultiplier: 1.2,
        isMoving: true,
        movingChance: 0.8,
        moveSpeed: 1.0,
        pulsing: false,
        horizontalSlide: true,
        obstacleType: 'standard',
        description: 'Level 8: Combined vertical motion and horizontal slide. Vines close in.'
      },
      // Level 9: Biolume Storm (Ultimate Trial)
      {
        name: 'BIOLUME STORM',
        theme: 'biolume',
        gapMin: 130,
        gapMax: 170,
        speed: 2.3,
        speedMultiplier: 1.15,
        isMoving: true,
        movingChance: 1.0,
        moveSpeed: 0.7,
        pulsing: true,
        horizontalSlide: true,
        spawnDistance: 190,
        obstacleType: 'standard',
        description: 'Level 9: The final trial. Rhythmic moving, pulsing, and sliding roots from both the top and bottom.'
      }
    ];

    this.themeColors = {
      classic: {
        base0: '#0a1d1a',
        base4: '#13352f',
        base8: '#0b201c',
        base10: '#050f0d',
        vein: 'rgba(0, 242, 195, 0.45)',
        moss: '#00f2c3',
        sky0: '#020504',
        sky1: '#05100e',
        sky2: '#020706',
        farSilhouette: '#061311',
        midSilhouette: '#091c18'
      },
      amber: {
        base0: '#2d1e0a',
        base4: '#4f3c1d',
        base8: '#382912',
        base10: '#1c1305',
        vein: 'rgba(255, 170, 0, 0.55)',
        moss: '#ffaa00',
        sky0: '#070502',
        sky1: '#151006',
        sky2: '#0a0803',
        farSilhouette: '#120d05',
        midSilhouette: '#1c1308'
      },
      ice: {
        base0: '#051d2d',
        base4: '#133e5c',
        base8: '#0a263d',
        base10: '#02101c',
        vein: 'rgba(0, 229, 255, 0.55)',
        moss: '#00e5ff',
        sky0: '#01050a',
        sky1: '#030f1c',
        sky2: '#020a12',
        farSilhouette: '#03101c',
        midSilhouette: '#061a2d'
      },
      purple: {
        base0: '#1d052d',
        base4: '#40135c',
        base8: '#2b0a3d',
        base10: '#11021c',
        vein: 'rgba(189, 0, 255, 0.55)',
        moss: '#bd00ff',
        sky0: '#05010a',
        sky1: '#10031c',
        sky2: '#070212',
        farSilhouette: '#0c0216',
        midSilhouette: '#140424'
      },
      red: {
        base0: '#2d0505',
        base4: '#5c1313',
        base8: '#3d0a0a',
        base10: '#1c0202',
        vein: 'rgba(255, 60, 105, 0.55)',
        moss: '#ff3c69',
        sky0: '#080101',
        sky1: '#1c0303',
        sky2: '#0e0202',
        farSilhouette: '#140202',
        midSilhouette: '#240404'
      },
      orange: {
        base0: '#2d1505',
        base4: '#5c2d13',
        base8: '#3d1c0a',
        base10: '#1c0c02',
        vein: 'rgba(255, 110, 0, 0.55)',
        moss: '#ff6e00',
        sky0: '#080401',
        sky1: '#1c0d03',
        sky2: '#0e0602',
        farSilhouette: '#140902',
        midSilhouette: '#241103'
      },
      green: {
        base0: '#0d2505',
        base4: '#225c13',
        base8: '#153d0a',
        base10: '#0a1c02',
        vein: 'rgba(50, 255, 0, 0.55)',
        moss: '#32ff00',
        sky0: '#020601',
        sky1: '#0a1c03',
        sky2: '#050e02',
        farSilhouette: '#071402',
        midSilhouette: '#0c2404'
      },
      crimson: {
        base0: '#21020d',
        base4: '#4d0a22',
        base8: '#330515',
        base10: '#140007',
        vein: 'rgba(224, 36, 118, 0.55)',
        moss: '#e02476',
        sky0: '#050002',
        sky1: '#140007',
        sky2: '#0a0004',
        farSilhouette: '#0f0005',
        midSilhouette: '#1b000a'
      },
      biolume: {
        base0: '#051c17',
        base4: '#0a4237',
        base8: '#062d25',
        base10: '#021410',
        vein: 'rgba(0, 255, 200, 0.55)',
        moss: '#00f2c3',
        sky0: '#010605',
        sky1: '#031c17',
        sky2: '#020e0b',
        farSilhouette: '#021410',
        midSilhouette: '#03241b'
      },
      glowfly: {
        base0: '#072017',
        base4: '#114532',
        base8: '#0b3022',
        base10: '#04140e',
        vein: 'rgba(255, 230, 80, 0.65)',
        moss: '#ffeb3b',
        sky0: '#020806',
        sky1: '#051f15',
        sky2: '#020a07',
        farSilhouette: '#071a13',
        midSilhouette: '#0b281d'
      }
    };

    try {
      const savedPurchased = storage.getItem('sporeflight_purchased_skins');
      if (savedPurchased) {
        const purchasedIds = JSON.parse(savedPurchased);
        if (Array.isArray(purchasedIds)) {
          this.skins.forEach(s => {
            if (purchasedIds.includes(s.id)) {
              s.purchased = true;
            }
          });
        }
      }
    } catch (e) {
      console.warn('Failed to load purchased skins', e);
    }

    const savedActive = storage.getItem('sporeflight_active_skin');
    if (savedActive && this.skins.some(s => s.id === savedActive)) {
      this.activeSkinId = savedActive;
    }

    this.notifications = [];
    this.benchmarksPassed = { 25: false, 50: false, 75: false, 100: false };

    // Death tracking variables
    this.gameDistance = 0;
    this.hasLandedOnDeath = false;
    this.deathPoints = [];
    try {
      const savedDeaths = storage.getItem('sporeflight_deaths');
      if (savedDeaths) {
        this.deathPoints = JSON.parse(savedDeaths);
        if (!Array.isArray(this.deathPoints)) {
          this.deathPoints = [];
        }
        if (this.deathPoints.length > 15) {
          this.deathPoints = this.deathPoints.slice(-15);
        }
      }
    } catch (e) {
      console.warn('Failed to load death points', e);
      this.deathPoints = [];
    }
    
    // Layout parameters
    this.groundHeight = 85;
    this.startSpeed = 2.0; // Playable starting speed
    this.maxSpeed = 3.6;   // Max speed limit
    this.baseSpeed = this.startSpeed;
    this.currentSpeedMultiplier = 1.0;
    this.speedAcceleration = 0.0001; // Playable speed increase per frame
    this.obstacleSpawnDistance = 290; // distance between spawns (increased for more horizontal reaction space)
    this.distanceSinceLastSpawn = this.obstacleSpawnDistance; // Spawn immediately at start of game
    this.isPaused = false;

    // Lives & Invulnerability system
    this.lives = 5;
    this.isInvulnerable = false;
    this.invulnerabilityDuration = 1500;
    this.invulnerabilityTimer = 0;
    
    // Load high score
    const savedHighScore = storage.getItem('sporeflight_highscore');
    if (savedHighScore) {
      this.highScore = parseInt(savedHighScore, 10);
    }

    // Load recovery animation mushroom image
    this.restMushroomImg = new Image();
    this.restMushroomImg.src = 'rest_mushroom.jpg';
    this.restMushroomLoaded = false;
    this.restMushroomImg.onload = () => {
      this.restMushroomLoaded = true;
    };
    
    // Combo multiplier system
    this.comboCount = 0;
    this.comboMultiplier = 1;
    this.comboTimer = 0;

    // Power-up states
    this.shieldActive = false;
    this.magnetActive = false;
    this.magnetTimer = 0;

    // Single-run stats
    this.runNearMisses = 0;
    this.runCoins = 0;
    this.runDiamonds = 0;
    this.obstaclesPassed = 0;

    // Achievements checklist
    this.achievements = [
      {
        id: 'fledgling_flapper',
        name: 'FLEDGLING FLAPPER',
        description: 'Score 10 points in a single run',
        reward: 5,
        unlocked: false,
        storageKey: 'sporeflight_ach_fledgling'
      },
      {
        id: 'near_miss_master',
        name: 'NEAR-MISS MASTER',
        description: 'Perform 5 near-misses in a single run',
        reward: 10,
        unlocked: false,
        storageKey: 'sporeflight_ach_near_miss'
      },
      {
        id: 'spore_collector',
        name: 'SPORE COLLECTOR',
        description: 'Collect 20 coins in a single run',
        reward: 10,
        unlocked: false,
        storageKey: 'sporeflight_ach_coins'
      },
      {
        id: 'diamond_hunter',
        name: 'DIAMOND HUNTER',
        description: 'Collect 3 diamonds in a single run',
        reward: 15,
        unlocked: false,
        storageKey: 'sporeflight_ach_diamonds'
      },
      {
        id: 'perfect_explorer',
        name: 'PERFECT EXPLORER',
        description: 'Earn 3 stars (25 points) on any adventure level',
        reward: 20,
        unlocked: false,
        storageKey: 'sporeflight_ach_stars'
      },
      {
        id: 'hyper_drive',
        name: 'HYPER-DRIVE',
        description: 'Reach x5 combo multiplier',
        reward: 15,
        unlocked: false,
        storageKey: 'sporeflight_ach_combo'
      }
    ];

    // Load achievements status
    this.achievements.forEach(ach => {
      ach.unlocked = storage.getItem(ach.storageKey) === 'true';
    });

    // Timing control for delta-time physics
    this.lastTime = null;
  }

  setupMobileConnectQR() {
    const host = window.location.hostname;
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrious/4.0.2/qrious.min.js';
    
    script.onload = () => {
      if (host !== 'localhost' && host !== '127.0.0.1') {
        // We are already on a network IP or public tunnel URL, use current href directly
        const url = window.location.href;
        document.getElementById('mobile-url-display').textContent = url;
        if (typeof QRious !== 'undefined') {
          new QRious({
            element: document.getElementById('qr-canvas'),
            value: url,
            size: 200,
            background: '#ffffff',
            foreground: '#050b0a'
          });
          document.getElementById('mobile-connect-card').classList.remove('hidden');
        }
        return;
      }

      // Otherwise we are on localhost, query server for local IP or public tunnel.
      // This endpoint only exists in the local dev server (server.js); on static
      // hosting it returns an HTML 404, so we verify the response is real JSON
      // and fail silently otherwise (the mobile-connect card simply stays hidden).
      let attempts = 0;
      const fetchIpAndRender = () => {
        fetch('/api/ip')
          .then(response => {
            const type = response.headers.get('content-type') || '';
            if (!response.ok || !type.includes('application/json')) {
              return null; // Not the dev server; skip the QR feature entirely.
            }
            return response.json();
          })
          .then(data => {
            if (data) {
              // If localtunnel is still booting, wait and retry up to 5 times
              if (!data.tunnel && attempts < 5) {
                attempts++;
                // Render local network IP immediately as fallback in case tunnel fails entirely
                const tempUrl = `http://${data.ip}:${data.port}`;
                document.getElementById('mobile-url-display').textContent = tempUrl;
                if (typeof QRious !== 'undefined') {
                  new QRious({
                    element: document.getElementById('qr-canvas'),
                    value: tempUrl,
                    size: 200,
                    background: '#ffffff',
                    foreground: '#050b0a'
                  });
                  document.getElementById('mobile-connect-card').classList.remove('hidden');
                }
                
                setTimeout(fetchIpAndRender, 1500);
                return;
              }
              
              const url = data.tunnel || `http://${data.ip}:${data.port}`;
              document.getElementById('mobile-url-display').textContent = url;
              
              if (typeof QRious !== 'undefined') {
                new QRious({
                  element: document.getElementById('qr-canvas'),
                  value: url,
                  size: 200,
                  background: '#ffffff',
                  foreground: '#050b0a'
                });
                document.getElementById('mobile-connect-card').classList.remove('hidden');
              }
            }
          })
          .catch(() => {
            // Expected on static hosting (no dev server). QR card stays hidden.
          });
      };
      fetchIpAndRender();
    };

    script.onerror = () => {
      console.warn('Failed to load QRious library from CDN. Falling back to text URL only.');
      if (host !== 'localhost' && host !== '127.0.0.1') {
        document.getElementById('mobile-url-display').textContent = window.location.href;
        document.getElementById('mobile-connect-card').classList.remove('hidden');
        return;
      }
      fetch('/api/ip')
        .then(response => {
          const type = response.headers.get('content-type') || '';
          if (!response.ok || !type.includes('application/json')) {
            return null; // Not the dev server; skip the QR feature entirely.
          }
          return response.json();
        })
        .then(data => {
          if (data) {
            const url = data.tunnel || `http://${data.ip}:${data.port}`;
            document.getElementById('mobile-url-display').textContent = url;
            const qrWrapper = document.querySelector('.qr-code-wrapper');
            if (qrWrapper) qrWrapper.style.display = 'none';
            document.getElementById('mobile-connect-card').classList.remove('hidden');
          }
        })
        .catch(() => {
          // Expected on static hosting (no dev server). QR card stays hidden.
        });
    };

    document.body.appendChild(script);
  }

  init() {
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    this.particles.init();
    this.bg.init();
    this.setupInputs();
    this.setupUI();
    this.setupPageVisibility();
    this.setupMobileConnectQR();

    // Trigger initial UI update
    document.getElementById('start-best-score').textContent = this.highScore;
    document.getElementById('best-score').textContent = this.highScore;
    
    // Load username if saved previously
    const savedUsername = storage.getItem('sporeflight_username');
    if (savedUsername) {
      document.getElementById('username-input').value = savedUsername;
      document.getElementById('username-display').textContent = savedUsername;
    }
    
    this.initDailyQuests();
    this.resetGame(); // Initialize lives HUD and game variables
    
    // Start continuous animation loop
    requestAnimationFrame((t) => this.loop(t));
  }

  resizeCanvas() {
    // Scale canvas pixels for high resolution (Retina display logic)
    const dpr = window.devicePixelRatio || 1;
    
    // Aspect ratio 9:16 calculations
    const container = document.getElementById('game-container');
    const width = container.clientWidth;
    const height = container.clientHeight;

    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    
    this.ctx.resetTransform();
    this.ctx.scale(dpr, dpr);
    
    // Rescale components if coordinates depend on exact width/height
    if (this.state === this.STATE_START || this.state === this.STATE_USERNAME) {
      this.player.reset();
      this.player.x = width * 0.28;
      this.player.y = height * 0.45;
    }
  }

  setupInputs() {
    // Desktop input: Spacebar
    window.addEventListener('keydown', (e) => {
      if (this.state === this.STATE_USERNAME || 
          this.state === this.STATE_START || 
          this.state === this.STATE_GAMEOVER || 
          this.state === this.STATE_ADVENTURE_GAMEOVER || 
          this.state === this.STATE_RECOVERING) {
        return; // Ignore spacebar actions when in username screen or start overlay
      }
      if (e.code === 'Space') {
        e.preventDefault(); // Prevent page scrolling down
        this.handleAction();
      }
    });

    // Touch and pointer inputs for mobile & mouse
    const container = document.getElementById('game-container');
    
    // Trigger jump on pointerdown (handles mouse and touchscreen instantaneously)
    container.addEventListener('pointerdown', (e) => {
      // Ignore click/tap inputs when in username screen, start screen, or overlay screens
      if (this.state === this.STATE_USERNAME || 
          this.state === this.STATE_START || 
          this.state === this.STATE_GAMEOVER || 
          this.state === this.STATE_ADVENTURE_GAMEOVER || 
          this.state === this.STATE_RECOVERING) {
        return;
      }
      // Ignore click/tap on UI interactive elements (like sound toggle button)
      if (e.target.closest('#sound-btn')) {
        return;
      }
      this.handleAction();
    });

    // Prevent default touch behaviors (pinch to zoom, bounce scroll) during active gameplay only
    container.addEventListener('touchstart', (e) => {
      if (this.state === this.STATE_PLAYING) {
        e.preventDefault();
      }
    }, { passive: false });
  }

  setupUI() {
    // Sound Button Toggle
    const soundBtn = document.getElementById('sound-btn');
    const soundOnIcon = document.getElementById('sound-on-icon');
    const soundOffIcon = document.getElementById('sound-off-icon');

    // Update UI based on initial mute state
    const updateSoundUI = () => {
      if (this.audio.muted) {
        soundOnIcon.classList.add('hidden');
        soundOffIcon.classList.remove('hidden');
      } else {
        soundOnIcon.classList.remove('hidden');
        soundOffIcon.classList.add('hidden');
      }
    };
    updateSoundUI();

    soundBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // Avoid triggering jumps
      this.audio.init();
      const muted = this.audio.toggleMute();
      updateSoundUI();
    });

    // Revive buttons in Game Over overlay
    const revive5Btn = document.getElementById('revive-5-btn');
    const revive10Btn = document.getElementById('revive-10-btn');

    revive5Btn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.startRestSequence();
    });

    revive10Btn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.startAdSequence();
    });

    // Share Score Button in Brag Card
    const shareScoreBtn = document.getElementById('share-score-btn');
    if (shareScoreBtn) {
      shareScoreBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        this.audio.init();
        
        const score = this.score;
        const rank = this.getScoreRank(score);
        const shareText = `🍄 Spore Flight Record! 🍄\nI just achieved the rank of ${rank} with a high score of ${score} in Spore Flight! Can you beat my record?`;
        const shareUrl = window.location.href;

        if (navigator.share) {
          try {
            await navigator.share({
              title: 'Spore Flight Record!',
              text: shareText,
              url: shareUrl
            });
          } catch (err) {
            console.warn('Navigator share error, falling back:', err);
          }
        } else {
          try {
            await navigator.clipboard.writeText(`${shareText}\nPlay here: ${shareUrl}`);
            const originalText = shareScoreBtn.textContent;
            shareScoreBtn.textContent = "COPIED!";
            shareScoreBtn.style.borderColor = "#ffd700";
            shareScoreBtn.style.color = "#ffd700";
            setTimeout(() => {
              shareScoreBtn.textContent = originalText;
              shareScoreBtn.style.borderColor = "#00f2c3";
              shareScoreBtn.style.color = "#00f2c3";
            }, 2000);
          } catch (err) {
            console.error('Failed to copy text:', err);
          }
        }
      });
    }

    // Username Submission Bindings
    const submitBtn = document.getElementById('username-submit-btn');
    const usernameInput = document.getElementById('username-input');
    const usernameDisplay = document.getElementById('username-display');

    const handleUsernameSubmit = () => {
      console.log("Submitting username...");
      try {
        let name = usernameInput.value.trim();
        if (!name) {
          name = "SPORE";
        }
        storage.setItem('sporeflight_username', name);
        usernameDisplay.textContent = name;

        // Reset game variables (5 lives, 0 score)
        this.resetGame();
        
        // Go to start state
        this.state = this.STATE_START;
        
        // Update DOM visibility: hide username screen, show start overlay, show HUD
        document.getElementById('username-screen').classList.add('hidden');
        document.getElementById('start-screen').classList.remove('hidden');
        document.getElementById('hud').classList.remove('hidden');

        // Play chime sound
        this.audio.init();
        this.audio.playScore();
      } catch (err) {
        console.error("Error submitting username:", err);
      }
    };

    submitBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleUsernameSubmit();
    });

    usernameInput.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        handleUsernameSubmit();
      }
    });

    // Start button handler (user must click this to play/continue)
    const startGameBtn = document.getElementById('start-game-btn');
    if (startGameBtn) {
      startGameBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.state === this.STATE_START) {
          this.startGame();
        }
      });
    }

    // Shop buttons open/close bindings
    const shopBtn = document.getElementById('shop-btn');
    const closeShopBtn = document.getElementById('close-shop-btn');
    const shopScreen = document.getElementById('shop-screen');
    
    if (shopBtn) {
      shopBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.init();
        shopScreen.classList.remove('hidden');
        this.renderShop();
      });
    }
    
    if (closeShopBtn) {
      closeShopBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.init();
        shopScreen.classList.add('hidden');
      });
    }

    // Achievements buttons open/close bindings
    const achievementsBtn = document.getElementById('achievements-btn');
    const closeAchievementsBtn = document.getElementById('close-achievements-btn');
    const achievementsScreen = document.getElementById('achievements-screen');

    if (achievementsBtn) {
      achievementsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.init();
        achievementsScreen.classList.remove('hidden');
        this.renderAchievements();
      });
    }

    if (closeAchievementsBtn) {
      closeAchievementsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.init();
        achievementsScreen.classList.add('hidden');
      });
    }

    // Adventure mode bindings
    const adventureBtn = document.getElementById('adventure-btn');
    const lockModal = document.getElementById('unlock-adventure-modal');
    const levelsScreen = document.getElementById('levels-screen');
    const confirmUnlockBtn = document.getElementById('confirm-unlock-btn');
    const cancelUnlockBtn = document.getElementById('cancel-unlock-btn');
    const closeLevelsBtn = document.getElementById('close-levels-btn');

    if (adventureBtn) {
      adventureBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.init();
        if (this.adventureUnlocked) {
          levelsScreen.classList.remove('hidden');
        } else {
          this.updateDiamondsUI(); // Ensure balances are correct
          lockModal.classList.remove('hidden');
        }
      });
    }

    if (cancelUnlockBtn) {
      cancelUnlockBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.init();
        lockModal.classList.add('hidden');
      });
    }

    if (confirmUnlockBtn) {
      confirmUnlockBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.init();
        const costCoins = this.adventureUnlockCostCoins;
        const costDiamonds = this.adventureUnlockCostDiamonds;
        if (this.coins >= costCoins && this.diamonds >= costDiamonds) {
          this.coins -= costCoins;
          this.diamonds -= costDiamonds;
          this.adventureUnlocked = true;
          storage.setItem('sporeflight_coins', this.coins);
          storage.setItem('sporeflight_diamonds', this.diamonds);
          storage.setItem('sporeflight_adventure_unlocked', 'true');
          
          this.updateCoinsUI();
          this.updateDiamondsUI();
          this.updateAdventureUI();
          
          lockModal.classList.add('hidden');
          levelsScreen.classList.remove('hidden');
          
          // Play a nice success sound arpeggio
          this.audio.playScore();
        } else {
          // Play fail sound
          this.audio.playHit();
          
          // Flash modal border or show notification
          this.spawnNotification(
            this.canvas.clientWidth / 2,
            this.canvas.clientHeight * 0.4,
            'INSUFFICIENT FUNDS!',
            '#ff3c69',
            true
          );
        }
      });
    }

    if (closeLevelsBtn) {
      closeLevelsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.init();
        levelsScreen.classList.add('hidden');
        this.currentLevel = 0;
        this.resetGame(0);
        document.getElementById('start-screen').classList.remove('hidden');
        document.getElementById('hud').classList.remove('hidden');
      });
    }

    const adventureOverScreen = document.getElementById('adventure-over-screen');
    const adventureBackBtn = document.getElementById('adventure-back-btn');
    const adventureFlapBtn = document.getElementById('adventure-flap-btn');

    if (adventureBackBtn) {
      adventureBackBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.init();
        adventureOverScreen.classList.add('hidden');
        this.currentLevel = 0;
        this.resetGame(0);
        document.getElementById('start-screen').classList.remove('hidden');
        document.getElementById('hud').classList.remove('hidden');
      });
    }

    if (adventureFlapBtn) {
      adventureFlapBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.init();
        adventureOverScreen.classList.add('hidden');
        const livesLeft = this.lives;
        this.resetGame(0);
        if (livesLeft > 0) {
          this.lives = livesLeft;
          this.updateLivesUI();
        }
        this.startGame();
      });
    }

    // Level selection buttons
    const levelBtns = document.querySelectorAll('.level-select-btn');
    const levelDescName = document.getElementById('level-desc-name');
    const levelDescDetails = document.getElementById('level-desc-details');

    levelBtns.forEach(btn => {
      const showLevelDesc = () => {
        const level = parseInt(btn.getAttribute('data-level'), 10);
        const config = this.levelConfigs[level];
        if (config) {
          levelDescName.textContent = config.name;
          levelDescDetails.textContent = config.description;
          const themeName = config.theme;
          const themeColor = this.themeColors[themeName]?.moss || '#ffffff';
          levelDescName.style.color = themeColor;
          levelDescName.style.textShadow = `0 0 6px ${themeColor}66`;
        }
      };

      btn.addEventListener('mouseenter', showLevelDesc);
      btn.addEventListener('touchstart', showLevelDesc, { passive: true });

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.init();
        const level = parseInt(btn.getAttribute('data-level'), 10);
        this.currentLevel = level;
        
        levelsScreen.classList.add('hidden');
        this.resetGame(0);
        this.startGame();
      });
    });

    // Daily Quests UI Bindings
    const questsBtn = document.getElementById('quests-btn');
    const closeQuestsBtn = document.getElementById('close-quests-btn');
    const questsScreen = document.getElementById('quests-screen');

    if (questsBtn) {
      questsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.init();
        if (questsScreen) {
          questsScreen.classList.remove('hidden');
          this.renderDailyQuests();
        }
      });
    }

    if (closeQuestsBtn) {
      closeQuestsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.init();
        if (questsScreen) {
          questsScreen.classList.add('hidden');
        }
      });
    }
  }

  setupPageVisibility() {
    // Automatically pause/stop loop when app is hidden to prevent instant-death on return
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.isPaused = true;
      } else {
        if (this.isPaused) {
          this.isPaused = false;
          this.lastTime = null; // Reset timing on tab resume
          requestAnimationFrame((t) => this.loop(t));
        }
      }
    });
  }

  handleAction() {
    // Initialize Web Audio API on first touch/key
    this.audio.init();

    if (this.state === this.STATE_START) {
      this.startGame();
    } else if (this.state === this.STATE_PLAYING) {
      const activeSkin = this.skins.find(s => s.id === this.activeSkinId) || this.skins[0];
      this.player.jump(this.particles, this.audio, activeSkin.colors.glow);
      this.runFlaps++;
      this.incrementQuestProgress('flaps', 1);
    }
  }

  startGame() {
    this.state = this.STATE_PLAYING;
    
    // Hide Start Screen, Username Screen, show HUD and Game Over screen reset
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-over-screen').classList.add('hidden');
    const advScreen = document.getElementById('adventure-over-screen');
    if (advScreen) {
      advScreen.classList.add('hidden');
    }
    document.getElementById('username-screen').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
    
    this.player.reset();
    
    const activeSkin = this.skins.find(s => s.id === this.activeSkinId) || this.skins[0];
    this.player.jump(this.particles, this.audio, activeSkin.colors.glow);
    this.runFlaps++;
    this.incrementQuestProgress('flaps', 1);
  }

  resetGame(startingScore = 0) {
    if (this.restInterval) clearInterval(this.restInterval);
    if (this.adInterval) clearInterval(this.adInterval);
    
    const bragCard = document.getElementById('brag-card');
    if (bragCard) {
      bragCard.classList.add('hidden');
    }
    this.player.reset();
    this.obstacles = [];
    this.score = startingScore;
    this.obstacleCount = startingScore;

    // Reset combo system
    this.comboCount = 0;
    this.comboMultiplier = 1;
    this.comboTimer = 0;

    // Reset power-up states
    this.shieldActive = false;
    this.magnetActive = false;
    this.magnetTimer = 0;

    // Reset single-run stats
    this.runNearMisses = 0;
    this.runCoins = 0;
    this.runDiamonds = 0;
    this.obstaclesPassed = startingScore;
    this.runFlaps = 0;

    // Reset slow-motion, fever mode, and wind zones
    this.timeScale = 1.0;
    this.timeWarpTimer = 0;
    this.feverModeActive = false;
    this.powerUpTimer = 0;
    this.windZones = [];
    this.distanceSinceLastWind = 0;
    this.windWarningTimer = 0;

    const feverVignette = document.getElementById('fever-vignette');
    if (feverVignette) {
      feverVignette.classList.remove('active');
    }

    // Hide combo HUD indicator
    const comboContainer = document.getElementById('hud-combo-container');
    if (comboContainer) comboContainer.style.display = 'none';

    // Hide active power-up timers
    const magnetTimerBar = document.getElementById('hud-magnet-timer');
    if (magnetTimerBar) magnetTimerBar.style.display = 'none';

    const shieldIndicator = document.getElementById('hud-shield-indicator');
    if (shieldIndicator) shieldIndicator.style.display = 'none';

    this.checkPowerupsHudVisibility();

    const config = this.levelConfigs[this.currentLevel];
    if (this.currentLevel > 0) {
      this.baseSpeed = config.speed;
      this.currentSpeedMultiplier = config.speedMultiplier;
    } else {
      this.baseSpeed = this.startSpeed; // Reset speed back to starting speed
      this.currentSpeedMultiplier = 1.0 + Math.floor(startingScore / 10) * 0.1;
    }

    this.obstacleSpawnDistance = (config && config.spawnDistance) ? config.spawnDistance : 290;
    this.distanceSinceLastSpawn = this.obstacleSpawnDistance; // Spawn immediately
    this.gameDistance = 0; // Reset cumulative run distance
    document.getElementById('current-score').textContent = startingScore;
    const activeBest = this.currentLevel > 0 ? this.getLevelHighScore(this.currentLevel) : this.highScore;
    document.getElementById('best-score').textContent = activeBest;
    document.getElementById('start-best-score').textContent = this.highScore;
    document.getElementById('start-round-score').textContent = startingScore;
    this.particles.init();

    // Set background theme and init
    const themeName = config ? config.theme : 'classic';
    this.bg.setTheme(this.themeColors[themeName], themeName, this.themeColors);
    this.bg.init(startingScore);

    // Reset lives
    this.lives = 5;
    this.updateLivesUI();
    this.isInvulnerable = false;
    this.notifications = [];
    this.benchmarksPassed = { 25: false, 50: false, 75: false, 100: false };
    this.updateCoinsUI();
    this.updateDiamondsUI();
    this.updateAdventureUI();
    this.updateStartScreenForLevel();

    const levelBadge = document.getElementById('hud-level-badge');
    if (levelBadge) {
      if (this.currentLevel > 0) {
        levelBadge.textContent = "LEVEL " + this.currentLevel;
        levelBadge.classList.remove('hidden');
        const themeColor = this.themeColors[themeName]?.moss || '#ff3c69';
        levelBadge.style.color = themeColor;
        levelBadge.style.borderColor = themeColor + '4D';
        levelBadge.style.textShadow = `0 0 5px ${themeColor}80`;
      } else {
        levelBadge.classList.add('hidden');
      }
    }
  }

  hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r}, ${g}, ${b}`;
  }

  updateStartScreenForLevel() {
    const startGameBtn = document.getElementById('start-game-btn');
    const shopBtn = document.getElementById('shop-btn');
    const startSubMenu = shopBtn ? shopBtn.parentElement : null;
    const questsBtn = document.getElementById('quests-btn');
    const startScores = document.querySelector('.start-scores-container');

    if (this.currentLevel > 0) {
      const config = this.levelConfigs[this.currentLevel];
      const themeName = config ? config.theme : 'classic';
      const themeColor = this.themeColors[themeName]?.moss || '#00f2c3';

      if (startGameBtn) {
        startGameBtn.textContent = `CONTINUE LEVEL ${this.currentLevel}`;
        startGameBtn.style.color = themeColor;
        startGameBtn.style.borderColor = themeColor;
        startGameBtn.style.background = `rgba(${this.hexToRgb(themeColor)}, 0.15)`;
        startGameBtn.style.textShadow = `0 0 10px ${themeColor}`;
      }

      if (startSubMenu) startSubMenu.style.display = 'none';
      if (questsBtn) questsBtn.style.display = 'none';
      if (startScores) startScores.style.display = 'none';
    } else {
      if (startGameBtn) {
        startGameBtn.textContent = 'CLICK TO FLAP';
        startGameBtn.style.color = 'var(--color-neon-green)';
        startGameBtn.style.borderColor = '#00f2c3';
        startGameBtn.style.background = '';
        startGameBtn.style.textShadow = '0 0 10px rgba(0, 242, 195, 0.6)';
      }

      if (startSubMenu) startSubMenu.style.display = 'flex';
      if (questsBtn) questsBtn.style.display = 'flex';
      if (startScores) startScores.style.display = 'flex';
    }
  }

  triggerCollisionSequence() {
    // Switch to dying state to trigger falling animation
    this.state = this.STATE_DYING;
    this.player.eyesStatus = 'dead';
    
    // Disable Fever Mode during death sequence
    this.feverModeActive = false;
    const feverVignette = document.getElementById('fever-vignette');
    if (feverVignette) {
      feverVignette.classList.remove('active');
    }

    // Give a slight upward hit reaction bounce and side rotation
    this.player.vy = -2.2;
    this.player.rotation = 45 * Math.PI / 180;
    
    this.hasLandedOnDeath = false;

    // Trigger screen shake on collision
    this.shakeTimer = 18; // ~300ms
    this.shakeDuration = 18;
    this.shakeIntensity = 10;
  }

  handleHit() {
    this.lives--;
    this.updateLivesUI();

    if (this.lives <= 0) {
      // Reaching 0 lives always triggers standard Out of Breath screen
      this.triggerGameOver();
    } else {
      // Update round score on start screen overlay before clearing it
      document.getElementById('start-round-score').textContent = this.score;

      if (this.currentLevel === 0) {
        // Save High Score in case it was a new record
        if (this.score > this.highScore) {
          this.highScore = this.score;
          storage.setItem('sporeflight_highscore', this.highScore);
          document.getElementById('best-score').textContent = this.highScore;
          document.getElementById('start-best-score').textContent = this.highScore;
        }

        // Collision resets current round score back to 0
        this.score = 0;
        document.getElementById('current-score').textContent = '0';

        // Reset speed parameters based on level
        this.baseSpeed = this.startSpeed;
        this.currentSpeedMultiplier = 1.0;
        this.obstacleSpawnDistance = 290;

        // Clear obstacles on screen to prevent direct spawn deaths
        this.obstacles = [];
        this.distanceSinceLastSpawn = this.obstacleSpawnDistance; // Spawn immediately
        this.gameDistance = 0; // Reset cumulative distance for next run

        // Place player at starting position
        this.player.reset();

        // Transition to STATE_START so the game halts and waits for a click to play
        this.state = this.STATE_START;

        // Show start screen overlay
        this.updateStartScreenForLevel();
        document.getElementById('start-screen').classList.remove('hidden');
      } else {
        // Save Level High Score
        this.saveLevelHighScore(this.currentLevel, this.score);
        const activeBest = this.getLevelHighScore(this.currentLevel);
        document.getElementById('best-score').textContent = activeBest;

        // Collision in Adventure Mode with lives > 0 displays the 2 buttons: Menu & Flap
        this.triggerAdventureGameOver();
      }
    }
  }

  updateLivesUI() {
    const container = document.getElementById('lives-container');
    if (!container) return;
    container.innerHTML = '';
    
    const displaySlots = Math.max(5, this.lives);
    for (let i = 0; i < displaySlots; i++) {
      const span = document.createElement('span');
      span.className = 'heart-icon';
      if (i >= this.lives) {
        span.classList.add('lost');
      }
      
      // Inline SVG of a gorgeous 13x12 pixel art heart
      // Dynamically changes fill shades to a grayscale/muted palette if the heart is lost
      span.innerHTML = `
        <svg viewBox="0 0 13 12" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Outline -->
          <path d="M3 0h3v1h1V0h3v1h1v1h1v3h-1v1h-1v1h-1v1h-1v1h-1v1H5v-1H4v-1H3v-1H2v-1H1v-1H0V2h1V1h1V0h1Z" fill="#1a0003"/>
          <!-- Base Fill -->
          <path d="M3 1h3v1h1V1h3v1h1v3h-1v1h-1v1H9v1H8v1H7v1H6v-1H5v-1H4v-1H3v-1H2v-1H1V2h1V1h1Z" fill="${i < this.lives ? '#d32f2f' : '#455a64'}"/>
          <!-- Highlight/Shading -->
          <path d="M3 2h2v1H3V2Zm5 0h2v1H8V2ZM2 3h9v1H2V3Zm1 2h7v1H3V5Zm1 1h5v1H4V6Zm1 1h3v1H5V7Z" fill="${i < this.lives ? '#ff1744' : '#78909c'}"/>
          <!-- Highlight Pixel -->
          <rect x="2" y="2" width="1" height="1" fill="${i < this.lives ? '#ffffff' : '#b0bec5'}"/>
          <rect x="3" y="1" width="1" height="1" fill="${i < this.lives ? '#ffffff' : '#b0bec5'}"/>
        </svg>
      `;
      container.appendChild(span);
    }
  }

  triggerGameOver() {
    this.state = this.STATE_GAMEOVER;
    this.player.eyesStatus = 'dead';
    
    this.audio.playHit();
    this.particles.spawnCollisionSplash(this.player.x, this.player.y);

    const previousHighScore = this.highScore;
    let isNewRecord = false;
    // Save High Score
    if (this.score > this.highScore) {
      isNewRecord = true;
      this.highScore = this.score;
      storage.setItem('sporeflight_highscore', this.highScore);
      document.getElementById('best-score').textContent = this.highScore;
      document.getElementById('start-best-score').textContent = this.highScore;
    }

    // Set the round score reached during this round on the start screen
    document.getElementById('start-round-score').textContent = this.score;

    // Display values in UI overlay
    document.getElementById('over-final-score').textContent = this.score;
    document.getElementById('over-best-score').textContent = this.highScore;

    // Display brag card if new record is achieved
    const bragCard = document.getElementById('brag-card');
    if (bragCard) {
      if (isNewRecord) {
        bragCard.classList.remove('hidden');
        const badge = document.getElementById('brag-rank-badge');
        if (badge) {
          badge.textContent = this.getScoreRank(this.score);
        }
      } else {
        bragCard.classList.add('hidden');
      }
    }
    
    // Show game over overlay and hide score HUD
    document.getElementById('game-over-screen').classList.remove('hidden');
    document.getElementById('hud').classList.add('hidden');
    
    // Start Game Over canvas animation loop
    this.startGameOverAnimation();
  }

  getScoreRank(score) {
    if (score < 10) return "SPORE INITIATE";
    if (score < 25) return "SPORE CADET";
    if (score < 50) return "CANOPY PILOT";
    if (score < 75) return "CANOPY LEGEND";
    if (score < 100) return "BIOLUME CHAMPION";
    return "SPORE OVERLORD";
  }

  startGameOverAnimation() {
    const canvas = document.getElementById('tired-mushroom-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let startTime = null;
    const renderLoop = (timestamp) => {
      if (this.state !== this.STATE_GAMEOVER) {
        if (this.gameOverAnimId) {
          cancelAnimationFrame(this.gameOverAnimId);
          this.gameOverAnimId = null;
        }
        return;
      }
      if (!startTime) startTime = timestamp;
      const elapsedMs = timestamp - startTime;
      const ticks = elapsedMs / 16.67;

      // Draw the exhausted/tired mushroom character at 1.3 scale, centered
      this.drawRestMushroom(ctx, 'exhausted', ticks);
      
      this.gameOverAnimId = requestAnimationFrame(renderLoop);
    };

    if (this.gameOverAnimId) cancelAnimationFrame(this.gameOverAnimId);
    this.gameOverAnimId = requestAnimationFrame(renderLoop);
  }

  triggerAdventureGameOver() {
    this.state = this.STATE_ADVENTURE_GAMEOVER;
    this.player.eyesStatus = 'dead';
    
    this.audio.playHit();
    this.particles.spawnCollisionSplash(this.player.x, this.player.y);

    const config = this.levelConfigs[this.currentLevel];
    const themeName = config ? config.theme : 'classic';
    const themeColor = this.themeColors[themeName]?.moss || '#ff3c69';

    const titleEl = document.getElementById('adventure-over-title');
    if (titleEl) {
      if (this.lives > 0) {
        titleEl.innerHTML = `COLLISION!<br><span style="font-size: 1.15rem; color: #ffd700; text-shadow: 0 0 5px rgba(255, 215, 0, 0.4);">${this.lives} ${this.lives === 1 ? 'LIFE' : 'LIVES'} LEFT</span>`;
      } else {
        titleEl.textContent = 'COLLISION!';
      }
    }

    const levelNameEl = document.getElementById('adventure-level-name');
    const finalScoreEl = document.getElementById('adventure-final-score');
    if (levelNameEl) {
      levelNameEl.textContent = config ? config.name : `LEVEL ${this.currentLevel}`;
      levelNameEl.style.color = themeColor;
      levelNameEl.style.textShadow = `0 0 5px ${themeColor}80`;
    }
    if (finalScoreEl) {
      finalScoreEl.textContent = this.score;
    }

    document.getElementById('adventure-over-screen').classList.remove('hidden');
    document.getElementById('hud').classList.add('hidden');

    this.startAdventureGameOverAnimation();
    
    // Increment Adventure Run daily quest progress
    this.incrementQuestProgress('adventure-run', 1);
  }

  startAdventureGameOverAnimation() {
    const canvas = document.getElementById('adventure-mushroom-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let startTime = null;
    const renderLoop = (timestamp) => {
      if (this.state !== this.STATE_ADVENTURE_GAMEOVER) {
        if (this.adventureOverAnimId) {
          cancelAnimationFrame(this.adventureOverAnimId);
          this.adventureOverAnimId = null;
        }
        return;
      }
      if (!startTime) startTime = timestamp;
      const elapsedMs = timestamp - startTime;
      const ticks = elapsedMs / 16.67;

      // Draw the exhausted/tired mushroom character at 1.3 scale, centered
      this.drawRestMushroom(ctx, 'exhausted', ticks);
      
      this.adventureOverAnimId = requestAnimationFrame(renderLoop);
    };

    if (this.adventureOverAnimId) cancelAnimationFrame(this.adventureOverAnimId);
    this.adventureOverAnimId = requestAnimationFrame(renderLoop);
  }

  update(dt = 1.0) {
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
    }
    if (this.radialFlashTimer > 0) {
      this.radialFlashTimer -= dt;
    }

    // Only update gameplay updates if playing
    if (this.state === this.STATE_PLAYING) {
      // Update active power-up timers
      if (this.magnetActive) {
        this.magnetTimer -= dt / 60;
        
        // Update Magnet HUD progress bar
        const magnetProgress = document.getElementById('hud-magnet-progress');
        if (magnetProgress) {
          const percent = Math.max(0, (this.magnetTimer / 10.0) * 100);
          magnetProgress.style.width = `${percent}%`;
        }
        
        if (this.magnetTimer <= 0) {
          this.magnetActive = false;
          this.magnetTimer = 0;
          
          // Hide magnet timer bar
          const magnetTimerBar = document.getElementById('hud-magnet-timer');
          if (magnetTimerBar) magnetTimerBar.style.display = 'none';
          
          this.checkPowerupsHudVisibility();
        }
      }

      // Update combo timer
      if (this.comboCount > 0 && !this.feverModeActive) {
        this.comboTimer -= dt / 60;
        if (this.comboTimer <= 0) {
          this.comboCount = 0;
          this.comboTimer = 0;
          
          // Hide combo HUD indicator
          const comboContainer = document.getElementById('hud-combo-container');
          if (comboContainer) {
            comboContainer.style.display = 'none';
          }
        }
      }

      // Update Power Up timer decay
      if (this.feverModeActive) {
        this.powerUpTimer -= dt / 60;
        if (this.powerUpTimer <= 0) {
          this.feverModeActive = false;
          this.powerUpTimer = 0;
          const feverVignette = document.getElementById('fever-vignette');
          if (feverVignette) {
            feverVignette.classList.remove('active');
          }
          this.spawnNotification(this.player.x, this.player.y - 65, "POWER UP EXPIRED", "#b0bec5", true);
        }
      }

      // Continuous rainbow trailing behind player during Power Up
      if (this.feverModeActive) {
        const spawnChance = 0.85;
        if (Math.random() < spawnChance * dt) {
          this.particles.spawnRainbowTrail(this.player.x, this.player.y);
        }
      }

      // Increase speed progressively during gameplay
      this.baseSpeed = Math.min(this.maxSpeed, this.baseSpeed + this.speedAcceleration * dt);

      // Target multiplier increases by 10% (0.1) for every 10 obstacles passed
      const targetMultiplier = 1.0 + Math.floor(this.obstaclesPassed / 10) * 0.1;

      // Seamlessly transition the speed multiplier over frames to avoid stutters
      if (this.currentSpeedMultiplier < targetMultiplier) {
        this.currentSpeedMultiplier = Math.min(targetMultiplier, this.currentSpeedMultiplier + 0.002 * dt);
      } else if (this.currentSpeedMultiplier > targetMultiplier) {
        this.currentSpeedMultiplier = Math.max(targetMultiplier, this.currentSpeedMultiplier - 0.002 * dt);
      }

      const activeSpeed = this.baseSpeed * this.currentSpeedMultiplier;

      // Ensure player X is set to active gameplay position
      this.player.x = this.canvas.clientWidth * 0.28;
      
      // Track cumulative distance for root and death mapping
      this.gameDistance += activeSpeed * dt;

      // Update invulnerability status
      if (this.isInvulnerable) {
        if (Date.now() - this.invulnerabilityTimer > this.invulnerabilityDuration) {
          this.isInvulnerable = false;
        }
      }

      this.bg.update(activeSpeed, this.obstaclesPassed, dt, this.feverModeActive);
      this.particles.update(dt, this.feverModeActive);

      // Spawn and update wind zones
      this.distanceSinceLastWind += activeSpeed * dt;
      const windInterval = 550 + Math.random() * 250;
      const windEnabled = this.currentLevel > 0 && (this.levelConfigs[this.currentLevel].name === 'CANOPY WINDS' || this.levelConfigs[this.currentLevel].name === 'BIOLUME STORM');
      if (windEnabled && this.distanceSinceLastWind >= windInterval) {
        const type = Math.random() < 0.5 ? 'updraft' : 'downdraft';
        const width = 80 + Math.random() * 40;
        this.windZones.push(new WindZone(this.canvas, this.canvas.clientWidth, width, type));
        this.distanceSinceLastWind = 0;
      }

      // Update and check wind zones
      for (let i = this.windZones.length - 1; i >= 0; i--) {
        const zone = this.windZones[i];
        zone.update(activeSpeed, dt);

        if (zone.containsPlayer(this.player)) {
          // Apply vertical acceleration
          const force = zone.type === 'updraft' ? -0.15 : 0.15;
          this.player.vy += force * dt;

          // Print warning (cool down of 60 frames)
          if (!this.windWarningTimer || this.windWarningTimer <= 0) {
            const warningText = zone.type === 'updraft' ? 'UPDRAFT!' : 'DOWNDRAFT!';
            const warningColor = zone.type === 'updraft' ? '#00f2c3' : '#ff3c69';
            this.spawnNotification(this.player.x, this.player.y - 30, warningText, warningColor, true);
            this.windWarningTimer = 60; // 60 frames cooldown
          }
        }

        // Remove if off-screen
        if (zone.x + zone.width < 0) {
          this.windZones.splice(i, 1);
        }
      }

      if (this.windWarningTimer > 0) {
        this.windWarningTimer -= dt;
      }

      this.player.update(dt);

      const groundY = this.canvas.clientHeight - this.groundHeight;

      // Check collisions with ground or ceiling boundary
      if (this.player.y + this.player.radius >= groundY) {
        this.player.y = groundY - this.player.radius;
        if (!this.isInvulnerable) {
          this.triggerCollisionSequence();
          return;
        }
      }
      if (this.player.y - this.player.radius <= 0) {
        this.player.y = this.player.radius;
        this.player.vy = 0.5; // push down softly
      }

      // Spawn and update obstacles
      this.distanceSinceLastSpawn += activeSpeed * dt;
      if (this.distanceSinceLastSpawn >= this.obstacleSpawnDistance) {
        const lastObstacle = this.obstacles[this.obstacles.length - 1];
        const lastCenter = lastObstacle ? lastObstacle.gapCenter : null;
        this.obstacleCount++;
        this.obstacles.push(new RootObstacle(
          this.canvas,
          this.canvas.clientWidth,
          lastCenter,
          this.score,
          this.obstacleCount,
          this.levelConfigs[this.currentLevel],
          this.themeColors
        ));
        this.distanceSinceLastSpawn = 0;
      }

      // First, update all obstacles
      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        this.obstacles[i].update(activeSpeed, dt);
      }

      // First pass: check collisions for all obstacles. If collision triggers, handle it and return/break.
      let collisionThisFrame = false;
      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        const obstacle = this.obstacles[i];
        if (!this.isInvulnerable && obstacle.collidesWithCircle(this.player.x, this.player.y, this.player.radius, groundY)) {
          collisionThisFrame = true;
          if (this.shieldActive) {
            this.popShield();
            break; // A collision occurred (shield popped). The player is now invulnerable, so check no more collisions.
          } else {
            this.triggerCollisionSequence();
            return; // Terminate update immediately, no coin collection, score increment, or near misses happen.
          }
        }
      }

      // Second pass: handle coin/item collection, score, near-misses, and removal.
      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        const obstacle = this.obstacles[i];

        // Draw coins and diamonds toward the player if magnet is active
        if (this.magnetActive) {
          // Attract coins in the coinsList
          if (obstacle.hasCoin && obstacle.coinsList) {
            obstacle.coinsList.forEach(coin => {
              if (!coin.collected) {
                const coinX = obstacle.x + obstacle.xOffset + coin.xOffset;
                const coinY = coin.y;
                const dx = this.player.x - coinX;
                const dy = this.player.y - coinY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 260) { // Stronger magnet range
                  const force = 0.85 * dt; // Stronger magnet force
                  coin.magnetVx = (coin.magnetVx || 0) + (dx / dist) * force;
                  coin.magnetVy = (coin.magnetVy || 0) + (dy / dist) * force;
                  coin.magnetVx *= Math.pow(0.85, dt);
                  coin.magnetVy *= Math.pow(0.85, dt);
                  coin.xOffset += coin.magnetVx * dt;
                  coin.y += coin.magnetVy * dt;
                }
              }
            });
          }

          // Attract diamonds/shields/magnets in the gap
          if ((obstacle.hasDiamond && !obstacle.diamondCollected) || ((obstacle.hasShield || obstacle.hasMagnet) && !obstacle.coinCollected)) {
            const itemX = obstacle.x + obstacle.xOffset + obstacle.coinXOffset;
            const itemY = obstacle.coinY;
            const dx = this.player.x - itemX;
            const dy = this.player.y - itemY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 260) { // Stronger magnet range
              const force = 0.85 * dt; // Stronger magnet force
              obstacle.magnetVx = (obstacle.magnetVx || 0) + (dx / dist) * force;
              obstacle.magnetVy = (obstacle.magnetVy || 0) + (dy / dist) * force;
              obstacle.magnetVx *= Math.pow(0.85, dt);
              obstacle.magnetVy *= Math.pow(0.85, dt);
              obstacle.coinXOffset += obstacle.magnetVx * dt;
              obstacle.coinYOffset += obstacle.magnetVy * dt;
              obstacle.coinY = obstacle.gapCenter + obstacle.coinYOffset;
            }
          }
        }

        // Score increment when passing obstacles successfully
        if (!obstacle.passed && obstacle.x + obstacle.xOffset + obstacle.width < this.player.x) {
          obstacle.passed = true;
          const scoreGained = 1;
          this.score += scoreGained;
          this.obstaclesPassed++;
          document.getElementById('current-score').textContent = this.score;
          
          this.incrementQuestProgress('score', scoreGained);

          if (this.currentLevel === 0) {
            if (this.score > this.highScore) {
              this.highScore = this.score;
              document.getElementById('best-score').textContent = this.highScore;
              document.getElementById('start-best-score').textContent = this.highScore;
              storage.setItem('sporeflight_highscore', this.highScore);
            }
          } else {
            this.saveLevelHighScore(this.currentLevel, this.score);
            const activeBest = this.getLevelHighScore(this.currentLevel);
            document.getElementById('best-score').textContent = activeBest;
          }

          this.audio.playScore();
          
          // Check for point benchmarks
          this.checkBenchmarks();
        }

        // Check coin collision
        if (obstacle.hasCoin && obstacle.coinsList) {
          obstacle.coinsList.forEach(coin => {
            if (!coin.collected) {
              const coinX = obstacle.x + obstacle.xOffset + coin.xOffset;
              const coinY = coin.y;
              const distSq = (this.player.x - coinX) ** 2 + (this.player.y - coinY) ** 2;
              const minDist = (this.player.radius + obstacle.coinRadius) * 0.7; // Harder collection threshold (x0.7)
              if (distSq < minDist ** 2) {
                this.collectSingleCoin(obstacle, coin);
              }
            }
          });
        }

        // Check diamond collision
        if (obstacle.hasDiamond && !obstacle.diamondCollected) {
          const diamondX = obstacle.x + obstacle.xOffset + obstacle.coinXOffset;
          const diamondY = obstacle.coinY;
          const distSq = (this.player.x - diamondX) ** 2 + (this.player.y - diamondY) ** 2;
          const minDist = (this.player.radius + obstacle.coinRadius) * 0.7; // Harder collection threshold (x0.7)
          if (distSq < minDist ** 2) {
            this.collectDiamond(obstacle);
          }
        }

        // Check shield collision
        if (obstacle.hasShield && !obstacle.coinCollected) {
          const shieldX = obstacle.x + obstacle.xOffset + obstacle.coinXOffset;
          const shieldY = obstacle.coinY;
          const distSq = (this.player.x - shieldX) ** 2 + (this.player.y - shieldY) ** 2;
          const minDist = (this.player.radius + obstacle.coinRadius) * 0.7; // Harder collection threshold (x0.7)
          if (distSq < minDist ** 2) {
            this.collectShield(obstacle);
          }
        }

        // Check magnet collision
        if (obstacle.hasMagnet && !obstacle.coinCollected) {
          const magnetX = obstacle.x + obstacle.xOffset + obstacle.coinXOffset;
          const magnetY = obstacle.coinY;
          const distSq = (this.player.x - magnetX) ** 2 + (this.player.y - magnetY) ** 2;
          const minDist = (this.player.radius + obstacle.coinRadius) * 0.7; // Harder collection threshold (x0.7)
          if (distSq < minDist ** 2) {
            this.collectMagnet(obstacle);
          }
        }

        // Check near miss (only if we didn't collide on any obstacle this frame)
        if (!this.isInvulnerable && !collisionThisFrame && obstacle.checkNearMiss(this.player.x, this.player.y, this.player.radius, groundY)) {
          this.triggerNearMiss();
        }

        // Delete off-screen obstacles (keep it if it has an uncollected coin/diamond/shield/magnet still on screen)
        const coinOnScreen = obstacle.hasCoin && !obstacle.coinCollected && (obstacle.x + obstacle.xOffset + obstacle.coinXOffset + obstacle.coinRadius > -10);
        const diamondOnScreen = obstacle.hasDiamond && !obstacle.diamondCollected && (obstacle.x + obstacle.xOffset + obstacle.coinXOffset + obstacle.coinRadius > -10);
        const shieldOnScreen = obstacle.hasShield && !obstacle.coinCollected && (obstacle.x + obstacle.xOffset + obstacle.coinXOffset + obstacle.coinRadius > -10);
        const magnetOnScreen = obstacle.hasMagnet && !obstacle.coinCollected && (obstacle.x + obstacle.xOffset + obstacle.coinXOffset + obstacle.coinRadius > -10);
        
        if (obstacle.x + obstacle.xOffset + obstacle.width < -20 && !coinOnScreen && !diamondOnScreen && !shieldOnScreen && !magnetOnScreen) {
          this.obstacles.splice(i, 1);
        }
      }

      this.checkAchievements();
    } else if (this.state === this.STATE_DYING) {
      // Game freeze except background ambient spores and the falling player
      this.bg.update(0, this.obstaclesPassed, dt);
      this.particles.update(dt);
      this.player.update(dt);

      const groundY = this.canvas.clientHeight - this.groundHeight;
      if (this.player.y + this.player.radius >= groundY) {
        this.player.y = groundY - this.player.radius;
        this.player.vy = 0;

        if (!this.hasLandedOnDeath) {
          this.hasLandedOnDeath = true;

          // Play crash sound upon impact
          this.audio.playHit();

          // Spore dispersion (collision splash particles) on impact point
          this.particles.spawnCollisionSplash(this.player.x, this.player.y);

          // Add death coordinate marker (absolute distance in game world)
          const deathX = this.gameDistance + this.player.x;
          this.deathPoints.push(deathX);
          if (this.deathPoints.length > 15) {
            this.deathPoints.shift();
          }
          try {
            storage.setItem('sporeflight_deaths', JSON.stringify(this.deathPoints));
          } catch (e) {
            console.warn('Failed to save death points', e);
          }

          // Delay 1 second to let user see the impact and growing mushrooms before screen changes
          setTimeout(() => {
            this.handleHit();
          }, 1000);
        }
      }
    } else if (this.state === this.STATE_START) {
      // Idle screen animations with hovering player
      this.bg.update(0, this.obstaclesPassed, dt);
      this.particles.update(dt);
      this.player.updateIdle(dt);
    } else {
      // Idle screen animations: background spores still float, but background stands still
      this.bg.update(0, this.obstaclesPassed, dt);
      this.particles.update(dt);
    }

    // Update floating notifications
    for (let i = this.notifications.length - 1; i >= 0; i--) {
      const n = this.notifications[i];
      n.y += n.vy * dt;
      n.life -= n.decay * dt;
      n.alpha = Math.max(0, n.life);
      if (n.life <= 0) {
        this.notifications.splice(i, 1);
      }
    }
  }

  // Draw scrolling mossy ground
  drawGround(ctx) {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    const groundY = height - this.groundHeight;

    ctx.save();
    
    // Draw base ground
    const groundGrad = ctx.createLinearGradient(0, groundY, 0, height);
    groundGrad.addColorStop(0, '#102d27');
    groundGrad.addColorStop(0.3, '#071815');
    groundGrad.addColorStop(1, '#020706');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, groundY, width, this.groundHeight);

    // Draw scrolling glowing moss line on top of ground
    const scrollOffset = (this.bg.layers[2] ? this.bg.layers[2].scrollVal : 0) * 1.5 % width;
    
    ctx.strokeStyle = '#00f2c3';
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#00f2c3';
    ctx.lineWidth = 3.0;
    
    ctx.beginPath();
    // Moss wave path
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= width + 10; x += 15) {
      const waveX = (x + scrollOffset) % width;
      const waveY = groundY + Math.sin((x + scrollOffset) * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, waveY);
      else ctx.lineTo(x, waveY);
    }
    ctx.stroke();

    ctx.restore();
  }

  drawLittleMushroom(ctx, x, y, size = 1.0, colors = null) {
    if (!colors) {
      colors = {
        capMain: '#e02476',
        spots: '#00f2c3'
      };
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);

    // 1. Stem (cream white)
    ctx.fillStyle = '#f9f5eb';
    ctx.beginPath();
    ctx.roundRect(-2, -5, 4, 6, 2);
    ctx.fill();

    // 2. Cap (neon red/magenta - dynamic)
    ctx.fillStyle = colors.capMain;
    ctx.beginPath();
    ctx.arc(0, -5, 4, Math.PI, 0); // half circle cap
    ctx.fill();
    
    // 3. Spots (tiny glowing dot on the cap center - dynamic)
    ctx.fillStyle = colors.spots;
    ctx.beginPath();
    ctx.arc(0, -7, 0.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawDeathMarkers(ctx) {
    const groundY = this.canvas.clientHeight - this.groundHeight;
    const activeSkin = this.skins.find(s => s.id === this.activeSkinId) || this.skins[0];
    const colors = activeSkin.colors;
    ctx.save();
    
    this.deathPoints.forEach(deathX => {
      // Calculate coordinate relative to player scroll position (gameDistance)
      const rx = deathX - this.gameDistance;
      
      // Render only if currently visible inside the viewport bounds (plus buffer)
      if (rx > -50 && rx < this.canvas.clientWidth + 50) {
        // Draw soft bioluminescent glow under the cluster matching equipped skin's glow
        const glowGrad = ctx.createRadialGradient(rx, groundY, 1, rx, groundY, 20);
        glowGrad.addColorStop(0, this.player.hexToRgba(colors.glow, 0.22));
        glowGrad.addColorStop(1, this.player.hexToRgba(colors.glow, 0));
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(rx, groundY, 20, 0, Math.PI * 2);
        ctx.fill();

        // Spawn a small group/cluster of 3 tiny mushrooms in equipped skin color
        this.drawLittleMushroom(ctx, rx - 14, groundY, 1.1, colors);
        this.drawLittleMushroom(ctx, rx, groundY + 1, 1.6, colors);
        this.drawLittleMushroom(ctx, rx + 14, groundY, 1.3, colors);
      }
    });
    
    ctx.restore();
  }

  render() {
    this.ctx.clearRect(0, 0, this.canvas.clientWidth, this.canvas.clientHeight);

    this.ctx.save();
    if (this.shakeTimer > 0) {
      const dx = (Math.random() - 0.5) * this.shakeIntensity;
      const dy = (Math.random() - 0.5) * this.shakeIntensity;
      this.ctx.translate(dx, dy);
    }



    // Draw Parallax Layers
    this.bg.drawLayer(this.ctx, 0); // Sky + Stars
    this.bg.drawLayer(this.ctx, 1); // Far canopy
    this.bg.drawLayer(this.ctx, 2); // Mid canopy

    // Draw level 2 custom image background (crossfaded on top of layers 0, 1, 2)
    this.bg.drawLevel2(this.ctx);

    // Spores float in front of the trees, but behind roots and character
    this.particles.drawAmbient(this.ctx);

    // Draw wind zones
    this.windZones.forEach(zone => zone.draw(this.ctx));

    // Draw obstacles
    const groundY = this.canvas.clientHeight - this.groundHeight;
    this.obstacles.forEach(obstacle => {
      obstacle.draw(this.ctx, groundY);
    });

    // Draw player
    const activeSkin = this.skins.find(s => s.id === this.activeSkinId) || this.skins[0];
    this.player.draw(this.ctx, this.isInvulnerable, activeSkin.colors, this.feverModeActive ? 5 : 1, this.shieldActive, this.magnetActive);

    // Draw foreground ground layer
    this.drawGround(this.ctx);

    // Draw little mushrooms marking previous deaths on top of the ground
    this.drawDeathMarkers(this.ctx);

    // Draw active explosion/splash effects on top of everything
    this.particles.drawEffects(this.ctx);

    // Draw floating notifications
    this.drawNotifications(this.ctx);

    this.ctx.restore();

    // Draw screen-edge vignette/radial flash outside the shake coordinate frame
    this.drawRadialFlash(this.ctx);
  }

  drawRadialFlash(ctx) {
    if (this.radialFlashTimer <= 0 || this.radialFlashDuration <= 0) return;

    const progress = this.radialFlashTimer / this.radialFlashDuration; // starts at 1, goes down to 0
    const alpha = progress * 0.45; // max opacity

    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;

    const grad = ctx.createRadialGradient(
      w / 2, h / 2, Math.min(w, h) * 0.25,
      w / 2, h / 2, Math.max(w, h) * 0.7
    );
    
    const colorRGB = this.radialFlashColor;
    grad.addColorStop(0, `rgba(${colorRGB}, 0)`);
    grad.addColorStop(1, `rgba(${colorRGB}, ${alpha})`);

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  loop(timestamp) {
    if (this.isPaused) return;

    if (!this.lastTime) {
      this.lastTime = timestamp;
      this.update(1.0); // Assume standard single frame update on first tick
      this.render();
      requestAnimationFrame((t) => this.loop(t));
      return;
    }

    // Calculate time delta normalized to standard 60fps frame rate (16.67ms)
    const elapsedMs = timestamp - this.lastTime;
    let dt = elapsedMs / 16.67;
    // Cap dt to prevent massive physics jumps on long lag spikes or tab suspensions
    if (dt > 4) dt = 4;
    this.lastTime = timestamp;

    if (this.timeWarpTimer > 0) {
      this.timeWarpTimer -= elapsedMs;
      if (this.timeWarpTimer <= 0) {
        this.timeWarpTimer = 0;
        this.timeScale = 1.0;
      }
      dt *= this.timeScale;
    }

    this.update(dt);
    this.render();

    requestAnimationFrame((t) => this.loop(t));
  }

  drawRestMushroom(ctx, state, time) {
    const activeSkin = this.skins.find(s => s.id === this.activeSkinId) || this.skins[0];
    const colors = activeSkin.colors;

    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.clearRect(0, 0, w, h);
    
    ctx.save();
    // Translate to center of canvas (perfectly visually centered in the middle of the circle timer)
    ctx.translate(w / 2, h / 2 + 1);
    
    // Scale down to 1.3 to make the mushroom smaller in the middle of the circle
    ctx.scale(1.3, 1.3);
    
    // Reusable character drawing helpers
    const drawStem = (throatGulp = 0) => {
      ctx.fillStyle = '#f9f5eb'; // Cream white
      ctx.beginPath();
      ctx.roundRect(-8 - throatGulp * 0.5, -4, 16 + throatGulp, 26, 8);
      ctx.fill();

      // Stem bottom shading
      const stemShade = ctx.createLinearGradient(0, 10, 0, 22);
      stemShade.addColorStop(0, 'rgba(213, 207, 192, 0)');
      stemShade.addColorStop(1, 'rgba(213, 207, 192, 0.7)');
      ctx.fillStyle = stemShade;
      ctx.beginPath();
      ctx.roundRect(-8 - throatGulp * 0.5, -4, 16 + throatGulp, 26, 8);
      ctx.fill();
    };

    const drawCap = (glowPulse) => {
      ctx.save();
      ctx.shadowBlur = 12 + Math.sin(glowPulse) * 4;
      ctx.shadowColor = colors.glow;

      const capGrad = ctx.createRadialGradient(-6, -16, 5, 0, -10, 28);
      capGrad.addColorStop(0, colors.capLight); // Light neon center
      capGrad.addColorStop(0.7, colors.capMain); // Magenta body
      capGrad.addColorStop(1, colors.capDark); // Dark shadow bottom
      
      ctx.fillStyle = capGrad;
      ctx.beginPath();
      ctx.moveTo(-22, -4);
      ctx.quadraticCurveTo(-22, -26, 0, -26);
      ctx.quadraticCurveTo(22, -26, 22, -4);
      ctx.quadraticCurveTo(18, 0, 0, 0);
      ctx.quadraticCurveTo(-18, 0, -22, -4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Bioluminescent Spots on the Cap (only 2 spots)
      ctx.fillStyle = colors.spots;
      ctx.save();
      ctx.shadowBlur = 6;
      ctx.shadowColor = colors.spots;
      ctx.beginPath();
      ctx.arc(-6, -14, 4.2, 0, Math.PI * 2); // Left spot (larger)
      ctx.arc(6, -10, 2.8, 0, Math.PI * 2);  // Right spot (smaller)
      ctx.fill();
      ctx.restore();
    };

    // Shared eye drawing function: only 2 small black ovals (vertically elongated)
    const drawOvalEyes = (eyeOffset = 0) => {
      ctx.fillStyle = '#051210';
      ctx.beginPath();
      ctx.ellipse(-5, 6 + eyeOffset, 1.3, 2.5, 0, 0, Math.PI * 2);
      ctx.ellipse(5, 6 + eyeOffset, 1.3, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    if (state === 'exhausted') {
      // Lying down flat on its side, wiggling slightly
      ctx.translate(0, 8);
      ctx.rotate(78 * Math.PI / 180);
      
      const wiggle = Math.sin(time * 0.1) * 0.02;
      ctx.rotate(wiggle);

      drawStem();
      drawCap(time * 0.08);
      drawOvalEyes();

      // Rolling teardrop dropping down from left eye (local space)
      const tearAge = time % 25;
      const tearProgress = tearAge / 25;
      const tearY = 8 + tearProgress * 6;
      ctx.fillStyle = '#00baff';
      ctx.beginPath();
      ctx.arc(-5, tearY, 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Sweat drop sliding down the cap
      const sweatAge = (time + 10) % 30;
      const sweatProgress = sweatAge / 30;
      const sweatY = -12 + sweatProgress * 10;
      ctx.fillStyle = 'rgba(0, 186, 255, 0.7)';
      ctx.beginPath();
      ctx.arc(12, sweatY, 1.0, 0, Math.PI * 2);
      ctx.fill();

      // Dizzy halo ring of tiny stars rotating above its head
      ctx.save();
      ctx.translate(-2, -30);
      ctx.strokeStyle = 'rgba(255, 235, 59, 0.4)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 3, -15 * Math.PI / 180, 0, Math.PI * 2);
      ctx.stroke();

      const starAngle = time * 0.12;
      ctx.fillStyle = '#ffeb3b';
      const drawHaloStar = (hx, hy) => {
        ctx.beginPath();
        ctx.arc(hx, hy, 1.2, 0, Math.PI * 2);
        ctx.fill();
      };
      drawHaloStar(Math.cos(starAngle) * 10, Math.sin(starAngle) * 3);
      drawHaloStar(-Math.cos(starAngle) * 10, -Math.sin(starAngle) * 3);
      ctx.restore();

    } else if (state === 'sitting') {
      // Sitting upright, breathing heavily (squish & stretch)
      ctx.translate(0, 8);
      const breathing = Math.sin(time * 0.12);
      const squishX = 1.05 + breathing * 0.03;
      const squishY = 0.95 - breathing * 0.03;
      ctx.scale(squishX, squishY);

      drawStem();
      drawCap(time * 0.08);
      drawOvalEyes();

      // Floating Zzzs
      ctx.fillStyle = 'rgba(0, 242, 195, 0.75)';
      ctx.font = 'bold 8px "Outfit", sans-serif';
      for (let i = 0; i < 3; i++) {
        const zAge = (time + i * 18) % 54;
        const zProgress = zAge / 54;
        const zAlpha = 1 - zProgress;
        const zScale = 0.5 + zProgress * 0.7;
        const zX = 12 + Math.sin(time * 0.08 + i) * 4 + zProgress * 10;
        const zY = -24 - zProgress * 18;
        
        ctx.save();
        ctx.fillStyle = `rgba(0, 242, 195, ${zAlpha})`;
        ctx.translate(zX, zY);
        ctx.scale(zScale, zScale);
        ctx.fillText('Z', 0, 0);
        ctx.restore();
      }

    } else if (state === 'drinking') {
      // Sitting tilted back slightly
      const cupAge = time % 45;
      let cupTilt = 0;
      if (cupAge < 15) {
        cupTilt = (cupAge / 15) * 1.15;
      } else if (cupAge >= 15 && cupAge < 30) {
        cupTilt = 1.15 + Math.sin(time * 0.4) * 0.1;
      } else {
        cupTilt = 1.15 * (1 - (cupAge - 30) / 15);
      }

      ctx.translate(0, 8);
      const isDrinking = (cupAge >= 15 && cupAge < 30);
      const bodyTilt = isDrinking ? -6 * Math.PI / 180 : -2 * Math.PI / 180;
      ctx.rotate(bodyTilt);

      // Neck gulping animation scale
      const throatGulp = isDrinking ? Math.max(0, Math.sin(time * 0.4)) * 1.8 : 0;
      drawStem(throatGulp);
      drawCap(time * 0.08);
      drawOvalEyes();

      // Floating tilting cup (no arms)
      const cupX = 6 - (cupTilt / 1.15) * 5;
      const cupY = 8 - (cupTilt / 1.15) * 4;

      ctx.save();
      ctx.translate(cupX, cupY);
      ctx.rotate(-cupTilt);

      ctx.fillStyle = '#a1887f'; // wooden cup brown
      ctx.beginPath();
      ctx.roundRect(-4.5, -4.5, 9, 9, 2);
      ctx.fill();

      ctx.strokeStyle = '#8d6e63';
      ctx.lineWidth = 1.0;
      ctx.strokeRect(-4.5, -4.5, 9, 9);

      // Handle
      ctx.beginPath();
      ctx.arc(4.5, 0, 2.2, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();

      // Forest water level
      ctx.fillStyle = '#00baff';
      ctx.fillRect(-3.5, -3.8, 7, 2.2);

      ctx.restore();

      // Dropping blue water droplets
      if (isDrinking && (time % 8 < 5)) {
        const dropProgress = (time % 8) / 8;
        const dropX = cupX - 1.5 - dropProgress * 3.5;
        const dropY = cupY + 2 + dropProgress * 4.5;
        ctx.fillStyle = '#00baff';
        ctx.beginPath();
        ctx.arc(dropX, dropY, 1.0, 0, Math.PI * 2);
        ctx.fill();
      }

    } else if (state === 'standing') {
      // Hopping celebration
      const hopCycle = time * 0.22;
      const hopY = Math.min(0, Math.sin(hopCycle) * 8);
      ctx.translate(0, 8 + hopY);

      let squishX = 1.0;
      let squishY = 1.0;
      if (hopY < 0) {
        squishX = 0.94;
        squishY = 1.06;
      } else {
        const landSquish = Math.max(0, Math.sin(hopCycle));
        squishX = 1.0 + landSquish * 0.06;
        squishY = 1.0 - landSquish * 0.06;
      }
      ctx.scale(squishX, squishY);

      drawStem();
      drawCap(time * 0.08);
      drawOvalEyes();

      // Draw floating sparkles
      const drawLocalSparkle = (sx, sy, r, rot, alpha) => {
        ctx.save();
        ctx.fillStyle = `rgba(0, 242, 195, ${alpha})`;
        ctx.shadowColor = '#00f2c3';
        ctx.shadowBlur = 3;
        ctx.translate(sx, sy);
        ctx.rotate(rot);
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          ctx.lineTo(0, -r);
          ctx.lineTo(r * 0.28, -r * 0.28);
          ctx.rotate(Math.PI / 2);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      drawLocalSparkle(-18, -14, 2.5 + Math.sin(time * 0.15) * 1.0, time * 0.05, 0.85);
      drawLocalSparkle(18, -10, 3.2 + Math.cos(time * 0.15) * 1.0, -time * 0.06, 0.9);
      drawLocalSparkle(-15, 14, 2.2 + Math.sin(time * 0.2) * 0.6, time * 0.04, 0.7);
      drawLocalSparkle(16, 12, 2.2 + Math.cos(time * 0.2) * 0.6, -time * 0.03, 0.75);
    }

    ctx.restore();
  }

  startRestSequence() {
    this.state = this.STATE_RECOVERING; // Lock normal playing interactions
    
    document.getElementById('game-over-screen').classList.add('hidden');
    document.getElementById('rest-screen').classList.remove('hidden');
    
    this.restTimeLeft = 60.0;
    this.hasLandedOnDeath = false;
    
    const canvas = document.getElementById('rest-animation-canvas');
    const ctx = canvas.getContext('2d');
    const progressCircle = document.getElementById('timer-progress');
    const timerText = document.getElementById('timer-text');
    const statusText = document.getElementById('rest-status-text');
    
    const updateRestTimer = () => {
      if (this.restTimeLeft <= 0) {
        clearInterval(this.restInterval);
        if (this.restAnimId) {
          cancelAnimationFrame(this.restAnimId);
          this.restAnimId = null;
        }
        this.completeRestRecovery(5);
        return;
      }
      
      this.restTimeLeft -= 0.1;
      if (this.restTimeLeft < 0) this.restTimeLeft = 0;
      
      timerText.textContent = Math.ceil(this.restTimeLeft);
      
      const progress = this.restTimeLeft / 60.0;
      const offset = 339.29 * (1.0 - progress);
      progressCircle.style.strokeDashoffset = offset;
      
      let statusStr = 'EXHAUSTED...';
      if (this.restTimeLeft <= 45 && this.restTimeLeft > 30) {
        statusStr = 'SITTING UP...';
      } else if (this.restTimeLeft <= 30 && this.restTimeLeft > 15) {
        statusStr = 'DRINKING WATER...';
      } else if (this.restTimeLeft <= 15) {
        statusStr = 'READY TO FLY!';
      }
      
      statusText.textContent = statusStr;
    };
    
    if (this.restInterval) clearInterval(this.restInterval);
    this.restInterval = setInterval(updateRestTimer, 100);
    updateRestTimer();

    // 60FPS High-quality rendering loop using requestAnimationFrame
    let startTime = null;
    const renderLoop = (timestamp) => {
      if (this.state !== this.STATE_RECOVERING) {
        if (this.restAnimId) {
          cancelAnimationFrame(this.restAnimId);
          this.restAnimId = null;
        }
        return;
      }
      if (!startTime) startTime = timestamp;
      const elapsedMs = timestamp - startTime;
      const ticks = elapsedMs / 16.67; // convert ms to ticks at 60fps

      let state = 'exhausted';
      if (this.restTimeLeft <= 45 && this.restTimeLeft > 30) {
        state = 'sitting';
      } else if (this.restTimeLeft <= 30 && this.restTimeLeft > 15) {
        state = 'drinking';
      } else if (this.restTimeLeft <= 15) {
        state = 'standing';
      }

      this.drawRestMushroom(ctx, state, ticks);
      this.restAnimId = requestAnimationFrame(renderLoop);
    };

    if (this.restAnimId) cancelAnimationFrame(this.restAnimId);
    this.restAnimId = requestAnimationFrame(renderLoop);
    
    const skipBtn = document.getElementById('skip-rest-btn');
    if (skipBtn) {
      // Re-bind to ensure no duplicate callbacks
      const newSkipBtn = skipBtn.cloneNode(true);
      skipBtn.parentNode.replaceChild(newSkipBtn, skipBtn);
      newSkipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        clearInterval(this.restInterval);
        if (this.restAnimId) {
          cancelAnimationFrame(this.restAnimId);
          this.restAnimId = null;
        }
        this.completeRestRecovery(5);
      });
    }
  }

  startAdSequence() {
    this.state = this.STATE_RECOVERING;
    
    document.getElementById('game-over-screen').classList.add('hidden');
    document.getElementById('rest-screen').classList.remove('hidden');
    
    const canvas = document.getElementById('rest-animation-canvas');
    const ctx = canvas.getContext('2d');
    const progressCircle = document.getElementById('timer-progress');
    const timerText = document.getElementById('timer-text');
    const statusText = document.getElementById('rest-status-text');
    const skipBtn = document.getElementById('skip-rest-btn');
    
    if (skipBtn) skipBtn.style.display = 'none'; // Hide skip link during ad simulation
    
    statusText.textContent = 'PLAYING SPONSOR AD...';
    timerText.textContent = '2';
    
    let adTimeLeft = 2.0;
    
    const updateAdTimer = () => {
      if (adTimeLeft <= 0) {
        clearInterval(this.adInterval);
        if (this.restAnimId) {
          cancelAnimationFrame(this.restAnimId);
          this.restAnimId = null;
        }
        if (skipBtn) skipBtn.style.display = 'inline-block';
        this.completeRestRecovery(10);
        return;
      }
      
      adTimeLeft -= 0.1;
      if (adTimeLeft < 0) adTimeLeft = 0;
      
      timerText.textContent = Math.ceil(adTimeLeft);
      
      const progress = adTimeLeft / 2.0;
      const offset = 339.29 * (1.0 - progress);
      progressCircle.style.strokeDashoffset = offset;
    };
    
    if (this.adInterval) clearInterval(this.adInterval);
    this.adInterval = setInterval(updateAdTimer, 100);
    updateAdTimer();

    // 60FPS High-quality ad rendering loop using requestAnimationFrame
    let startTime = null;
    const renderLoop = (timestamp) => {
      if (this.state !== this.STATE_RECOVERING) {
        if (this.restAnimId) {
          cancelAnimationFrame(this.restAnimId);
          this.restAnimId = null;
        }
        return;
      }
      if (!startTime) startTime = timestamp;
      const elapsedMs = timestamp - startTime;
      const ticks = elapsedMs / 16.67;

      this.drawRestMushroom(ctx, 'standing', ticks);
      this.restAnimId = requestAnimationFrame(renderLoop);
    };

    if (this.restAnimId) cancelAnimationFrame(this.restAnimId);
    this.restAnimId = requestAnimationFrame(renderLoop);
  }

  completeRestRecovery(livesCount) {
    if (this.restInterval) {
      clearInterval(this.restInterval);
      this.restInterval = null;
    }
    if (this.adInterval) {
      clearInterval(this.adInterval);
      this.adInterval = null;
    }
    if (this.restAnimId) {
      cancelAnimationFrame(this.restAnimId);
      this.restAnimId = null;
    }
    this.lives = livesCount;
    this.updateLivesUI();
    
    this.obstacles = [];
    const config = this.levelConfigs[this.currentLevel];
    this.obstacleSpawnDistance = (config && config.spawnDistance) ? config.spawnDistance : 290;
    this.distanceSinceLastSpawn = this.obstacleSpawnDistance; // Spawn immediately
    this.score = 0;
    document.getElementById('current-score').textContent = '0';
    if (this.currentLevel > 0) {
      this.baseSpeed = config.speed;
      this.currentSpeedMultiplier = config.speedMultiplier;
    } else {
      this.baseSpeed = this.startSpeed;
      this.currentSpeedMultiplier = 1.0;
    }
    this.gameDistance = 0;
    
    this.player.reset();
    
    this.state = this.STATE_START;
    
    document.getElementById('rest-screen').classList.add('hidden');
    document.getElementById('game-over-screen').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
    document.getElementById('hud').classList.remove('hidden');
    
    this.isInvulnerable = false;
    this.notifications = [];
    this.benchmarksPassed = { 25: false, 50: false, 75: false, 100: false };
    this.updateCoinsUI();
    
    this.audio.init();
    this.audio.playScore();
  }

  spawnNotification(x, y, text, color = '#ffffff', centerAlign = false) {
    this.notifications.push({
      x: x,
      y: y,
      text: text,
      color: color,
      alpha: 1.0,
      vy: -1.2,
      centerAlign: centerAlign,
      life: 1.0,
      decay: 0.015
    });
  }

  collectSingleCoin(obstacle, coin) {
    coin.collected = true;
    
    // Mark the whole obstacle coin collected if all coins in the list are collected
    if (obstacle.coinsList && obstacle.coinsList.every(c => c.collected)) {
      obstacle.coinCollected = true;
    }
    
    let gained = this.feverModeActive ? 2 : 1;
    this.coins += gained;
    this.runCoins += gained;
    storage.setItem('sporeflight_coins', this.coins);
    
    this.updateCoinsUI();
    this.audio.playCoinSound();
    
    // Track daily quests progress
    this.incrementQuestProgress('coins', gained);
    
    const cx = obstacle.x + obstacle.xOffset + coin.xOffset;
    const cy = coin.y;
    this.spawnCoinSparkles(cx, cy);
    this.spawnNotification(cx, cy - 10, `+${gained} COIN${gained > 1 ? 'S' : ''}`, "#ffd700");
    this.incrementCombo(1);
  }
 
  triggerNearMiss() {
    this.runNearMisses++;

    // Trigger slow-motion time-warp and screen shake
    this.timeScale = 0.4;
    this.timeWarpTimer = 150; // 150ms
    this.shakeTimer = 8; // 8 frames
    this.shakeDuration = 8;
    this.shakeIntensity = 2.5;

    // Track daily quests progress
    this.incrementQuestProgress('near-misses', 1);
    
    this.spawnNearMissSparkles(this.player.x, this.player.y);
    this.spawnNotification(this.player.x, this.player.y - 25, "NEAR MISS!", "#ffd700", true);
    this.incrementCombo(1);
  }

  spawnNearMissSparkles(x, y) {
    const count = 12 + Math.floor(Math.random() * 6);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.0 + Math.random() * 3.5;
      this.particles.splashes.push({
        x: x,
        y: y,
        size: 1.5 + Math.random() * 2.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        alpha: 1.0,
        color: '#ffd700'
      });
    }
  }

  spawnCoinSparkles(x, y) {
    const count = 8 + Math.floor(Math.random() * 5);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.0;
      this.particles.splashes.push({
        x: x,
        y: y,
        size: 1.5 + Math.random() * 2.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        alpha: 1.0,
        color: '#ffd700'
      });
    }
  }

  spawnBenchmarkSparkles() {
    const count = 30;
    const colors = ['#ffd700', '#00f2c3', '#ffffff', '#bd00ff'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.0 + Math.random() * 5.0;
      this.particles.splashes.push({
        x: this.player.x,
        y: this.player.y,
        size: 2.0 + Math.random() * 3.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.0,
        alpha: 1.0,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  checkBenchmarks() {
    const benchmarks = [
      { score: 25, reward: 5 },
      { score: 50, reward: 10 },
      { score: 75, reward: 15 },
      { score: 100, reward: 20 }
    ];
    
    benchmarks.forEach(b => {
      if (this.score >= b.score && !this.benchmarksPassed[b.score]) {
        this.benchmarksPassed[b.score] = true;
        this.coins += b.reward;
        storage.setItem('sporeflight_coins', this.coins);
        this.updateCoinsUI();
        this.audio.playScore();
        this.spawnBenchmarkSparkles();
        this.spawnNotification(
          this.canvas.clientWidth / 2,
          this.canvas.clientHeight * 0.3,
          `+${b.reward} COINS! BENCHMARK ${b.score}!`,
          '#ffd700',
          true
        );

        // Trigger golden radial flash
        this.radialFlashTimer = 30; // ~500ms
        this.radialFlashDuration = 30;
        this.radialFlashColor = '255, 215, 0';
      }
    });
  }

  updateCoinsUI() {
    const hudCoins = document.getElementById('hud-coins');
    if (hudCoins) hudCoins.textContent = this.coins;
    
    const startCoins = document.getElementById('start-coins-val');
    if (startCoins) startCoins.textContent = this.coins;
    
    const shopCoins = document.getElementById('shop-coins-val');
    if (shopCoins) shopCoins.textContent = this.coins;
  }

  collectDiamond(obstacle) {
    obstacle.diamondCollected = true;
    this.diamonds++;
    this.runDiamonds++;
    storage.setItem('sporeflight_diamonds', this.diamonds);
    
    this.updateDiamondsUI();
    this.audio.playDiamondChime();
    
    const cx = obstacle.x + obstacle.coinXOffset;
    const cy = obstacle.coinY;
    this.spawnDiamondSparkles(cx, cy);
    this.spawnNotification(cx, cy - 10, "+1 DIAMOND!", "#00baff");
    this.incrementCombo(2);

    // Trigger cyan radial flash
    this.radialFlashTimer = 30; // ~500ms
    this.radialFlashDuration = 30;
    this.radialFlashColor = '0, 229, 255';
  }

  spawnDiamondSparkles(x, y) {
    const count = 12 + Math.floor(Math.random() * 6);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.0 + Math.random() * 4.0;
      this.particles.splashes.push({
        x: x,
        y: y,
        size: 1.5 + Math.random() * 3.0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        alpha: 1.0,
        color: '#00baff'
      });
    }
  }

  updateDiamondsUI() {
    const hudDiamonds = document.getElementById('hud-diamonds');
    if (hudDiamonds) hudDiamonds.textContent = this.diamonds;
    
    const startDiamonds = document.getElementById('start-diamonds-val');
    if (startDiamonds) startDiamonds.textContent = this.diamonds;

    const modalCoins = document.getElementById('unlock-have-coins');
    if (modalCoins) modalCoins.textContent = this.coins;

    const modalDiamonds = document.getElementById('unlock-have-diamonds');
    if (modalDiamonds) modalDiamonds.textContent = this.diamonds;

    // Reflect the real unlock cost in the modal, and tint the "have" figures
    // red when the player can't yet afford the corresponding currency.
    const costCoinsEl = document.getElementById('unlock-cost-coins');
    if (costCoinsEl) costCoinsEl.textContent = `${this.adventureUnlockCostCoins} COINS`;
    const costDiamondsEl = document.getElementById('unlock-cost-diamonds');
    if (costDiamondsEl) costDiamondsEl.textContent = `${this.adventureUnlockCostDiamonds} DIAMONDS`;
    if (modalCoins) modalCoins.style.color = this.coins >= this.adventureUnlockCostCoins ? '#ffd700' : '#ff3c69';
    if (modalDiamonds) modalDiamonds.style.color = this.diamonds >= this.adventureUnlockCostDiamonds ? '#00baff' : '#ff3c69';
  }

  getLevelHighScore(level) {
    if (level === 0) return 0;
    const saved = storage.getItem(`sporeflight_level_highscore_${level}`);
    return saved ? parseInt(saved, 10) : 0;
  }

  saveLevelHighScore(level, score) {
    if (level === 0) return;
    const currentHigh = this.getLevelHighScore(level);
    if (score > currentHigh) {
      storage.setItem(`sporeflight_level_highscore_${level}`, score);
    }
  }

  updateAdventureUI() {
    const lockIcon = document.getElementById('adventure-lock-icon');
    if (lockIcon) {
      if (this.adventureUnlocked) {
        lockIcon.style.display = 'none';
      } else {
        lockIcon.style.display = 'inline-block';
      }
    }

    // Update level selection buttons with stars
    const buttons = document.querySelectorAll('.level-select-btn');
    buttons.forEach(btn => {
      const level = parseInt(btn.getAttribute('data-level'), 10);
      if (level === 0 || isNaN(level)) return; // Don't show stars for Endless Mode

      const high = this.getLevelHighScore(level);
      let stars = '';
      if (high >= 25) {
        stars = '★★★';
      } else if (high >= 12) {
        stars = '★★☆';
      } else if (high >= 5) {
        stars = '★☆☆';
      } else {
        stars = '☆☆☆';
      }

      btn.innerHTML = `
        <span style="display: block; font-size: 1.4rem;">${level}</span>
        <span style="display: block; font-size: 0.75rem; color: #ffd700; margin-top: 2px; text-shadow: 0 0 4px rgba(255, 215, 0, 0.5);">${stars}</span>
      `;
    });
  }

  renderShop() {
    const container = document.getElementById('shop-items-container');
    if (!container) return;
    
    container.innerHTML = '';
    document.getElementById('shop-coins-val').textContent = this.coins;
    const shopBest = document.getElementById('shop-best-val');
    if (shopBest) shopBest.textContent = this.highScore;
    
    this.skins.forEach(skin => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'shop-item';
      
      itemDiv.style.display = 'flex';
      itemDiv.style.alignItems = 'center';
      itemDiv.style.justifyContent = 'space-between';
      itemDiv.style.padding = '10px 14px';
      itemDiv.style.borderRadius = '8px';
      itemDiv.style.background = 'rgba(255, 255, 255, 0.03)';
      itemDiv.style.border = '1px solid rgba(255, 255, 255, 0.06)';
      itemDiv.style.transition = 'all 0.25s ease';
      
      const svgPreview = `
        <svg width="40" height="40" viewBox="-24 -28 48 56" style="filter: drop-shadow(0 0 6px ${skin.colors.glow});">
          <rect x="-6" y="-4" width="12" height="24" rx="4" fill="#f9f5eb" />
          <rect x="-6" y="-4" width="12" height="24" rx="4" fill="rgba(213, 207, 192, 0.4)" />
          <path d="M-20 -4 C-20 -24, 0 -24, 0 -24 C0 -24, 20 -24, 20 -4 C16 0, 0 0, 0 0 C0 0, -16 0, -20 -4 Z" fill="${skin.colors.capMain}" />
          <circle cx="-6" cy="-12" r="3.5" fill="${skin.colors.spots}" />
          <circle cx="6" cy="-8" r="2.2" fill="${skin.colors.spots}" />
        </svg>
      `;
      
      const detailsDiv = document.createElement('div');
      detailsDiv.style.display = 'flex';
      detailsDiv.style.alignItems = 'center';
      detailsDiv.style.gap = '12px';
      
      const nameCostSpan = document.createElement('div');
      nameCostSpan.style.display = 'flex';
      nameCostSpan.style.flexDirection = 'column';
      
      const nameSpan = document.createElement('span');
      nameSpan.className = 'font-retro';
      nameSpan.style.fontSize = '1.05rem';
      nameSpan.style.color = '#ffffff';
      nameSpan.textContent = skin.name;
      
      const costSpan = document.createElement('span');
      costSpan.style.fontSize = '0.85rem';
      costSpan.style.color = '#888';
      costSpan.style.marginTop = '2px';
      costSpan.textContent = skin.cost === 0 ? 'FREE' : `${skin.cost} COINS`;
      
      nameCostSpan.appendChild(nameSpan);
      nameCostSpan.appendChild(costSpan);
      
      detailsDiv.innerHTML = svgPreview;
      detailsDiv.appendChild(nameCostSpan);
      
      const actionBtn = document.createElement('button');
      actionBtn.className = 'shop-item-btn font-retro';
      
      if (skin.id === this.activeSkinId) {
        actionBtn.textContent = 'SELECTED';
        actionBtn.disabled = true;
        actionBtn.style.background = '#00f2c3';
        actionBtn.style.borderColor = '#00f2c3';
        actionBtn.style.color = '#051210';
        actionBtn.style.cursor = 'default';
        actionBtn.style.opacity = '1';
        actionBtn.style.padding = '6px 12px';
        actionBtn.style.fontSize = '0.9rem';
        actionBtn.style.borderRadius = '4px';
      } else if (skin.purchased) {
        actionBtn.textContent = 'SELECT';
        actionBtn.style.background = 'rgba(0, 242, 195, 0.1)';
        actionBtn.style.borderColor = '#00f2c3';
        actionBtn.style.color = '#00f2c3';
        actionBtn.style.cursor = 'pointer';
        actionBtn.style.padding = '6px 12px';
        actionBtn.style.fontSize = '0.9rem';
        actionBtn.style.borderRadius = '4px';
        
        actionBtn.addEventListener('click', () => {
          this.selectSkin(skin.id);
        });
      } else {
        actionBtn.textContent = `BUY (${skin.cost})`;
        actionBtn.style.padding = '6px 12px';
        actionBtn.style.fontSize = '0.9rem';
        actionBtn.style.borderRadius = '4px';
        
        if (this.coins >= skin.cost) {
          actionBtn.style.background = 'rgba(255, 215, 0, 0.15)';
          actionBtn.style.borderColor = '#ffd700';
          actionBtn.style.color = '#ffd700';
          actionBtn.style.cursor = 'pointer';
          
          actionBtn.addEventListener('click', () => {
            this.buySkin(skin.id, skin.cost);
          });
        } else {
          actionBtn.style.background = 'rgba(255, 255, 255, 0.03)';
          actionBtn.style.borderColor = 'rgba(255, 255, 255, 0.1)';
          actionBtn.style.color = 'rgba(255, 255, 255, 0.3)';
          actionBtn.style.cursor = 'not-allowed';
          actionBtn.disabled = true;
        }
      }
      
      itemDiv.appendChild(detailsDiv);
      itemDiv.appendChild(actionBtn);
      container.appendChild(itemDiv);
    });
  }

  buySkin(id, cost) {
    if (this.coins >= cost) {
      this.coins -= cost;
      storage.setItem('sporeflight_coins', this.coins);
      
      const skin = this.skins.find(s => s.id === id);
      if (skin) {
        skin.purchased = true;
        
        const purchasedIds = this.skins.filter(s => s.purchased).map(s => s.id);
        storage.setItem('sporeflight_purchased_skins', JSON.stringify(purchasedIds));
        
        this.selectSkin(id);
        this.audio.playScore();
        this.updateCoinsUI();
      }
    }
  }

  selectSkin(id) {
    this.activeSkinId = id;
    storage.setItem('sporeflight_active_skin', id);
    this.renderShop();
    this.audio.playJump();
  }

  incrementCombo(amount) {
    if (this.feverModeActive) {
      // While Power Up is active, do not increase combo count
      return;
    }
    
    this.comboCount += amount;
    this.comboTimer = 3.5; // Reset the 3.5s window
    
    if (this.comboCount >= 5) {
      // Trigger Power Up!
      this.comboCount = 0;
      this.comboTimer = 0;
      this.feverModeActive = true;
      this.powerUpTimer = 5.0; // 5 seconds duration
      
      const feverVignette = document.getElementById('fever-vignette');
      if (feverVignette) {
        feverVignette.classList.add('active');
      }
      this.spawnNotification(this.player.x, this.player.y - 65, "POWER UP ACTIVE!", "#ffd700", true);
      this.radialFlashTimer = 30;
      this.radialFlashDuration = 30;
      this.radialFlashColor = '255, 215, 0'; // Gold flash
      this.audio.playDiamondChime();
      
      // Hide combo HUD indicator
      const comboContainer = document.getElementById('hud-combo-container');
      if (comboContainer) comboContainer.style.display = 'none';
    } else {
      const comboContainer = document.getElementById('hud-combo-container');
      const comboVal = document.getElementById('hud-combo');
      
      if (comboContainer && comboVal) {
        comboVal.textContent = `${this.comboCount}/5`;
        comboContainer.style.display = 'flex';
        
        this.audio.playJump();
        comboContainer.classList.remove('combo-pulse');
        void comboContainer.offsetWidth; // trigger reflow
        comboContainer.classList.add('combo-pulse');
      }
    }
  }

  collectShield(obstacle) {
    obstacle.coinCollected = true;
    this.shieldActive = true;
    
    this.audio.playDiamondChime();
    
    const cx = obstacle.x + obstacle.coinXOffset;
    const cy = obstacle.coinY;
    this.spawnShieldCollectSparkles(cx, cy);
    this.spawnNotification(cx, cy - 10, "GLOW-SHIELD ACTIVE!", "#00baff", true);
    
    const shieldIndicator = document.getElementById('hud-shield-indicator');
    if (shieldIndicator) {
      shieldIndicator.style.display = 'flex';
    }
    
    this.checkPowerupsHudVisibility();
  }

  popShield() {
    this.shieldActive = false;
    
    this.audio.playHit();
    
    this.isInvulnerable = true;
    this.invulnerabilityTimer = Date.now();
    this.invulnerabilityDuration = 1500;
    
    this.shakeTimer = 18;
    this.shakeDuration = 18;
    this.shakeIntensity = 8;
    
    const px = this.player.x;
    const py = this.player.y;
    this.spawnShieldPopParticles(px, py);
    
    this.spawnNotification(px, py - 30, "SHIELD POPPED!", "#00baff", true);
    
    const shieldIndicator = document.getElementById('hud-shield-indicator');
    if (shieldIndicator) {
      shieldIndicator.style.display = 'none';
    }
    
    this.checkPowerupsHudVisibility();
  }

  collectMagnet(obstacle) {
    obstacle.coinCollected = true;
    this.magnetActive = true;
    this.magnetTimer = 10.0;
    
    this.audio.playCoinSound();
    
    const cx = obstacle.x + obstacle.coinXOffset;
    const cy = obstacle.coinY;
    this.spawnMagnetCollectSparkles(cx, cy);
    this.spawnNotification(cx, cy - 10, "MAGNET ACTIVE!", "#00e5ff", true);
    
    const magnetTimerBar = document.getElementById('hud-magnet-timer');
    if (magnetTimerBar) {
      magnetTimerBar.style.display = 'flex';
    }
    
    const magnetProgress = document.getElementById('hud-magnet-progress');
    if (magnetProgress) {
      magnetProgress.style.width = '100%';
    }
    
    this.checkPowerupsHudVisibility();
  }

  checkPowerupsHudVisibility() {
    const powerupsHud = document.getElementById('powerups-hud');
    if (!powerupsHud) return;
    
    const magnetVisible = this.magnetActive && this.magnetTimer > 0;
    const shieldVisible = this.shieldActive;
    
    if (magnetVisible || shieldVisible) {
      powerupsHud.classList.remove('hidden');
    } else {
      powerupsHud.classList.add('hidden');
    }
  }

  checkAchievements() {
    this.achievements.forEach(ach => {
      if (ach.unlocked) return;
      
      let condition = false;
      switch (ach.id) {
        case 'fledgling_flapper':
          condition = this.score >= 10;
          break;
        case 'near_miss_master':
          condition = this.runNearMisses >= 5;
          break;
        case 'spore_collector':
          condition = this.runCoins >= 20;
          break;
        case 'diamond_hunter':
          condition = this.runDiamonds >= 3;
          break;
        case 'perfect_explorer':
          for (let l = 1; l <= 9; l++) {
            if (this.getLevelHighScore(l) >= 25) {
              condition = true;
              break;
            }
          }
          break;
        case 'hyper_drive':
          condition = this.comboMultiplier >= 5;
          break;
      }
      
      if (condition) {
        this.unlockAchievement(ach.id);
      }
    });
  }

  unlockAchievement(id) {
    const ach = this.achievements.find(a => a.id === id);
    if (!ach || ach.unlocked) return;
    
    ach.unlocked = true;
    storage.setItem(ach.storageKey, 'true');
    
    this.coins += ach.reward;
    storage.setItem('sporeflight_coins', this.coins);
    this.updateCoinsUI();
    
    this.audio.playDiamondChime();
    this.showAchievementBanner(ach.name, ach.reward);
    
    const achScreen = document.getElementById('achievements-screen');
    if (achScreen && !achScreen.classList.contains('hidden')) {
      this.renderAchievements();
    }
  }

  showAchievementBanner(name, reward) {
    const container = document.getElementById('game-container') || document.body;
    
    const banner = document.createElement('div');
    banner.className = 'achievement-banner font-retro';
    banner.style.position = 'absolute';
    banner.style.left = '50%';
    banner.style.transform = 'translateX(-50%) translateY(-100px)';
    banner.style.top = '30px';
    banner.style.background = 'rgba(10, 29, 26, 0.85)';
    banner.style.backdropFilter = 'blur(10px)';
    banner.style.border = '2px solid #ffd700';
    banner.style.borderRadius = '12px';
    banner.style.padding = '12px 18px';
    banner.style.color = '#ffffff';
    banner.style.zIndex = '9999';
    banner.style.textAlign = 'center';
    banner.style.boxShadow = '0 0 20px rgba(255, 215, 0, 0.4)';
    banner.style.transition = 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.5s ease';
    banner.style.width = '240px';
    banner.style.opacity = '0';
    banner.style.pointerEvents = 'none';
    
    banner.innerHTML = `
      <div style="font-size: 0.75rem; color: #ffd700; letter-spacing: 2px; margin-bottom: 4px; text-shadow: 0 0 4px rgba(255,215,0,0.5);">ACHIEVEMENT UNLOCKED!</div>
      <div style="font-size: 1.1rem; font-weight: bold; color: #ffffff; text-shadow: 0 0 6px rgba(255,255,255,0.3); line-height: 1.2; margin-bottom: 6px;">${name}</div>
      <div style="font-size: 0.8rem; color: #00f2c3;">+${reward} GOLD REWARD!</div>
    `;
    
    container.appendChild(banner);
    
    void banner.offsetWidth;
    
    banner.style.transform = 'translateX(-50%) translateY(0)';
    banner.style.opacity = '1';
    
    setTimeout(() => {
      banner.style.transform = 'translateX(-50%) translateY(-100px)';
      banner.style.opacity = '0';
      setTimeout(() => {
        banner.remove();
      }, 500);
    }, 3500);
  }

  renderAchievements() {
    const container = document.getElementById('achievements-list-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    this.achievements.forEach(ach => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'achievement-item';
      
      itemDiv.style.display = 'flex';
      itemDiv.style.alignItems = 'center';
      itemDiv.style.justifyContent = 'space-between';
      itemDiv.style.padding = '8px 12px';
      itemDiv.style.borderRadius = '8px';
      itemDiv.style.background = ach.unlocked ? 'rgba(255, 215, 0, 0.05)' : 'rgba(255, 255, 255, 0.02)';
      itemDiv.style.border = ach.unlocked ? '1px solid rgba(255, 215, 0, 0.3)' : '1px solid rgba(255, 255, 255, 0.05)';
      itemDiv.style.transition = 'all 0.25s ease';
      
      const badgeColor = ach.unlocked ? '#ffd700' : '#555555';
      const badgeIcon = ach.unlocked ? '★' : '☆';
      
      const detailsDiv = document.createElement('div');
      detailsDiv.style.display = 'flex';
      detailsDiv.style.alignItems = 'center';
      detailsDiv.style.gap = '10px';
      
      const iconSpan = document.createElement('span');
      iconSpan.style.fontSize = '1.5rem';
      iconSpan.style.color = badgeColor;
      iconSpan.style.textShadow = ach.unlocked ? '0 0 6px rgba(255, 215, 0, 0.6)' : 'none';
      iconSpan.textContent = badgeIcon;
      
      const textDiv = document.createElement('div');
      textDiv.style.display = 'flex';
      textDiv.style.flexDirection = 'column';
      textDiv.style.textAlign = 'left';
      
      const nameSpan = document.createElement('span');
      nameSpan.className = 'font-retro';
      nameSpan.style.fontSize = '0.95rem';
      nameSpan.style.color = ach.unlocked ? '#ffffff' : '#888888';
      nameSpan.textContent = ach.name;
      
      const descSpan = document.createElement('span');
      descSpan.style.fontSize = '0.75rem';
      descSpan.style.color = ach.unlocked ? '#aaaaaa' : '#555555';
      descSpan.style.marginTop = '2px';
      descSpan.style.fontFamily = 'var(--font-sans)';
      descSpan.textContent = ach.description;
      
      textDiv.appendChild(nameSpan);
      textDiv.appendChild(descSpan);
      
      detailsDiv.appendChild(iconSpan);
      detailsDiv.appendChild(textDiv);
      
      const rewardDiv = document.createElement('div');
      rewardDiv.className = 'font-retro';
      rewardDiv.style.fontSize = '0.8rem';
      rewardDiv.style.color = ach.unlocked ? '#00f2c3' : '#555555';
      rewardDiv.style.whiteSpace = 'nowrap';
      rewardDiv.textContent = `+${ach.reward} GOLD`;
      
      itemDiv.appendChild(detailsDiv);
      itemDiv.appendChild(rewardDiv);
      container.appendChild(itemDiv);
    });
  }

  spawnShieldCollectSparkles(x, y) {
    const count = 12 + Math.floor(Math.random() * 6);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.5;
      this.particles.splashes.push({
        x: x,
        y: y,
        size: 1.5 + Math.random() * 2.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        alpha: 1.0,
        color: '#00baff'
      });
    }
  }

  spawnShieldPopParticles(x, y) {
    const count = 30;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.0 + Math.random() * 5.0;
      this.particles.splashes.push({
        x: x,
        y: y,
        size: 2.0 + Math.random() * 3.0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        alpha: 1.0,
        color: '#00baff'
      });
    }
  }

  spawnMagnetCollectSparkles(x, y) {
    const count = 12 + Math.floor(Math.random() * 6);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.5;
      this.particles.splashes.push({
        x: x,
        y: y,
        size: 1.5 + Math.random() * 2.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        alpha: 1.0,
        color: '#00e5ff'
      });
    }
  }

  drawNotifications(ctx) {
    ctx.save();
    this.notifications.forEach(n => {
      ctx.globalAlpha = n.alpha;
      ctx.fillStyle = n.color;
      ctx.shadowBlur = 6;
      ctx.shadowColor = n.color;
      
      if (n.centerAlign) {
        ctx.font = 'bold 22px "VT323", monospace';
        ctx.textAlign = 'center';
      } else {
        ctx.font = 'bold 18px "VT323", monospace';
        ctx.textAlign = 'left';
      }
      
      ctx.fillText(n.text, n.x, n.y);
    });
    ctx.restore();
  }

  initDailyQuests() {
    const savedQuests = storage.getItem('sporeflight_daily_quests');
    const savedDate = storage.getItem('sporeflight_quests_date');
    const today = new Date().toDateString();

    if (savedQuests && savedDate === today) {
      try {
        this.dailyQuests = JSON.parse(savedQuests);
      } catch (e) {
        console.error("Error parsing daily quests:", e);
        this.generateDailyQuests();
      }
    } else {
      this.generateDailyQuests();
    }
    
    this.updateQuestsAlertBadge();
    this.startQuestsTimer();
  }

  generateDailyQuests() {
    const today = new Date().toDateString();
    storage.setItem('sporeflight_quests_date', today);

    const questPool = [
      { id: 'flaps', text: 'Flap 60 times', target: 60, progress: 0, claimed: false, reward: 20 },
      { id: 'coins', text: 'Collect 80 gold coins', target: 80, progress: 0, claimed: false, reward: 25 },
      { id: 'near-misses', text: 'Perform 6 near-misses', target: 6, progress: 0, claimed: false, reward: 30 },
      { id: 'adventure-run', text: 'Complete an Adventure Run', target: 1, progress: 0, claimed: false, reward: 30 },
      { id: 'score', text: 'Accumulate 150 points', target: 150, progress: 0, claimed: false, reward: 25 }
    ];

    const selected = [];
    const poolCopy = [...questPool];
    for (let i = 0; i < 3; i++) {
      const idx = Math.floor(Math.random() * poolCopy.length);
      selected.push(poolCopy.splice(idx, 1)[0]);
    }

    this.dailyQuests = selected;
    this.saveDailyQuests();
  }

  saveDailyQuests() {
    storage.setItem('sporeflight_daily_quests', JSON.stringify(this.dailyQuests));
    this.updateQuestsAlertBadge();
  }

  incrementQuestProgress(questId, amount = 1) {
    let changed = false;
    this.dailyQuests.forEach(q => {
      if (q.id === questId && !q.claimed) {
        const oldProgress = q.progress;
        q.progress = Math.min(q.target, q.progress + amount);
        if (q.progress !== oldProgress) {
          changed = true;
          if (q.progress >= q.target && oldProgress < q.target) {
            this.spawnNotification(
              this.canvas.clientWidth / 2,
              this.canvas.clientHeight * 0.3,
              `QUEST COMPLETED: ${q.text.toUpperCase()}`,
              '#bd00ff',
              true
            );
            this.audio.playScore();
          }
        }
      }
    });

    if (changed) {
      this.saveDailyQuests();
      this.renderDailyQuests();
    }
  }

  claimDailyQuest(index) {
    const quest = this.dailyQuests[index];
    if (quest && quest.progress >= quest.target && !quest.claimed) {
      quest.claimed = true;
      this.coins += quest.reward;
      storage.setItem('sporeflight_coins', this.coins);
      this.updateCoinsUI();
      this.audio.playCoinSound();
      
      this.saveDailyQuests();
      this.renderDailyQuests();

      this.spawnNotification(
        this.canvas.clientWidth / 2,
        this.canvas.clientHeight * 0.45,
        `+${quest.reward} COINS CLAIMED!`,
        '#ffd700',
        true
      );
    }
  }

  updateQuestsAlertBadge() {
    const badge = document.getElementById('quests-badge');
    if (!badge) return;

    const unclaimedCount = this.dailyQuests.filter(q => q.progress >= q.target && !q.claimed).length;
    if (unclaimedCount > 0) {
      badge.textContent = unclaimedCount;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  renderDailyQuests() {
    const container = document.getElementById('quests-list-container');
    if (!container) return;

    container.innerHTML = '';
    this.dailyQuests.forEach((q, idx) => {
      const isCompleted = q.progress >= q.target;
      const isClaimed = q.claimed;

      const item = document.createElement('div');
      item.className = `quest-item ${isClaimed ? 'claimed' : ''}`;
      item.style.cssText = `
        display: flex;
        flex-direction: column;
        gap: 8px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid ${isCompleted ? 'rgba(189, 0, 255, 0.3)' : 'rgba(255, 255, 255, 0.08)'};
        border-radius: 8px;
        padding: 12px;
        transition: all 0.3s ease;
      `;

      const header = document.createElement('div');
      header.style.cssText = `
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
      `;

      const desc = document.createElement('div');
      desc.className = 'font-retro';
      desc.style.cssText = `
        font-size: 0.85rem;
        color: ${isCompleted ? '#bd00ff' : '#ffffff'};
        text-shadow: ${isCompleted ? '0 0 8px rgba(189, 0, 255, 0.4)' : 'none'};
      `;
      desc.textContent = q.text;

      const reward = document.createElement('div');
      reward.className = 'font-retro';
      reward.style.cssText = `
        font-size: 0.8rem;
        color: #ffd700;
      `;
      reward.textContent = `+${q.reward}g`;

      header.appendChild(desc);
      header.appendChild(reward);

      const progressRow = document.createElement('div');
      progressRow.style.cssText = `
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
      `;

      const barBg = document.createElement('div');
      barBg.style.cssText = `
        flex-grow: 1;
        height: 8px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 4px;
        overflow: hidden;
      `;

      const percent = Math.min(100, (q.progress / q.target) * 100);
      const barFill = document.createElement('div');
      barFill.style.cssText = `
        width: ${percent}%;
        height: 100%;
        background: ${isCompleted ? 'linear-gradient(90deg, #bd00ff, #00f2c3)' : '#bd00ff'};
        border-radius: 4px;
        box-shadow: ${isCompleted ? '0 0 6px rgba(189, 0, 255, 0.6)' : 'none'};
      `;
      barBg.appendChild(barFill);

      const countText = document.createElement('div');
      countText.className = 'font-retro';
      countText.style.cssText = `
        font-size: 0.75rem;
        color: #8fa8a5;
        min-width: 45px;
        text-align: right;
      `;
      countText.textContent = `${q.progress}/${q.target}`;

      progressRow.appendChild(barBg);
      progressRow.appendChild(countText);

      item.appendChild(header);
      item.appendChild(progressRow);

      if (isCompleted) {
        const claimBtn = document.createElement('button');
        claimBtn.className = 'font-retro';
        claimBtn.disabled = isClaimed;
        claimBtn.style.cssText = `
          width: 100%;
          padding: 6px;
          border-radius: 4px;
          border: 1px solid ${isClaimed ? 'rgba(255,255,255,0.1)' : '#00f2c3'};
          background: ${isClaimed ? 'rgba(255,255,255,0.02)' : 'rgba(0, 242, 195, 0.1)'};
          color: ${isClaimed ? '#555' : '#00f2c3'};
          cursor: ${isClaimed ? 'default' : 'pointer'};
          font-size: 0.8rem;
          margin-top: 4px;
          text-shadow: ${isClaimed ? 'none' : '0 0 4px rgba(0, 242, 195, 0.4)'};
        `;
        claimBtn.textContent = isClaimed ? 'CLAIMED' : 'CLAIM REWARD';
        
        if (!isClaimed) {
          claimBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.claimDailyQuest(idx);
          });
        }

        item.appendChild(claimBtn);
      }

      container.appendChild(item);
    });
  }

  startQuestsTimer() {
    this.stopQuestsTimer();
    this.questsTimerInterval = setInterval(() => {
      const now = new Date();
      const today = now.toDateString();
      const savedDate = storage.getItem('sporeflight_quests_date');
      if (savedDate && savedDate !== today) {
        this.generateDailyQuests();
        this.renderDailyQuests();
      }

      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      const diffMs = midnight - now;

      const hrs = Math.floor(diffMs / 3600000);
      const mins = Math.floor((diffMs % 3600000) / 60000);
      const secs = Math.floor((diffMs % 60000) / 1000);

      const format = (num) => String(num).padStart(2, '0');
      const timerEl = document.getElementById('quests-reset-timer');
      if (timerEl) {
        timerEl.textContent = `RESETS IN: ${format(hrs)}:${format(mins)}:${format(secs)}`;
      }
    }, 1000);
  }

  stopQuestsTimer() {
    if (this.questsTimerInterval) {
      clearInterval(this.questsTimerInterval);
      this.questsTimerInterval = null;
    }
  }
}

// Start Game Initializer
window.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  game.init();
  // Expose for debugging / external tooling. Harmless in production.
  window.game = game;
});
