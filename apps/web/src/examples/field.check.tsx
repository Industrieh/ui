import { Field } from '@industrieh/ui-react'
import { useState } from 'react'

export default function FieldCheckExample() {
  const [email, setEmail] = useState('maya@example')
  const wrong = email !== '' && !/^\S+@\S+\.\S+$/.test(email)
  return (
    <div className="max-w-[320px]">
      <Field
        type="email"
        label="Email"
        hint="To receive the release notes."
        error={wrong ? 'Add an extension, like .com' : undefined}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
    </div>
  )
}
