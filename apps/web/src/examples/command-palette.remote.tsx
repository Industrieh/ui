import { type CommandItem, CommandPalette } from '@industrieh/ui-react'
import { useEffect, useState } from 'react'

const COMMITS = ['Add the cart', 'Fix the total', 'Remove the banner', 'Speed up the search']

export default function CommandPaletteRemote() {
  const [text, setText] = useState('')
  const [answer, setAnswer] = useState<{ text: string; items: CommandItem[] }>()

  // Half a second after the last letter, as a server would.
  useEffect(() => {
    const items = COMMITS.filter((commit) => commit.toLowerCase().includes(text.toLowerCase()))
    const answered = setTimeout(
      () => setAnswer({ text, items: items.map((label) => ({ label, icon: 'branch' })) }),
      500,
    )
    return () => clearTimeout(answered)
  }, [text])

  return (
    <CommandPalette
      label="Search the commits"
      className="md:w-64"
      items={answer?.items ?? []}
      onSearch={setText}
      busy={answer?.text !== text}
    />
  )
}
