import { Notice } from '@industrieh/ui-react'

export default function NoticeTonesExample() {
  return (
    <div className="flex flex-col gap-3">
      <Notice title="A new version is ready.">It installs the next time you open the app.</Notice>
      <Notice tone="ok" title="Version 2.4.0 is online.">
        Every ticket of the sprint is in it.
      </Notice>
    </div>
  )
}
