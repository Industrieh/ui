import { Avatar, Counter, Kbd, Status, Tag } from '@industrieh/ui-react'

export default function StatusTagExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Status tone="ok">Online</Status>
      <Status tone="warn">To check</Status>
      <Status tone="danger">Down</Status>
      <Status tone="muted">To do</Status>
      <Tag>v2.4.0</Tag>
      <Tag tone="ok">Published</Tag>
      <Counter>12</Counter>
      <Kbd>z</Kbd>
      <Avatar name="Maya Chen" />
      <Avatar />
    </div>
  )
}
