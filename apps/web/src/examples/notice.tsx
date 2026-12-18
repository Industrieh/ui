import { Button, Notice } from '@industrieh/ui-react'

export default function NoticeExample() {
  return (
    <div className="flex flex-col gap-3">
      <Notice tone="warn" title="2 branches are behind." action={<Button>Rebase</Button>}>
        release/2.4 has moved since yesterday.
      </Notice>
      <Notice tone="danger" title="The repository does not answer.">
        Check your connection, then fetch again.
      </Notice>
    </div>
  )
}
