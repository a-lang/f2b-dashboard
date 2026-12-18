/**
 * utils.js — Fail2Ban Dashboard Shared Utilities
 * Common helper functions used across charts.js, app.js, and other modules.
 */

(function () {
  'use strict';

  // ============================================================
  // HTML Escaping
  // ============================================================

  /**
   * Escape HTML special characters to prevent XSS.
   * @param {string} str - String to escape
   * @returns {string} Escaped string
   */
  function escapeHtml(str) {
    if (str == null) return '';
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(String(str)));
    return div.innerHTML;
  }

  // ============================================================
  // Number Formatting
  // ============================================================

  /**
   * Format a number with locale-specific separators.
   * @param {number} num - Number to format
   * @returns {string} Formatted number or '--'
   */
  function formatNumber(num) {
    if (num == null || isNaN(num)) return '--';
    return Number(num).toLocaleString();
  }

  // ============================================================
  // Debounce
  // ============================================================

  /**
   * Debounce a function call.
   * @param {Function} fn - Function to debounce
   * @param {number} delay - Delay in milliseconds
   * @returns {Function} Debounced function
   */
  function debounce(fn, delay) {
    var timer = null;
    return function () {
      var context = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(context, args);
      }, delay);
    };
  }

  // ============================================================
  // Theme Detection
  // ============================================================

  /**
   * Check if dark theme is active.
   * @returns {boolean}
   */
  function isDarkTheme() {
    return document.documentElement.getAttribute('data-theme') !== 'light';
  }

  // ============================================================
  // Color Conversion
  // ============================================================

  /**
   * Convert hex color to rgba string.
   * @param {string} hex - Hex color (e.g., '#f87171')
   * @param {number} alpha - Alpha value (0-1)
   * @returns {string} rgba color string
   */
  function hexToRgba(hex, alpha) {
    if (!hex || hex.charAt(0) !== '#') return 'rgba(128,128,128,' + alpha + ')';
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  // ============================================================
  // Error Banner
  // ============================================================

  /**
   * Show the error banner with a message.
   * Creates the banner element if it does not exist.
   * @param {string} message - Error message to display
   */
  function showErrorBanner(message) {
    var banner = document.getElementById('error-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'error-banner';
      banner.className = 'error-banner';
      var container = document.querySelector('.dashboard-container');
      if (container) {
        container.insertBefore(banner, container.firstChild);
      } else {
        document.body.insertBefore(banner, document.body.firstChild);
      }
    }
    banner.textContent = message || t('errors.dataUnavailable');
    banner.classList.remove('hidden');
  }

  /**
   * Hide the error banner.
   */
  function hideErrorBanner() {
    var banner = document.getElementById('error-banner');
    if (banner) {
      banner.classList.add('hidden');
    }
  }

  // ============================================================
  // Duration Formatting
  // ============================================================

  /**
   * Format seconds into a human-readable duration string (i18n-aware).
   * @param {number} seconds - Duration in seconds (e.g. 7200, 259200)
   * @returns {string} Formatted duration (e.g. "2 hours", "3 days 4 hours")
   */
  function formatDuration(seconds) {
    if (seconds == null || isNaN(seconds) || seconds <= 0) return '--';

    var days = Math.floor(seconds / 86400);
    var hours = Math.floor(seconds / 3600);
    var minutes = Math.floor(seconds / 60);

    if (days >= 1) {
      var remainHours = Math.floor((seconds % 86400) / 3600);
      if (remainHours > 0) {
        return days + ' ' + (days === 1 ? t('time.day') : t('time.days')) +
          ' ' + remainHours + ' ' + (remainHours === 1 ? t('time.hour') : t('time.hours'));
      }
      return days + ' ' + (days === 1 ? t('time.day') : t('time.days'));
    }
    if (hours >= 1) {
      return hours + ' ' + (hours === 1 ? t('time.hour') : t('time.hours'));
    }
    if (minutes >= 1) {
      return minutes + ' ' + (minutes === 1 ? t('time.minute') : t('time.minutes'));
    }
    return seconds + ' ' + (seconds === 1 ? t('time.second') : t('time.seconds'));
  }

  // ============================================================
  // Dashboard Data Validation
  // ============================================================

  /**
   * Validate that dashboard data has the expected structure.
   * @param {*} data - Data to validate
   * @returns {boolean}
   */
  function isValidDashboardData(data) {
    if (!data || typeof data !== 'object') return false;
    if (!data.summary || typeof data.summary !== 'object') return false;
    if (typeof data.summary.totalAttacks !== 'number') return false;
    return true;
  }

  // ============================================================
  // Public API
  // ============================================================

  window.escapeHtml = escapeHtml;
  window.formatNumber = formatNumber;
  window.formatDuration = formatDuration;
  window.debounce = debounce;
  window.isDarkTheme = isDarkTheme;
  window.hexToRgba = hexToRgba;
  window.showErrorBanner = showErrorBanner;
  window.hideErrorBanner = hideErrorBanner;
  window.isValidDashboardData = isValidDashboardData;
})();
