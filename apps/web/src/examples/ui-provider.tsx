import { DateField, Segmented, Slider, UiProvider } from '@industrieh/ui-react'
import { useState } from 'react'

export default function UiProviderExample() {
  const [locale, setLocale] = useState('en-GB')
  return (
    <div className="flex max-w-[420px] flex-col gap-4">
      <div className="flex">
        <Segmented
          label="Language"
          value={locale}
          onChange={setLocale}
          options={[
            { value: 'en-GB', label: 'British' },
            { value: 'en-US', label: 'American' },
            { value: 'fr-FR', label: 'French' },
          ]}
        />
      </div>
      <UiProvider locale={locale}>
        <DateField label="Delivery" defaultValue="2026-12-31" />
        <Slider label="Volume" defaultValue={40} unit="%" />
      </UiProvider>
    </div>
  )
}
