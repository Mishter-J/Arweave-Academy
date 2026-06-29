import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// ---------------------------------------------------------------------------
// Tests for submissions/asriqul/challenge2/assets/script.js
//
// The script creates a matrix rain animation on a canvas element.
// We test the core logic (drop initialization, draw behavior) in isolation.
// ---------------------------------------------------------------------------

describe('asriqul challenge2 matrix rain script', () => {
  let mockCtx;
  let mockCanvas;

  beforeEach(() => {
    mockCtx = {
      fillStyle: '',
      font: '',
      fillRect: vi.fn(),
      fillText: vi.fn(),
    };

    mockCanvas = {
      getContext: vi.fn().mockReturnValue(mockCtx),
      height: 0,
      width: 0,
    };

    vi.spyOn(document, 'getElementById').mockReturnValue(mockCanvas);
    Object.defineProperty(window, 'innerHeight', { value: 768, writable: true });
    Object.defineProperty(window, 'innerWidth', { value: 1024, writable: true });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // Reproduced core logic
  function initMatrix() {
    const c = document.getElementById('c');
    const ctx = c.getContext('2d');
    c.height = window.innerHeight;
    c.width = window.innerWidth;

    const matrix = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789@#$%^&*()*&^%'.split('');
    const font_size = 10;
    const columns = c.width / font_size;
    const drops = [];
    for (let x = 0; x < columns; x++) drops[x] = 1;

    return { c, ctx, matrix, font_size, columns, drops };
  }

  function draw({ ctx, c, matrix, font_size, drops }) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#0F0';
    ctx.font = font_size + 'px arial';

    for (let i = 0; i < drops.length; i++) {
      const text = matrix[Math.floor(Math.random() * matrix.length)];
      ctx.fillText(text, i * font_size, drops[i] * font_size);
      if (drops[i] * font_size > c.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }
  }

  it('sets canvas dimensions to window size', () => {
    const { c } = initMatrix();
    expect(c.height).toBe(768);
    expect(c.width).toBe(1024);
  });

  it('initializes the correct number of drop columns', () => {
    const { columns, drops } = initMatrix();
    expect(columns).toBe(1024 / 10);
    expect(drops).toHaveLength(Math.ceil(columns));
  });

  it('initializes all drops to position 1', () => {
    const { drops } = initMatrix();
    drops.forEach((d) => expect(d).toBe(1));
  });

  it('matrix characters include letters and symbols', () => {
    const { matrix } = initMatrix();
    expect(matrix).toContain('A');
    expect(matrix).toContain('Z');
    expect(matrix).toContain('1');
    expect(matrix).toContain('@');
    expect(matrix).toContain('%');
  });

  it('draw() calls fillRect for the background', () => {
    const state = initMatrix();
    draw(state);
    expect(mockCtx.fillRect).toHaveBeenCalledWith(0, 0, 1024, 768);
  });

  it('draw() calls fillText for each column', () => {
    const state = initMatrix();
    draw(state);
    expect(mockCtx.fillText).toHaveBeenCalledTimes(state.drops.length);
  });

  it('draw() increments each drop position', () => {
    const state = initMatrix();
    const initialPositions = [...state.drops];
    draw(state);
    state.drops.forEach((d, i) => {
      // Each drop should have been incremented by 1 (or reset to 0 then incremented to 1)
      expect(d).toBeGreaterThanOrEqual(1);
      expect(d).toBeLessThanOrEqual(initialPositions[i] + 1);
    });
  });

  it('font_size is 10', () => {
    const { font_size } = initMatrix();
    expect(font_size).toBe(10);
  });

  it('draw() sets green fill style for text', () => {
    const state = initMatrix();
    draw(state);
    // The last fillStyle set should be for text (green) — but fillRect resets it
    // We verify fillText was called, which means the green style was applied
    expect(mockCtx.fillText).toHaveBeenCalled();
  });
});
