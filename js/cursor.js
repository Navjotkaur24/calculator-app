/**
 * cursor.js — Custom Magnetic Cursor
 *
 * Features:
 * - Two elements: .cursor-dot (8px solid) + .cursor-ring (32px hollow)
 * - requestAnimationFrame for smooth following with lerp
 * - Magnetic snap on buttons and history items
 * - Ripple effect on button clicks
 * - Hidden on mobile/touch devices
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');

  // Exit if touch device (no custom cursor)
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
  if (isTouchDevice || !dot || !ring) return;

  /* ============================================
     CURSOR POSITION STATE
     ============================================ */
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let dotX = mouseX;
  let dotY = mouseY;
  let ringX = mouseX;
  let ringY = mouseY;

  // Lerp factors (0-1, higher = faster)
  const DOT_LERP = 0.35;
  const RING_LERP = 0.15;

  // Magnetic attraction strength
  const MAGNETIC_STRENGTH = 0.4;

  // Track if we're hovering a magnetic element
  let isMagnetic = false;
  let magneticTargetX = mouseX;
  let magneticTargetY = mouseY;

  /* ============================================
     MOUSE MOVE LISTENER
     ============================================ */
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!isMagnetic) {
      magneticTargetX = mouseX;
      magneticTargetY = mouseY;
    }
  });

  /* ============================================
     MAGNETIC EFFECT ON BUTTONS
     ============================================ */
  const magneticElements = document.querySelectorAll(
    '.btn, .btn-memory, .theme-toggle, .history-clear, .history-item, .context-menu-item'
  );

  magneticElements.forEach(el => {
    el.addEventListener('mouseenter', (e) => {
      isMagnetic = true;
      ring.classList.add('magnetic');
      updateMagneticTarget(el);
    });

    el.addEventListener('mouseleave', () => {
      isMagnetic = false;
      ring.classList.remove('magnetic');
      magneticTargetX = mouseX;
      magneticTargetY = mouseY;
    });

    el.addEventListener('mousemove', (e) => {
      if (isMagnetic) {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        // Pull ring toward center of element
        magneticTargetX = mouseX + (centerX - mouseX) * MAGNETIC_STRENGTH;
        magneticTargetY = mouseY + (centerY - mouseY) * MAGNETIC_STRENGTH;
      }
    });
  });

  function updateMagneticTarget(el) {
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    magneticTargetX = mouseX + (centerX - mouseX) * MAGNETIC_STRENGTH;
    magneticTargetY = mouseY + (centerY - mouseY) * MAGNETIC_STRENGTH;
  }

  /* ============================================
     CLICK RIPPLE EFFECT
     ============================================ */
  document.addEventListener('mousedown', () => {
    ring.classList.add('clicking');
    dot.style.transform = 'translate(-50%, -50%) scale(0.8)';
  });

  document.addEventListener('mouseup', () => {
    ring.classList.remove('clicking');
    dot.style.transform = 'translate(-50%, -50%) scale(1)';
  });

  /* ============================================
     ANIMATION LOOP (requestAnimationFrame)
     ============================================ */
  let rafId = null;
  let isActive = true;

  function animate() {
    if (!isActive) return;

    // Lerp dot (faster)
    dotX += (mouseX - dotX) * DOT_LERP;
    dotY += (mouseY - dotY) * DOT_LERP;

    // Lerp ring (slower, smooth follow)
    ringX += (magneticTargetX - ringX) * RING_LERP;
    ringY += (magneticTargetY - ringY) * RING_LERP;

    // Apply transforms
    dot.style.left = dotX + 'px';
    dot.style.top = dotY + 'px';
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';

    rafId = requestAnimationFrame(animate);
  }

  // Start animation
  animate();

  /* ============================================
     VISIBILITY HANDLING
     ============================================ */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isActive = false;
      if (rafId) cancelAnimationFrame(rafId);
    } else {
      isActive = true;
      animate();
    }
  });

  /* ============================================
     CLEANUP ON PAGE HIDE
     ============================================ */
  window.addEventListener('beforeunload', () => {
    isActive = false;
    if (rafId) cancelAnimationFrame(rafId);
  });
});
