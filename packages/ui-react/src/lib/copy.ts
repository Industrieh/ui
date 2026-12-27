import * as React from 'react'

/** Copies this text, and says so for two seconds, or until it is another one. */
export function useCopy(text: string): [copied: boolean, copy: () => void] {
  /** A new one each time: a second copy starts the two seconds again. */
  const [last, setLast] = React.useState<{ text: string } | null>(null)

  React.useEffect(() => {
    if (!last) return
    const timer = setTimeout(() => setLast(null), 2000)
    return () => clearTimeout(timer)
  }, [last])

  const write = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setLast({ text })
    } catch {
      // Refused by the browser, or not there at all outside HTTPS: nothing then says "Copied".
    }
  }
  return [last?.text === text, () => void write()]
}
