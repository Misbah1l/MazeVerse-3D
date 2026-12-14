import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { PwaUpdatePrompt } from './pwa/PwaUpdatePrompt.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {/* Registers the service worker in production builds only. */}
    {import.meta.env.PROD && <PwaUpdatePrompt />}
  </StrictMode>,
)
