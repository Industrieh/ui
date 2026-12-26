import { SideNav } from '@industrieh/ui-react'
import { Prose } from '@industrieh/ui-react/docs'
import { useState } from 'react'

const GUIDE = [
  { title: 'Start', pages: ['Install', 'Create a project', 'Deploy a site'] },
  { title: 'Domains', pages: ['Move a domain', 'Certificates', 'Redirects'] },
  { title: 'Teams', pages: ['Invite someone', 'Roles'] },
]

export default function GuideExample() {
  const [page, setPage] = useState('Deploy a site')
  return (
    <div className="grid gap-6 sm:grid-cols-[200px_minmax(0,1fr)]">
      <SideNav
        label="Guide"
        value={page}
        onSelect={setPage}
        groups={GUIDE.map(({ title, pages }) => ({
          title,
          items: pages.map((name) => ({ id: name, label: name })),
        }))}
      />
      <Prose>
        <h1>{page}</h1>
        <p>What it does, then how, one step at a time.</p>
      </Prose>
    </div>
  )
}
