import { Menu } from '@industrieh/ui-react'
import { useState } from 'react'

export default function MenuCheckedExample() {
  const [isLive, setLive] = useState(true)
  const [language, setLanguage] = useState('en')
  return (
    <Menu
      label="Options"
      align="start"
      icon="settings"
      items={[
        { label: 'Refresh by itself', checked: isLive, onSelect: () => setLive(!isLive) },
        'separator',
        {
          label: 'Language',
          value: language,
          onChange: setLanguage,
          options: [
            { value: 'en', label: 'English' },
            { value: 'es', label: 'Spanish' },
          ],
        },
      ]}
    />
  )
}
