import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './app'
import { PhoneScreen } from './pages/phone'
import { ThemePreview } from './pages/theme/preview-app'
import { phoneScreen, THEME_SCREEN } from './site/route'

import './style.css'
import 'virtual:looks.css'

const place = document.querySelector('#app')
if (!place) throw new Error('index.html has no #app')
const screen = phoneScreen(location.search)

function Shown() {
  if (screen === null) return <App />
  return screen === THEME_SCREEN ? <ThemePreview /> : <PhoneScreen screen={screen} />
}

createRoot(place).render(
  <StrictMode>
    <Shown />
  </StrictMode>,
)
