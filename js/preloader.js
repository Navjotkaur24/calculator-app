/**
 * preloader.js — Super Preloader
 *
 * Features:
 * - Full-screen overlay with neon calculator icon animation
 * - Random math equations cycling every 300ms
 * - Minimum display: 1.5 seconds
 * - Hides after window.load AND JS modules initialized
 * - Fade out with transition, then removed from DOM
 * - Works on slow networks
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const preloader = document.getElementById('preloader');
  const equationEl = document.getElementById('preloader-equation');

  if (!preloader) return;

  /* ============================================
     RANDOM MATH EQUATIONS
     ============================================ */
  const equations = [
    '12 + 7 = ?',
    '89 / 3 = ?',
    '156 * 24 = ?',
    '1024 - 512 = ?',
    '3.14159 * 2 = ?',
    '77 + 33 = ?',
    '1000 / 8 = ?',
    '45 * 12 = ?',
    '999 - 333 = ?',
    '2^10 = 1024',
    '144 / 12 = ?',
    '365 + 48 = ?',
    '81 * 9 = ?',
    '1001 - 777 = ?',
    '256 / 16 = ?',
    '50 * 24 = ?',
    '123 + 456 = ?',
    '7 * 8 * 9 = ?',
    '2048 / 32 = ?',
    '111 * 11 = ?',
    '500 - 199 = ?',
    '72 / 8 = ?',
    '33 * 3 = ?',
    '10000 / 100 = ?',
    'e^pi = ?',
    'sqrt(144) = ?',
    '2 + 2 * 2 = ?',
    '(50 + 25) * 2 = ?',
    '999 / 9 = ?',
    '1234 - 567 = ?'
  ];

  let equationInterval = null;
  let minTimeReached = false;
  let loadComplete = false;

  const startTime = Date.now();
  const MIN_DISPLAY_MS = 1500; // 1.5 seconds minimum

  /**
   * Pick a random equation different from current
   */
  function updateEquation() {
    const current = equationEl.textContent;
    let next;
    do {
      next = equations[Math.floor(Math.random() * equations.length)];
    } while (next === current);
    equationEl.textContent = next;
  }

  /* Start cycling equations every 300ms */
  equationInterval = setInterval(updateEquation, 300);

  /* ============================================
     CHECK IF READY TO HIDE
     ============================================ */
  function checkReady() {
    if (minTimeReached && loadComplete) {
      hidePreloader();
    }
  }

  /**
   * Hide preloader with fade animation
   */
  function hidePreloader() {
    // Stop equation cycling
    if (equationInterval) {
      clearInterval(equationInterval);
      equationInterval = null;
    }

    preloader.classList.add('hidden');

    // Remove from DOM after fade out
    setTimeout(() => {
      if (preloader.parentNode) {
        preloader.parentNode.removeChild(preloader);
      }
    }, 650);
  }

  /* ============================================
     MINIMUM TIME TIMER (1.5s)
     ============================================ */
  const elapsed = Date.now() - startTime;
  const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);

  setTimeout(() => {
    minTimeReached = true;
    checkReady();
  }, remaining);

  /* ============================================
     WINDOW LOAD EVENT
     ============================================ */
  if (document.readyState === 'complete') {
    // Already loaded
    loadComplete = true;
    checkReady();
  } else {
    window.addEventListener('load', () => {
      loadComplete = true;
      checkReady();
    });
  }

  /* Fallback: always hide after 5 seconds max */
  setTimeout(() => {
    if (preloader.parentNode && !preloader.classList.contains('hidden')) {
      minTimeReached = true;
      loadComplete = true;
      hidePreloader();
    }
  }, 5000);
});
