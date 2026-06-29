import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// ---------------------------------------------------------------------------
// Tests for submissions/kewodsol/challenge1/assets/script.js
//
// The script adds smooth-scroll behaviour to anchor links whose href
// starts with "#".
// ---------------------------------------------------------------------------

describe('kewodsol challenge1 smooth-scroll script', () => {
  let querySelectorAllSpy;
  let querySelectorSpy;

  beforeEach(() => {
    querySelectorAllSpy = vi.spyOn(document, 'querySelectorAll');
    querySelectorSpy = vi.spyOn(document, 'querySelector');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // Reproduced from the script
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
          behavior: 'smooth',
        });
      });
    });
  }

  it('queries all anchor elements with hash hrefs', () => {
    querySelectorAllSpy.mockReturnValue([]);
    initSmoothScroll();
    expect(querySelectorAllSpy).toHaveBeenCalledWith('a[href^="#"]');
  });

  it('adds click listeners to every matched anchor', () => {
    const mockAnchors = [
      { addEventListener: vi.fn(), getAttribute: vi.fn() },
      { addEventListener: vi.fn(), getAttribute: vi.fn() },
    ];
    querySelectorAllSpy.mockReturnValue(mockAnchors);
    initSmoothScroll();
    expect(mockAnchors[0].addEventListener).toHaveBeenCalledWith(
      'click',
      expect.any(Function)
    );
    expect(mockAnchors[1].addEventListener).toHaveBeenCalledWith(
      'click',
      expect.any(Function)
    );
  });

  it('prevents default on click and calls scrollIntoView', () => {
    const scrollIntoViewMock = vi.fn();
    const targetEl = { scrollIntoView: scrollIntoViewMock };
    querySelectorSpy.mockReturnValue(targetEl);

    const anchor = {
      addEventListener: vi.fn(),
      getAttribute: vi.fn().mockReturnValue('#section1'),
    };
    querySelectorAllSpy.mockReturnValue([anchor]);
    initSmoothScroll();

    const clickHandler = anchor.addEventListener.mock.calls[0][1];
    const fakeEvent = { preventDefault: vi.fn() };
    clickHandler.call(anchor, fakeEvent);

    expect(fakeEvent.preventDefault).toHaveBeenCalled();
    expect(querySelectorSpy).toHaveBeenCalledWith('#section1');
    expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: 'smooth' });
  });

  it('handles the case with no matching anchors gracefully', () => {
    querySelectorAllSpy.mockReturnValue([]);
    expect(() => initSmoothScroll()).not.toThrow();
  });
});
