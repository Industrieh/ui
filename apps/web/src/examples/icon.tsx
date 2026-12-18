import { Icon } from '@industrieh/ui-react'

export default function IconExample() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Icon name="branch" />
      <Icon name="merge" />
      <Icon name="ticket" />
      <span className="ih-ok">
        <Icon name="check-circle" />
      </span>
      <Icon name="shape-star" size={22} />
    </div>
  )
}
