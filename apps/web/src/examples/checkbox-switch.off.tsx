import { Switch } from '@industrieh/ui-react'

export default function SwitchOffExample() {
  return (
    <div className="flex max-w-[360px] flex-col gap-3">
      <Switch defaultChecked>Deploy after each merge</Switch>
      <Switch defaultChecked disabled="Only on the Team plan">
        Two machines at once
      </Switch>
    </div>
  )
}
