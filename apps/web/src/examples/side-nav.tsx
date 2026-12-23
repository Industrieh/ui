import { Box, Select, Setting, SideNav, Switch } from '@industrieh/ui-react'
import { useState } from 'react'

export default function SideNavExample() {
  const [page, setPage] = useState('general')
  const [language, setLanguage] = useState('English')
  return (
    <div className="grid gap-6 sm:grid-cols-[200px_minmax(0,1fr)]">
      <SideNav
        label="Settings"
        value={page}
        onSelect={setPage}
        groups={[
          { items: [{ id: 'general', label: 'General', value: language }] },
          { title: 'Project', items: [{ id: 'sync', label: 'Sync', value: '5 min' }] },
        ]}
      />
      <Box flush title={page === 'general' ? 'General' : 'Sync'}>
        {page === 'general' ? (
          <Setting title="Language" hint="Of the menus and the dates.">
            <Select
              label="Language"
              hideLabel
              options={['English', 'French']}
              value={language}
              onChange={setLanguage}
            />
          </Setting>
        ) : (
          <Setting title="Fetch every 5 minutes" hint="Only while the app is open.">
            <Switch bare defaultChecked>
              Fetch every 5 minutes
            </Switch>
          </Setting>
        )}
      </Box>
    </div>
  )
}
