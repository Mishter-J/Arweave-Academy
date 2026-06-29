/**
 * Shared navigation utilities for Arweave Academy challenge submissions.
 *
 * Provides smooth-scroll for anchor links and a simple console welcome message
 * on DOMContentLoaded.
 *
 * Usage:
 *   <script src="../../../shared/js/navigation.js"></script>
 */

(function () {
  "use strict";

  /** Smooth-scroll to any in-page anchor link. */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener("click", function (e) {
        var target = document.querySelector(this.getAttribute("href"));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  /**
   * Log a welcome message.
   * @param {string} [siteName] - Optional site name shown in the console.
   */
  function logWelcome(siteName) {
    var name = siteName || document.title || "Arweave Academy";
    console.log("Welcome to " + name + "!");
  }

  document.addEventListener("DOMContentLoaded", function () {
    initSmoothScroll();
    logWelcome();
  });
})();
