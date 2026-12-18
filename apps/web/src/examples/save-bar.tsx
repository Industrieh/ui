import { SaveBar } from '@industrieh/ui-react'

export default function SaveBarExample() {
  return (
    <SaveBar onDiscard={() => {}} onSave={() => {}}>
      2 unsaved changes
    </SaveBar>
  )
}
