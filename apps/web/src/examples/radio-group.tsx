import { RadioGroup } from '@industrieh/ui-react'

export default function RadioGroupExample() {
  return (
    <RadioGroup
      label="Machine"
      defaultValue="small"
      className="max-w-[480px]"
      options={[
        {
          value: 'small',
          label: 'Small',
          detail: 'For a site of a few pages',
          aside: '2 cores, 4 GB',
        },
        { value: 'large', label: 'Large', detail: 'For a shop', aside: '8 cores, 16 GB' },
        {
          value: 'huge',
          label: 'Huge',
          detail: 'For a search over millions of pages',
          aside: '32 cores, 128 GB',
          disabled: 'Not in Paris yet',
        },
      ]}
    />
  )
}
