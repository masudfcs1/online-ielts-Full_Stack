import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock;

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

Element.prototype.scrollIntoView = vi.fn();

// Align jsdom Request/AbortSignal with Node 24 undici Request used by MSW + RTK Query
const NativeRequest = globalThis.Request;

globalThis.Request = class TestCompatibleRequest extends NativeRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    const resolvedInput =
      typeof input === 'string' && input.startsWith('/')
        ? `http://localhost:5173${input}`
        : input;
    if (init && 'signal' in init) {
      const { signal: _jsdomSignal, ...rest } = init;
      super(resolvedInput, rest);
    } else {
      super(resolvedInput, init);
    }
  }
} as typeof Request;
