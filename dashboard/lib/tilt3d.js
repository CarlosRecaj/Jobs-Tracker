(() => {
  window.Jobs3D = window.Jobs3D || {};

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  window.Jobs3D.initTilt = function initTilt(root = document) {
    if (prefersReducedMotion()) return;

    const nodes = root.querySelectorAll('[data-tilt-3d]');
    nodes.forEach((el) => {
      if (el.dataset.tiltBound === '1') return;
      el.dataset.tiltBound = '1';

      const maxDeg = Number(el.dataset.tiltMax) || 8;

      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = Math.max(-maxDeg, Math.min(maxDeg, -ny * maxDeg * 2));
        const ry = Math.max(-maxDeg, Math.min(maxDeg, nx * maxDeg * 2));
        el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      });

      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  };
})();
