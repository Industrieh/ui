import { Button, Drawer, Segmented, Select, Setting } from '@industrieh/ui-react'
import { useState } from 'react'

import { SHIPPED } from '../theme/shipped'
import { ACCENT_CHOICES } from './accents'
import { REPO } from './links'
import { asOptions, LOCALES, THEMES, useSettings } from './settings'

/** The settings of the site, side by side in the bar. */
export function SettingsBar() {
  return (
    <>
      <LookSelect className="w-36" />
      <AccentSelect className="w-32" />
      <ThemeChoice />
      <LocaleChoice />
    </>
  )
}

/** The same settings where the bar has no room for them: each one on its row, with its name. */
export function SettingsPanel() {
  const { ownAccent } = useSettings()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button icon="settings" label="Display" aria-expanded={open} onClick={() => setOpen(!open)} />
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Display"
        footer={
          <Button href={REPO} icon="external">
            GitHub
          </Button>
        }
      >
        <Setting title="Theme">
          <LookSelect />
        </Setting>
        <Setting title="Dark or light">
          <ThemeChoice />
        </Setting>
        <Setting title="Accent" hint={ownAccent && 'To choose one, take the default theme.'}>
          <AccentSelect />
        </Setting>
        <Setting title="Language" hint="Of the components. The site is in English.">
          <LocaleChoice />
        </Setting>
      </Drawer>
    </>
  )
}

/** Alone in the bar, "Default" would not say of what. */
const LOOKS = SHIPPED.map(({ id, label }, i) => ({
  value: id,
  label: i === 0 ? `${label} theme` : label,
}))

function LookSelect({ className }: { className?: string }) {
  const { look, setLook } = useSettings()
  return (
    <Select
      label="Theme"
      hideLabel
      className={className}
      value={look}
      onChange={setLook}
      options={LOOKS}
    />
  )
}

/** More than four accents: a list, not a Segmented. */
function AccentSelect({ className }: { className?: string }) {
  const { accent, ownAccent, setAccent } = useSettings()
  return (
    <Select
      label="Accent"
      hideLabel
      className={className}
      disabled={ownAccent}
      value={ownAccent ? 'own' : accent}
      onChange={setAccent}
      options={ownAccent ? [{ value: 'own', label: 'Own accent' }] : asOptions(ACCENT_CHOICES)}
    />
  )
}

function ThemeChoice() {
  const { theme, setTheme } = useSettings()
  return (
    <Segmented
      label="Dark or light"
      value={theme}
      onChange={setTheme}
      options={asOptions(THEMES)}
    />
  )
}

function LocaleChoice() {
  const { locale, setLocale } = useSettings()
  return (
    <Segmented
      label="Language of the components"
      value={locale}
      onChange={setLocale}
      options={LOCALES.map(({ id, short }) => ({ value: id, label: short }))}
    />
  )
}
