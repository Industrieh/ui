import { Checkbox, Switch } from '@industrieh/ui-react'

export default function CheckboxSwitchExample() {
  return (
    <div className="flex max-w-[420px] flex-col gap-3">
      <Checkbox label="shop#44" defaultChecked />
      <Checkbox label="shop#45, already closed" disabled />
      <Switch defaultChecked>Fetch every 5 minutes</Switch>
      <Switch>Publish release notes</Switch>
    </div>
  )
}
