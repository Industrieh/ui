import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './app'
import { PhoneScreen } from './pages/phone'
import { phoneScreen } from './site/route'

import './style.css'

const screen = phoneScreen()

createRoot(document.getElementById('app')!).render(
  <StrictMode>{screen === null ? <App /> : <PhoneScreen screen={screen} />}</StrictMode>,
)
