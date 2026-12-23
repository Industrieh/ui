import type { ReactNode } from 'react'

/** Up to this many characters, a code stays in one piece: a line never cuts it. */
const WHOLE = 24

/** A text where `code` is between backticks and names are between double asterisks. */
export function rich(text: string): ReactNode {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) => {
    if (part.startsWith('`'))
      return (
        <code
          key={i}
          className={`rounded-[5px] bg-head px-[3px] py-0.5 font-mono text-[0.9em] text-ink ${
            part.length - 2 > WHOLE
              ? 'box-decoration-clone [overflow-wrap:anywhere]'
              : 'whitespace-nowrap'
          }`}
        >
          {part.slice(1, -1)}
        </code>
      )
    if (part.startsWith('**'))
      return (
        <strong key={i} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      )
    return part
  })
}
