import { render, type RenderResult } from '@testing-library/react'
import * as React from 'react'

import { UiProvider } from '../src/index'

/** Renders as in an app, in British English unless told otherwise. `rerender` keeps the state. */
export const show = (node: React.ReactNode, locale = 'en-GB'): RenderResult =>
  render(node, {
    wrapper: ({ children }: React.PropsWithChildren) => (
      <UiProvider locale={locale}>{children}</UiProvider>
    ),
  })
