import { CodeBlock } from '@industrieh/ui-react/docs'

const TREE = `atlas/
  pages/
    index.tsx
    shop.tsx
  atlas.config.ts`

export default function CodeBlockPlainExample() {
  return (
    <div className="flex flex-col gap-4">
      <CodeBlock language="shell" code="bunx atlas init" />
      <CodeBlock language="text" label="the files of the project" copy={false} code={TREE} />
    </div>
  )
}
