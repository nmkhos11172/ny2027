/* ============================================================
   Festive Confetti & Fireworks Canvas Engine
   ============================================================ */
window.FestiveFX = (function () {
  const canvas = document.getElementById('fx-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let particles = [];
  let rafId = null;
  let fireworkInterval = null;

  const COLORS = ['#F5B82E', '#FFE28A', '#FF4D6D', '#2EC4B6', '#FFFFFF', '#FF9F1C', '#B583FF'];

  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  function spawnBurst(x, y, count = 48, isFirework = false) {
    if (!canvas) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = isFirework ? 2.5 + Math.random() * 6.5 : 3 + Math.random() * 7;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isFirework ? 1 : 3.2),
        size: isFirework ? 3 + Math.random() * 3.5 : 5 + Math.random() * 6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        life: 1,
        decay: 0.011 + Math.random() * 0.012,
        gravity: isFirework ? 0.09 : 0.14,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        shape: isFirework ? 'dot' : (Math.random() > 0.35 ? 'rect' : 'dot'),
      });
    }
    if (!rafId) loop();
  }

  function loop() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.985;
      p.rot += p.vrot;
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  return {
    burstCenter(count = 65) {
      spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.38, count, false);
    },
    burstAt(x, y, count = 28) {
      spawnBurst(x, y, count, false);
    },
    celebrate() {
      this.stopFireworks();
      spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.35, 80, false);
      spawnBurst(window.innerWidth * 0.25, window.innerHeight * 0.28, 45, true);
      spawnBurst(window.innerWidth * 0.75, window.innerHeight * 0.28, 45, true);
      let shots = 0;
      fireworkInterval = setInterval(() => {
        shots++;
        if (shots > 5) {
          this.stopFireworks();
          return;
        }
        const rx = window.innerWidth * (0.2 + Math.random() * 0.6);
        const ry = window.innerHeight * (0.16 + Math.random() * 0.35);
        spawnBurst(rx, ry, 42, true);
      }, 900);
    },
    stopFireworks() {
      if (fireworkInterval) {
        clearInterval(fireworkInterval);
        fireworkInterval = null;
      }
    },
  };
})();
