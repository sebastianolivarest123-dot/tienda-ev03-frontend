import '@testing-library/jest-dom/vitest'

// Mock de métodos no implementados en JSDOM
if (typeof window !== 'undefined') {
  window.scrollTo = window.scrollTo || (() => {})
  
  if (window.HTMLMediaElement) {
    window.HTMLMediaElement.prototype.play = window.HTMLMediaElement.prototype.play || (() => Promise.resolve())
    window.HTMLMediaElement.prototype.pause = window.HTMLMediaElement.prototype.pause || (() => {})
    window.HTMLMediaElement.prototype.load = window.HTMLMediaElement.prototype.load || (() => {})
  }
}

