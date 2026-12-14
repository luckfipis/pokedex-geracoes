import '@testing-library/jest-dom/vitest'
import { configure } from '@testing-library/dom'

// Cada página é baixada na primeira vez que abre: com o computador ocupado, 1 segundo é pouco.
configure({ asyncUtilTimeout: 5000 })

// O jsdom não desenha a página, então não tem rolagem até um elemento.
if (typeof Element !== 'undefined') Element.prototype.scrollIntoView ??= () => {}
