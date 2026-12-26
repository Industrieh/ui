import { Pager } from '@industrieh/ui-react/docs'

export default function PagerFirstExample() {
  return (
    <Pager
      label="Pages after the first one"
      next={{ title: 'Install', href: '#/components/steps' }}
    />
  )
}
