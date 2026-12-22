import '@fontsource/gemunu-libre/sinhala-700.css'
import '@fontsource/gemunu-libre/latin-700.css'
import '@fontsource/noto-sans-sinhala/sinhala-400.css'
import '@fontsource/noto-sans-sinhala/sinhala-600.css'
import '@fontsource/noto-sans-sinhala/latin-400.css'
import '@fontsource/noto-sans-sinhala/latin-600.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './style.css'

// Load the digit font before any card is drawn onto a canvas.
document.fonts.load('700 40px "Gemunu Libre"', '0123456789').finally(() => {
  createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
})
