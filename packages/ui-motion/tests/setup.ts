import { afterEach } from 'vitest'

import { install, played, reader } from './browser'

install()
afterEach(() => {
  played.length = 0
  reader.isCalm = false
})
