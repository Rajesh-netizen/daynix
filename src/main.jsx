
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import App from './App.jsx'
import './index.css'

import { AppProvider } from './context/AppContext'

// ==========================================
// DAYNIX SERVICE WORKER REGISTRATION
// ==========================================

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registration =
        await navigator.serviceWorker.register('/sw.js')

      console.log(
        'DAYNIX Service Worker registered:',
        registration.scope
      )
    } catch (error) {
      console.error(
        'DAYNIX Service Worker registration failed:',
        error
      )
    }
  })
}

// ==========================================
// RENDER APPLICATION
// ==========================================

ReactDOM.createRoot(
  document.getElementById('root')
).render(
  <AppProvider>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </AppProvider>
)
