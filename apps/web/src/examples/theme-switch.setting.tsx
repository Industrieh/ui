import { Box, Setting, ThemeSwitch } from '@industrieh/ui-react'

export default function ThemeSettingExample() {
  return (
    <Box title="Display" flush>
      <Setting title="Dark or light" hint="Kept in this browser.">
        <ThemeSwitch />
      </Setting>
    </Box>
  )
}
