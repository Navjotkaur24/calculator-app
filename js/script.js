/**
 * main.js — Core Calculator Engine
 *
 * Handles: display, event delegation, keyboard input,
 * memory (M+, M-, MR, MC), history panel, theme toggle,
 * percentage, sign toggle, parentheses, and error timeout fix.
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ============================================
     DOM ELEMENTS
     ============================================ */
  const display = document.getElementById('display');
  const previousOperand = document.getElementById('previous-operand');
  const memoryIndicator = document.getElementById('memory-indicator');
  const memoryValueEl = document.getElementById('memory-value');
  const historyPanel = document.getElementById('history-panel');
  const historyList = document.getElementById('history-list');
  const historyClearBtn = document.getElementById('history-clear');
  const historyToggleBtn = document.getElementById('history-toggle');
  const themeToggle = document.getElementById('theme-toggle');
  const calculator = document.getElementById('calculator');
  const displayWrapper = document.querySelector('.calc-display-wrapper');

  /* ============================================
     STATE
     ============================================ */
  let currentOperand = '0';
  let previousExpression = '';
  let memory = 0;
  let history = [];
  let errorTimeout = null;
  let shouldResetOnNumber = false;

  // Check saved theme
  const savedTheme = localStorage.getItem('calc-theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  /* ============================================
     THEME TOGGLE
     ============================================ */
  themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('calc-theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('calc-theme', 'dark');
    }
  });

  /* ============================================
     DISPLAY UPDATE
     ============================================ */
  function updateDisplay() {
    display.textContent = currentOperand;
    previousOperand.textContent = previousExpression;
  }

  /**
   * Show error with auto-clear timeout
   * FIX: clear any pending timeout before setting new one
   */
  function showError(message) {
    // Clear previous timeout to prevent overlap
    if (errorTimeout) {
      clearTimeout(errorTimeout);
      errorTimeout = null;
    }

    display.textContent = message;
    display.classList.add('error');
    displayWrapper.classList.add('shake');

    errorTimeout = setTimeout(() => {
      display.classList.remove('error');
      displayWrapper.classList.remove('shake');
      currentOperand = '0';
      shouldResetOnNumber = true;
      updateDisplay();
      errorTimeout = null;
    }, 2500);
  }

  function showSuccess() {
    displayWrapper.classList.add('success-pulse');
    display.classList.add('success');
    setTimeout(() => {
      displayWrapper.classList.remove('success-pulse');
      display.classList.remove('success');
    }, 500);
  }

  /* ============================================
     APPEND TO DISPLAY
     ============================================ */
  function appendToDisplay(value) {
    // Clear error state if active
    if (display.classList.contains('error')) {
      display.classList.remove('error');
      currentOperand = '0';
    }

    // Reset if needed (after equals or error)
    if (shouldResetOnNumber && /^[0-9.]$/.test(value)) {
      currentOperand = value === '.' ? '0.' : value;
      previousExpression = '';
      shouldResetOnNumber = false;
      updateDisplay();
      return;
    }

    shouldResetOnNumber = false;

    // Handle decimal point
    if (value === '.') {
      // Auto-prefix 0. if at start or after operator
      if (currentOperand === '0' || currentOperand === '') {
        currentOperand = '0.';
      } else if (/[+\-*/]$/.test(currentOperand)) {
        currentOperand += '0.';
      } else {
        // Don't allow multiple decimals in the same number
        const parts = currentOperand.split(/[+\-*/]/);
        const lastPart = parts[parts.length - 1];
        if (!lastPart.includes('.')) {
          currentOperand += '.';
        }
      }
      updateDisplay();
      return;
    }

    // Replace initial 0 (unless it's an operator)
    if (currentOperand === '0' && !isNaN(value)) {
      currentOperand = value;
    } else {
      currentOperand += value;
    }

    updateDisplay();
  }

  /* ============================================
     DELETE / CLEAR
     ============================================ */
  function deleteLast() {
    if (display.classList.contains('error')) {
      currentOperand = '0';
      display.classList.remove('error');
      updateDisplay();
      return;
    }

    if (currentOperand.length === 1) {
      currentOperand = '0';
    } else {
      currentOperand = currentOperand.slice(0, -1);
    }
    updateDisplay();
  }

  function clearDisplay() {
    if (errorTimeout) {
      clearTimeout(errorTimeout);
      errorTimeout = null;
    }
    currentOperand = '0';
    previousExpression = '';
    display.classList.remove('error', 'success');
    updateDisplay();
  }

  /* ============================================
     PERCENTAGE
     ============================================ */
  function handlePercent() {
    if (display.classList.contains('error')) return;

    try {
      // Convert the current number to number/100
      // If expression has operators, only apply % to the last number
      const value = parseFloat(currentOperand);
      if (!isNaN(value)) {
        currentOperand = (value / 100).toString();
        updateDisplay();
      }
    } catch (e) {
      showError('Error');
    }
  }

  /* ============================================
     SIGN TOGGLE (+/-)
     ============================================ */
  function toggleSign() {
    if (display.classList.contains('error')) return;

    if (currentOperand === '0') return;

    // If it's a simple number, negate it
    if (!/[+\-*/]/.test(currentOperand)) {
      const value = parseFloat(currentOperand);
      if (!isNaN(value)) {
        currentOperand = (value * -1).toString();
        updateDisplay();
      }
      return;
    }

    // For expressions, try to negate the last number
    const match = currentOperand.match(/^(.*)([+\-*/])(-?\d+\.?\d*)$/);
    if (match) {
      const [, prefix, op, num] = match;
      const negated = (parseFloat(num) * -1).toString();
      currentOperand = prefix + op + negated;
      updateDisplay();
    }
  }

  /* ============================================
     EVALUATE (=)
     ============================================ */
  function evaluate() {
    if (display.classList.contains('error')) return;

    const expression = currentOperand.trim();
    if (!expression || expression === '0') return;

    previousExpression = expression + ' =';
    updateDisplay();

    const result = CalculatorEngine.safeEvaluate(expression);

    if (result.success) {
      currentOperand = result.result;
      shouldResetOnNumber = true;
      showSuccess();
      addToHistory(expression, result.result);
    } else {
      showError(result.error);
    }

    updateDisplay();
  }

  /* ============================================
     PARENTHESES
     ============================================ */
  function openParenthesis() {
    if (shouldResetOnNumber) {
      currentOperand = '(';
      previousExpression = '';
      shouldResetOnNumber = false;
    } else if (currentOperand === '0') {
      currentOperand = '(';
    } else if (/\d$|\)$/.test(currentOperand)) {
      currentOperand += '*(';
    } else {
      currentOperand += '(';
    }
    updateDisplay();
  }

  function closeParenthesis() {
    // Only add if there's an unmatched opening paren
    const openCount = (currentOperand.match(/\(/g) || []).length;
    const closeCount = (currentOperand.match(/\)/g) || []).length;

    if (closeCount < openCount && !/[+\-*/(]$/.test(currentOperand)) {
      currentOperand += ')';
      updateDisplay();
    }
  }

  /* ============================================
     MEMORY FUNCTIONS
     ============================================ */
  function updateMemoryUI() {
    if (memory !== 0) {
      memoryIndicator.classList.add('active');
      memoryValueEl.textContent = CalculatorEngine.formatResult
        ? CalculatorEngine.formatResult(memory)
        : memory.toString();
    } else {
      memoryIndicator.classList.remove('active');
      memoryValueEl.textContent = '0';
    }
  }

  function memoryClear() {
    memory = 0;
    updateMemoryUI();
    animateMemoryButton('mc');
  }

  function memoryRecall() {
    const memStr = memory.toString();
    if (shouldResetOnNumber || currentOperand === '0') {
      currentOperand = memStr;
      shouldResetOnNumber = false;
    } else {
      currentOperand += memStr;
    }
    updateDisplay();
    animateMemoryButton('mr');
  }

  function memoryAdd() {
    const value = parseFloat(currentOperand);
    if (!isNaN(value) && !display.classList.contains('error')) {
      memory += value;
      updateMemoryUI();
    }
    animateMemoryButton('m-plus');
  }

  function memorySubtract() {
    const value = parseFloat(currentOperand);
    if (!isNaN(value) && !display.classList.contains('error')) {
      memory -= value;
      updateMemoryUI();
    }
    animateMemoryButton('m-minus');
  }

  function animateMemoryButton(type) {
    const btn = document.querySelector(`[data-memory="${type}"]`);
    if (btn) {
      btn.classList.add('pressed');
      setTimeout(() => btn.classList.remove('pressed'), 200);
    }
  }

  /* ============================================
     HISTORY PANEL
     ============================================ */
  function addToHistory(expression, result) {
    history.unshift({ expression, result });
    if (history.length > 10) {
      history.pop();
    }
    renderHistory();
  }

  function renderHistory() {
    if (history.length === 0) {
      historyList.innerHTML = '<div class="history-empty">No calculations yet</div>';
      return;
    }

    historyList.innerHTML = history.map((item, index) => `
      <div class="history-item" data-index="${index}">
        <div class="history-item-expression">${escapeHtml(item.expression)} =</div>
        <div class="history-item-result">${escapeHtml(item.result)}</div>
      </div>
    `).join('');

    // Click to load
    historyList.querySelectorAll('.history-item').forEach(item => {
      item.addEventListener('click', () => {
        const idx = parseInt(item.dataset.index);
        if (history[idx]) {
          currentOperand = history[idx].expression;
          shouldResetOnNumber = false;
          updateDisplay();
        }
      });
    });
  }

  function clearHistory() {
    history = [];
    renderHistory();
  }

  function toggleHistory() {
    historyPanel.classList.toggle('open');
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /* ============================================
     BUTTON RIPPLE EFFECT
     ============================================ */
  function createRipple(e, btn) {
    const ripple = document.createElement('span');
    ripple.className = 'btn-ripple';
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 500);
  }

  /* ============================================
     EVENT DELEGATION (buttons)
     ============================================ */
  calculator.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn, .btn-memory');
    if (!btn) return;

    // Ripple effect
    createRipple(e, btn);

    // Number buttons
    if (btn.hasAttribute('data-number')) {
      const value = btn.getAttribute('data-number') || btn.textContent;
      appendToDisplay(value);
      return;
    }

    // Memory buttons
    if (btn.hasAttribute('data-memory')) {
      const action = btn.dataset.memory;
      switch (action) {
        case 'mc': memoryClear(); break;
        case 'mr': memoryRecall(); break;
        case 'm-plus': memoryAdd(); break;
        case 'm-minus': memorySubtract(); break;
      }
      return;
    }

    // Action buttons
    if (btn.hasAttribute('data-action')) {
      const action = btn.dataset.action;
      const value = btn.dataset.value;

      switch (action) {
        case 'clear':
          clearDisplay();
          break;
        case 'backspace':
          deleteLast();
          break;
        case 'percent':
          handlePercent();
          break;
        case 'sign':
          toggleSign();
          break;
        case 'operator':
          if (display.classList.contains('error')) return;
          shouldResetOnNumber = false;
          // Prevent consecutive operators (replace last one)
          if (/[+\-*/]$/.test(currentOperand)) {
            currentOperand = currentOperand.slice(0, -1) + value;
          } else {
            currentOperand += value;
          }
          updateDisplay();
          break;
        case 'equals':
        case 'equals-double':
          evaluate();
          break;
        case 'paren-open':
          openParenthesis();
          break;
        case 'paren-close':
          closeParenthesis();
          break;
        case 'history-toggle':
          toggleHistory();
          break;
      }
    }
  });

  /* ============================================
     HISTORY CLEAR BUTTON
     ============================================ */
  historyClearBtn.addEventListener('click', clearHistory);

  /* ============================================
     KEYBOARD SUPPORT
     ============================================ */
  document.addEventListener('keydown', (e) => {
    const key = e.key;

    // Numbers
    if (/^[0-9.]$/.test(key)) {
      e.preventDefault();
      appendToDisplay(key);
      highlightButton(key);
      return;
    }

    // Operators
    if (['+', '-', '*', '/'].includes(key)) {
      e.preventDefault();
      if (display.classList.contains('error')) return;
      shouldResetOnNumber = false;
      if (/[+\-*/]$/.test(currentOperand)) {
        currentOperand = currentOperand.slice(0, -1) + key;
      } else {
        currentOperand += key;
      }
      updateDisplay();
      highlightButton(key === '*' ? '×' : key === '/' ? '÷' : key);
      return;
    }

    // Parentheses
    if (key === '(') {
      e.preventDefault();
      openParenthesis();
      return;
    }
    if (key === ')') {
      e.preventDefault();
      closeParenthesis();
      return;
    }

    // Enter = evaluate
    if (key === 'Enter') {
      e.preventDefault();
      evaluate();
      highlightButton('=');
      return;
    }

    // Backspace
    if (key === 'Backspace') {
      e.preventDefault();
      deleteLast();
      return;
    }

    // Escape = clear
    if (key === 'Escape') {
      e.preventDefault();
      clearDisplay();
      return;
    }

    // Percentage
    if (key === '%') {
      e.preventDefault();
      handlePercent();
      return;
    }
  });

  /* Highlight button on keyboard press */
  function highlightButton(char) {
    const buttons = calculator.querySelectorAll('.btn, .btn-memory');
    buttons.forEach(btn => {
      const text = btn.textContent.trim();
      const dataVal = btn.dataset.value;
      const dataNum = btn.dataset.number;

      if (text === char || dataVal === char || dataNum === char) {
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => {
          btn.style.transform = '';
        }, 120);
      }
    });
  }

  /* ============================================
     MOUSE POSITION TRACKING (for button glow)
     ============================================ */
  calculator.addEventListener('mousemove', (e) => {
    const btn = e.target.closest('.btn');
    if (btn) {
      const rect = btn.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      btn.style.setProperty('--mouse-x', x + '%');
      btn.style.setProperty('--mouse-y', y + '%');
    }
  });

  /* ============================================
     INITIAL RENDER
     ============================================ */
  updateDisplay();
  renderHistory();
});
