import './fonts/gemunu.css'
import '@fontsource/gemunu-libre/latin-700.css'
import '@fontsource/noto-sans-sinhala/sinhala-400.css'
import '@fontsource/noto-sans-sinhala/sinhala-600.css'
import '@fontsource/noto-sans-sinhala/latin-400.css'
import '@fontsource/noto-sans-sinhala/latin-600.css'
import './fonts/noto-space.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { L, medium } from './lang'
import './style.css'

document.documentElement.lang = medium
document.title = `The Maths Class · ${L('6 ශ්‍රේණිය ගණිතය', 'Grade 6 Mathematics')}`

// Load the font of digits and names before any of them is drawn onto a canvas.
document.fonts.load('700 40px "Gemunu Libre"', '0123456789අ').finally(() => {
  createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
})
