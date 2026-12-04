export const TABS = [
  { id: 'puzzle', label: 'Puzzle lab' },
  { id: 'casino', label: 'Casino simulator' },
  { id: 'architect', label: 'Architect studio' },
] as const

export type Tab = (typeof TABS)[number]
