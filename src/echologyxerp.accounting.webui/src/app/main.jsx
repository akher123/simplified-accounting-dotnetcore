import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import '@/styles/theme.css'
import '@/styles/layout.css'
import '@/styles/pages.css'
import '@/styles/documents.css'
import '@/styles/sections.css'
import '@/styles/global.css'
import App from './App'
import AppProviders from './providers/AppProviders'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </StrictMode>,
)
