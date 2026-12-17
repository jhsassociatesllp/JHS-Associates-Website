import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import App from './App.tsx'
import './assets/fonts/fonts.css'
import './index.css'

// The built HTML already carries this page's title and tags for readers that do not run scripts.
// The app writes its own from here on, so the built ones are removed to avoid duplicates.
document.head.querySelectorAll('[data-static]').forEach((el) => el.remove())

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>,
)