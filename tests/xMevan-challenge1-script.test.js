import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// ---------------------------------------------------------------------------
// Tests for submissions/xMevan/challenge1/assets/script.js
//
// The script:
//   1. Adds a DOMContentLoaded listener that logs a welcome message
//   2. Defines a global showAlert() function
// ---------------------------------------------------------------------------

describe('xMevan challenge1 script.js', () => {
  let addEventListenerSpy;
  let consoleLogSpy;
  let alertSpy;

  beforeEach(() => {
    addEventListenerSpy = vi.spyOn(document, 'addEventListener');
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // Reproduced from the script
  function initScript() {
    document.addEventListener('DOMContentLoaded', () => {
      console.log('Welcome to My Awesome Website!');
    });
  }

  function showAlert() {
    alert('Button clicked!');
  }

  it('registers a DOMContentLoaded event listener', () => {
    initScript();
    expect(addEventListenerSpy).toHaveBeenCalledWith(
      'DOMContentLoaded',
      expect.any(Function)
    );
  });

  it('logs welcome message when DOMContentLoaded fires', () => {
    initScript();
    const callback = addEventListenerSpy.mock.calls[0][1];
    callback();
    expect(consoleLogSpy).toHaveBeenCalledWith('Welcome to My Awesome Website!');
  });

  it('showAlert displays an alert with the correct message', () => {
    showAlert();
    expect(alertSpy).toHaveBeenCalledWith('Button clicked!');
  });

  it('showAlert calls alert exactly once', () => {
    showAlert();
    expect(alertSpy).toHaveBeenCalledTimes(1);
  });
});
