import { Box, Figure, Setting, ThemeSwitch } from '@industrieh/ui-react'
import { useState } from 'react'

export default function HeldThemeExample() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light')
  return (
    <div data-theme={theme} className="rounded-block bg-ground p-4 text-ink">
      <Box title="Preview" flush>
        <Setting title="Theme of the preview">
          <ThemeSwitch label="Theme of the preview" value={theme} onChange={setTheme} />
        </Setting>
        <div className="p-4">
          <Figure value={6240} label="visits this quarter" />
        </div>
      </Box>
    </div>
  )
}
