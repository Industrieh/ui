import { Box, Segmented, Setting, Switch } from '@industrieh/ui-react'
import { useState } from 'react'

export default function SettingOffExample() {
  const [isOnline, setOnline] = useState(false)
  const reason = isOnline ? undefined : 'Only for a site that is online'
  return (
    <Box title="shop" flush>
      <Setting title="Online" hint="Anyone with the address can open it.">
        <Switch bare checked={isOnline} onChange={setOnline}>
          Online
        </Switch>
      </Setting>
      <Setting title="Listed in search engines" disabled={reason}>
        <Switch bare defaultChecked>
          Listed in search engines
        </Switch>
      </Setting>
      <Setting title="Backups" disabled={reason}>
        <Segmented
          label="Backups"
          options={[
            { value: 'day', label: 'Every day' },
            { value: 'week', label: 'Every week' },
          ]}
        />
      </Setting>
    </Box>
  )
}
