import * as React from 'react'

import { cx } from '../lib/cx'

export interface PageProps {
  /** Vide : la page pose son propre titre (Launch, réglages). */
  title: string
  /** À droite du titre, en gris : un chemin, une date. */
  note?: React.ReactNode
  /** Espace de travail : toute la largeur, et le contenu remplit la hauteur. */
  wide?: boolean
  action?: React.ReactNode
  children: React.ReactNode
}

/** Le corps de page : largeur, marges, titre et action principale. */
export function Page({ title, note, wide, action, children }: PageProps): React.JSX.Element {
  return (
    <main className={cx('ih-page', wide && 'ih-page--wide')}>
      {title && (
        <div className="ih-page__head">
          <div className="ih-page__title">
            <h1>{title}</h1>
            {note && <span className="ih-muted">{note}</span>}
          </div>
          {action && <div className="ih-page__actions">{action}</div>}
        </div>
      )}
      {children}
    </main>
  )
}
