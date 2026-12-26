import { Pager } from '@industrieh/ui-react/docs'

export default function PagerExample() {
  return (
    <Pager
      label="Pages of the guide"
      previous={{ title: 'Install', href: '#/components/steps' }}
      next={{ title: 'Deploy a site', href: '#/components/prose' }}
    />
  )
}
