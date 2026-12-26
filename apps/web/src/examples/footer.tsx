import { Footer, Page } from '@industrieh/ui-react'

export default function FooterExample() {
  return (
    <>
      <Page title="Plans">
        <p className="text-muted">The first site is free, and stays free.</p>
      </Page>
      <Footer
        links={[
          { label: 'Documentation', href: '#/components/prose' },
          { label: 'GitHub', href: 'https://github.com/Industrieh/ui' },
          { label: 'Legal', href: '#/components/footer' },
        ]}
      >
        MIT license. Made by the atlas team.
      </Footer>
    </>
  )
}
