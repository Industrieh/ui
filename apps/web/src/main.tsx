import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './app'
import { PhoneScreen } from './pages/phone'
import { phoneScreen } from './site/route'

import './style.css'

const place = document.querySelector('#app')
if (!place) throw new Error('index.html has no #app')
const screen = phoneScreen(location.search)

createRoot(place).render(
  <StrictMode>{screen === null ? <App /> : <PhoneScreen screen={screen} />}</StrictMode>,
)
