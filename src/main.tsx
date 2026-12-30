import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/istok-web/latin-400.css'
import '@fontsource/istok-web/latin-700.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
