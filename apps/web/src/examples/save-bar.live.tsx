import { Box, SaveBar, Setting, Switch } from '@industrieh/ui-react'
import { useState } from 'react'

const SAVED = { fetch: true, notes: false }

export default function SaveBarLiveExample() {
  const [saved, setSaved] = useState(SAVED)
  const [draft, setDraft] = useState(SAVED)
  const changes = Number(saved.fetch !== draft.fetch) + Number(saved.notes !== draft.notes)
  return (
    <div className="flex flex-col gap-4">
      <Box flush>
        <Setting title="Fetch every 5 minutes">
          <Switch bare checked={draft.fetch} onChange={(fetch) => setDraft({ ...draft, fetch })}>
            Fetch every 5 minutes
          </Switch>
        </Setting>
        <Setting title="Publish release notes">
          <Switch bare checked={draft.notes} onChange={(notes) => setDraft({ ...draft, notes })}>
            Publish release notes
          </Switch>
        </Setting>
      </Box>
      {changes > 0 && (
        <SaveBar onDiscard={() => setDraft(saved)} onSave={() => setSaved(draft)}>
          {changes === 1 ? '1 unsaved change' : `${changes} unsaved changes`}
        </SaveBar>
      )}
    </div>
  )
}
