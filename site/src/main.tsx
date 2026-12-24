import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './style.css'
const root = document.getElementById('root')!
// inside somebody else's page the buttons could be covered by theirs, so there is only a way out
if (window.top !== window.self) { const a = document.createElement('a'); a.href = location.origin + location.pathname; a.target = '_blank'; a.rel = 'noopener'; a.className = 'btn'; a.textContent = 'Open Q!NK in its own tab'; root.append(a) }
else createRoot(root).render(<StrictMode><App /></StrictMode>)
