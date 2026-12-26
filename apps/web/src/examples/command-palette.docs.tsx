import { CommandPalette } from '@industrieh/ui-react'

const PAGES = [
  { title: 'Install', path: '#install', parts: ['With npm', 'From the sources'] },
  { title: 'Configure', path: '#configure', parts: ['The file', 'Environment variables'] },
  { title: 'Deploy', path: '#deploy', parts: ['On a server', 'Behind a proxy'] },
]

export default function CommandPaletteDocs() {
  return (
    <CommandPalette
      label="Search the docs"
      className="md:w-64"
      items={PAGES.flatMap(({ title, path, parts }) => [
        { label: title, icon: 'book' as const, href: path },
        ...parts.map((part) => ({ label: part, detail: title, href: path, searchOnly: true })),
      ])}
    />
  )
}
