import * as React from 'react'

import { LevelContext } from '../lib/level'
import { Anchor } from './anchor'

export interface StepsProps {
  /** Each one is a Step, in the order to follow. Their numbers come by themselves. */
  children: React.ReactNode
}

/** What to do, in order. */
export function Steps({ children }: StepsProps): React.JSX.Element {
  return <ol className="ih-steps">{children}</ol>
}

export interface StepProps {
  /** What the reader does there. It starts with a verb: "Install the packages". */
  title: React.ReactNode
  /** The level of the title, 3 for the steps of a part of the page. It looks the same at each level. */
  level?: 2 | 3 | 4
  /** Its address in the page: the title is then the link to it, like a Heading. */
  id?: string
  /** How, and what it gives: bare tags, as in a Prose, and components. */
  children?: React.ReactNode
}

/** One of the Steps. */
export function Step({ title, level = 3, id, children }: StepProps): React.JSX.Element {
  const Title = `h${level}` as const
  return (
    <li className="ih-step">
      <div className="ih-prose">
        <Title id={id} className="ih-step__title">
          {id ? <Anchor id={id}>{title}</Anchor> : title}
        </Title>
        <LevelContext value={level}>{children}</LevelContext>
      </div>
    </li>
  )
}
