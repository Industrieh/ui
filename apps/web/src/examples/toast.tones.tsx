import { Toast } from '@industrieh/ui-react'

export default function ToastTonesExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {/* `inline` keeps them in the page, for this example. */}
      <Toast inline onClose={() => {}}>
        Both emails are sent
      </Toast>
      <Toast inline tone="warn" onClose={() => {}}>
        Sent, but one address is unknown
      </Toast>
      <Toast
        inline
        tone="danger"
        onClose={() => {}}
        action={{ label: 'Send again', onSelect: () => {} }}
      >
        The emails did not leave
      </Toast>
    </div>
  )
}
