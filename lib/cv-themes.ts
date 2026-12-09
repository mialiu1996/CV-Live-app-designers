export const CV_THEMES = [
  { id: 'minimal', label: 'Minimal', background: '#ffffff' },
  { id: 'active-ledger', label: 'Ledger', background: '#ffffff' },
  { id: 'dark', label: 'Dark', background: '#050505' },
  { id: 'broadsheet', label: 'Broadsheet', background: '#F2F1EB' },
  { id: 'warm-sidebar', label: 'Warm', background: '#F7F4EE' },
  { id: 'typewriter', label: 'Typewriter', background: '#FAFAF8' },
  { id: 'academic', label: 'Academic', background: '#fdfbf6' },
  { id: 'apple', label: 'Apple', background: '#fbfbfd' },
  { id: 'spotify', label: 'Spotify', background: '#151916' },
] as const

export function getCVThemeBackground(theme: string) {
  return CV_THEMES.find(({ id }) => id === theme)?.background ?? CV_THEMES[0].background
}
