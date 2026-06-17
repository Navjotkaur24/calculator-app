/**
 * rightclick.js — Custom Right-Click Context Menu
 *
 * Features:
 * - Prevents default contextmenu on calculator and history
 * - Glassmorphism styled menu with 4 options: Copy, Paste, Clear, Help
 * - Click outside or Escape to close
 * - Copy: copies display value or button text
 * - Paste: pastes clipboard into display (sanitized)
 * - Clear: clears the display
 * - Help: shows keyboard shortcuts alert
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const contextMenu = document.getElementById('context-menu');
  const calculator = document.getElementById('calculator');
  const display = document.getElementById('display');

  if (!contextMenu || !calculator) return;

  let menuOpen = false;
  let currentTarget = null; // The element that was right-clicked

  /* ============================================
     PREVENT DEFAULT CONTEXT MENU
     ============================================ */
  calculator.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    openMenu(e.clientX, e.clientY, e.target);
  });

  // Also on history panel
  const historyPanel = document.getElementById('history-panel');
  if (historyPanel) {
    historyPanel.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      openMenu(e.clientX, e.clientY, e.target);
    });
  }

  /* ============================================
     OPEN / CLOSE MENU
     ============================================ */
  function openMenu(x, y, target) {
    currentTarget = target;
    menuOpen = true;

    // Position menu, keep within viewport
    const menuRect = contextMenu.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let posX = x;
    let posY = y;

    // Adjust if going off right edge
    if (posX + menuRect.width > vw - 10) {
      posX = vw - menuRect.width - 10;
    }
    // Adjust if going off bottom edge
    if (posY + menuRect.height > vh - 10) {
      posY = vh - menuRect.height - 10;
    }

    contextMenu.style.left = posX + 'px';
    contextMenu.style.top = posY + 'px';
    contextMenu.classList.add('active');
  }

  function closeMenu() {
    menuOpen = false;
    currentTarget = null;
    contextMenu.classList.remove('active');
  }

  /* ============================================
     CLOSE ON CLICK OUTSIDE OR ESCAPE
     ============================================ */
  document.addEventListener('click', (e) => {
    if (menuOpen && !contextMenu.contains(e.target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) {
      closeMenu();
    }
  });

  /* ============================================
     MENU ACTIONS
     ============================================ */
  contextMenu.querySelectorAll('.context-menu-item').forEach(item => {
    item.addEventListener('click', async () => {
      const action = item.dataset.action;
      if (!action) return;

      switch (action) {
        case 'copy':
          await copyValue();
          break;
        case 'paste':
          await pasteValue();
          break;
        case 'clear':
          clearDisplay();
          break;
        case 'help':
          showHelp();
          break;
      }

      closeMenu();
    });
  });

  /**
   * Copy: copy display value or the clicked button's text
   */
  async function copyValue() {
    let textToCopy = display.textContent;

    // If we right-clicked a button, try to copy its value
    if (currentTarget) {
      const btn = currentTarget.closest('.btn, .btn-memory, .history-item');
      if (btn) {
        if (btn.classList.contains('history-item')) {
          const resultEl = btn.querySelector('.history-item-result');
          if (resultEl) textToCopy = resultEl.textContent;
        } else {
          textToCopy = btn.textContent.trim() || display.textContent;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch (err) {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  }

  /**
   * Paste: paste clipboard content into display (sanitized)
   */
  async function pasteValue() {
    try {
      const text = await navigator.clipboard.readText();
      const sanitized = sanitizeInput(text);
      if (sanitized) {
        // Trigger input as if typed
        const display = document.getElementById('display');
        if (display.classList.contains('error')) {
          // Simulate clear then append
          const clearEvent = new Event('click', { bubbles: true });
          const clearBtn = calculator.querySelector('[data-action="clear"]');
          if (clearBtn) clearBtn.dispatchEvent(clearEvent);
        }
        // Append each character
        for (const char of sanitized) {
          const keyEvent = new KeyboardEvent('keydown', {
            key: char,
            bubbles: true,
            cancelable: true
          });
          document.dispatchEvent(keyEvent);
        }
      }
    } catch (err) {
      // Clipboard read failed
      console.warn('Paste failed:', err);
    }
  }

  /**
   * Clear: trigger clear action
   */
  function clearDisplay() {
    const clearBtn = calculator.querySelector('[data-action="clear"]');
    if (clearBtn) {
      clearBtn.dispatchEvent(new Event('click', { bubbles: true }));
    }
  }

  /**
   * Help: show keyboard shortcuts
   */
  function showHelp() {
    const helpText = [
      'Calculator Keyboard Shortcuts:',
      '',
      'Numbers:  0-9, . (decimal)',
      'Operators: +, -, *, /',
      'Parentheses: (, )',
      'Enter:    Calculate',
      'Backspace: Delete last character',
      'Escape:   Clear display',
      '%:        Percentage',
      '',
      'Right-click for context menu'
    ].join('\n');

    alert(helpText);
  }

  /**
   * Sanitize pasted input to only allowed characters
   */
  function sanitizeInput(text) {
    if (!text) return '';
    // Keep only digits, operators, parentheses, decimal, whitespace
    return text.replace(/[^0-9+\-*/().\s]/g, '').trim();
  }
});
