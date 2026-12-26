import { CodeBlock } from '@industrieh/ui-react/docs'

const CODE = `import { deploy } from 'atlas'

// Only the site: the docs have their own release.
const release = await deploy('shop', { branch: 'main', wait: true })

console.log(release.url)`

export default function CodeBlockExample() {
  return <CodeBlock title="deploy.ts" code={CODE} />
}
