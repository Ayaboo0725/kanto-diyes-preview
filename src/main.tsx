import { createRoot } from 'react-dom/client'
import '@fontsource/big-shoulders-display/700.css'
import '@fontsource/big-shoulders-display/800.css'
import '@fontsource/big-shoulders-display/900.css'
import '@fontsource-variable/fraunces/wght.css'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/manrope/wght.css'
import './index.css'
import App from './App.tsx'

// StrictMode intentionally omitted: GSAP timelines + the WebGL scene are
// created imperatively and double-invoked effects cause visible flashes in dev.
createRoot(document.getElementById('root')!).render(<App />)
