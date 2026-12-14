import '@testing-library/jest-dom/vitest'

// O jsdom não desenha a página, então não tem rolagem até um elemento.
if (typeof Element !== 'undefined') Element.prototype.scrollIntoView ??= () => {}
