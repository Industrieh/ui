# Working on design with Claude

A good result comes from a short loop, always in the same order, more than from a long prompt.

## The loop, screen by screen

1. **The intent.** One sentence: what people come here to do, and the most important item.
2. **The layout.** Ask for two or three truly different layouts on a canvas, with these components and real data. Keep one.
3. **The states.** Empty, loading, failed, with a very long text, on a phone. Before writing code.
4. **The code.** Give the chosen mockup to Claude Code, in this repository for a component, in the app for a screen.
5. **The comparison.** Have the coded screen captured, compare it with the mockup, fix the gaps one by one.
6. **The rule.** A fix that comes up twice goes into [the guidelines](guidelines.md), not into the prompt.

## Wording a remark

Name the place, the problem and the effect you want.

| Too vague          | Useful                                                            |
| ------------------ | ----------------------------------------------------------------- |
| "Prettier"         | "The result reads after the form, it should be seen first"        |
| "Too busy"         | "Three outlines around the same field, keep the one of the field" |
| "More like GitHub" | "This list is uneven, align states, titles and dates"             |

## Review before shipping

- How many solid buttons? Only one.
- Does every color say something? If not, remove it.
- When you squint, does the most important thing stand out?
- What can go without losing information?
- Does everything work with the keyboard, in both themes, at 390px wide?
- Are the texts true, simple, without filler?
