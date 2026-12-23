import { Checkbox } from '@industrieh/ui-react'
import { useState } from 'react'

const TICKETS = ['shop#38', 'shop#41', 'shop#44']

export default function CheckboxAllExample() {
  const [checked, setChecked] = useState(['shop#38'])
  const all = checked.length === TICKETS.length
  return (
    <div className="flex flex-col gap-3">
      <Checkbox
        label="Every ticket"
        checked={all}
        partial={checked.length > 0 && !all}
        onChange={() => setChecked(all ? [] : TICKETS)}
      />
      <div className="flex flex-col gap-3 pl-6">
        {TICKETS.map((t) => (
          <Checkbox
            key={t}
            label={t}
            checked={checked.includes(t)}
            onChange={(e) =>
              setChecked(e.target.checked ? [...checked, t] : checked.filter((c) => c !== t))
            }
          />
        ))}
      </div>
    </div>
  )
}
