import { Button } from '@industrieh/ui-react'
import { Launch } from '@industrieh/ui-react/desktop'

export default function LaunchExample() {
  return (
    <Launch hero title="atlas" text="Keep your branches tidy." points={['shop', 'blog', 'docs']}>
      <Button variant="primary" icon="folder">
        Open a project
      </Button>
    </Launch>
  )
}
