/**
 * calculator.js — Safe Expression Evaluation Engine
 *
 * Provides safeEvaluate() with:
 * - Regex validation (only allowed characters)
 * - Balanced parentheses check
 * - Division by zero detection
 * - Number formatting (avoids scientific notation)
 * - Graceful error handling
 */

(function (global) {
  'use strict';

  // Allowed characters: digits, operators, parentheses, decimal, whitespace
  const ALLOWED_REGEX = /^[0-9+\-*/().\s]+$/;

  // Division by zero pattern: / followed by 0 or 0.0...
  const DIV_ZERO_REGEX = /\/\s*0+(?:\.0+)?(?:\s*$|[^0-9])/;

  // Consecutive operators pattern (invalid)
  const CONSECUTIVE_OPS_REGEX = /[+\-*/]{2,}/;

  /**
   * Count parentheses to check balance
   * @param {string} expr
   * @returns {boolean}
   */
  function hasBalancedParentheses(expr) {
    let count = 0;
    for (const ch of expr) {
      if (ch === '(') count++;
      else if (ch === ')') count--;
      if (count < 0) return false; // Closing before opening
    }
    return count === 0;
  }

  /**
   * Check for empty parentheses ()
   * @param {string} expr
   * @returns {boolean}
   */
  function hasEmptyParentheses(expr) {
    return /\(\s*\)/.test(expr);
  }

  /**
   * Format result to avoid scientific notation and limit decimals
   * @param {number} num
   * @returns {string}
   */
  function formatResult(num) {
    // Handle special values
    if (!Number.isFinite(num)) {
      throw new Error("Can't divide by zero");
    }

    if (Number.isNaN(num)) {
      throw new Error('Invalid calculation');
    }

    // Check if it's effectively an integer
    if (Number.isInteger(num)) {
      return num.toString();
    }

    // For decimals, limit to 10 decimal places max
    const str = num.toPrecision(12);
    const trimmed = parseFloat(str).toString();

    // If still too long with decimals, round to 8 decimal places
    if (trimmed.length > 15) {
      const rounded = Math.round(num * 1e8) / 1e8;
      return rounded.toString();
    }

    return trimmed;
  }

  /**
   * Pre-process expression before evaluation
   * Handles implicit multiplication like "2(3)" -> "2*(3)"
   * @param {string} expr
   * @returns {string}
   */
  function preprocessExpression(expr) {
    // Add * between number and opening paren: "2(" -> "2*("
    expr = expr.replace(/(\d)\s*\(/g, '$1*(');
    // Add * between closing paren and number: ")2" -> ")*2"
    expr = expr.replace(/\)\s*(\d)/g, ')*$1');
    // Add * between closing and opening paren: ")(" -> ")*("
    expr = expr.replace(/\)\s*\(/g, ')*(');
    return expr;
  }

  /**
   * Safely evaluate a mathematical expression
   * @param {string} expression — raw expression string
   * @returns {{success: boolean, result?: string, error?: string}}
   */
  function safeEvaluate(expression) {
    if (!expression || expression.trim() === '') {
      return { success: false, error: 'Empty expression' };
    }

    const trimmed = expression.trim();

    // Check allowed characters only
    if (!ALLOWED_REGEX.test(trimmed)) {
      return { success: false, error: 'Invalid characters in expression' };
    }

    // Check balanced parentheses
    if (!hasBalancedParentheses(trimmed)) {
      return { success: false, error: 'Unbalanced parentheses' };
    }

    // Check empty parentheses
    if (hasEmptyParentheses(trimmed)) {
      return { success: false, error: 'Empty parentheses ()' };
    }

    // Check consecutive operators (basic check)
    // Allow "*-", "/-", "+-" for negative numbers but flag others
    const cleanedForConsecutive = trimmed
      .replace(/\*\-/g, 'X') // temporarily replace *-
      .replace(/\/\-/g, 'D') // temporarily replace /-
      .replace(/\+\-/g, 'P'); // temporarily replace +-

    if (CONSECUTIVE_OPS_REGEX.test(cleanedForConsecutive)) {
      return { success: false, error: 'Invalid operator sequence' };
    }

    // Check division by zero
    if (DIV_ZERO_REGEX.test(trimmed)) {
      return { success: false, error: "Can't divide by zero" };
    }

    try {
      // Preprocess for implicit multiplication
      let processed = preprocessExpression(trimmed);

      // Use Function constructor for safe evaluation (no access to outer scope)
      const fn = new Function('return (' + processed + ')');
      const result = fn();

      // Validate result
      if (typeof result !== 'number' || Number.isNaN(result)) {
        return { success: false, error: 'Invalid result' };
      }

      // Check for Infinity (division by zero that slipped through)
      if (!Number.isFinite(result)) {
        return { success: false, error: "Can't divide by zero" };
      }

      return {
        success: true,
        result: formatResult(result)
      };

    } catch (err) {
      return {
        success: false,
        error: err.message || 'Calculation error'
      };
    }
  }

  // Expose to global scope
  global.CalculatorEngine = {
    safeEvaluate,
    formatResult,
    hasBalancedParentheses
  };

})(window);
