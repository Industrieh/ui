import { Slider, Stepper } from '@industrieh/ui-react'

export default function SliderStepperExample() {
  return (
    <div className="flex max-w-[420px] flex-col gap-4">
      <Slider label="Volume" defaultValue={40} unit="%" />
      <div>
        <Stepper
          label="Zoom"
          defaultValue={100}
          min={50}
          max={150}
          step={10}
          unit="%"
          reset={100}
        />
      </div>
    </div>
  )
}
