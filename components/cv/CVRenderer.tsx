import type { CVData, CVRenderContext } from '@/lib/cv-types'
import { MinimalTheme } from './themes/MinimalTheme'
import { DarkTheme } from './themes/DarkTheme'
import { ActiveLedgerTheme } from './themes/ActiveLedgerTheme'
import { BroadsheetTheme } from './themes/BroadsheetTheme'
import { WarmSidebarTheme } from './themes/WarmSidebarTheme'
import { TypewriterTheme } from './themes/TypewriterTheme'
import { AcademicTheme } from './themes/AcademicTheme'
import { AppleTheme } from './themes/AppleTheme'
import { SpotifyTheme } from './themes/SpotifyTheme'

interface CVRendererProps {
  data: CVData
  context: CVRenderContext
}

export function CVRenderer({ data, context }: CVRendererProps) {
  const visibleData = { ...data, experience: data.experience.filter((e) => !e.hidden) }
  const theme = renderTheme({ data: visibleData, context })

  return context.isPdfRender ? theme : <div className="cv-web">{theme}</div>
}

function renderTheme({ data, context }: CVRendererProps) {
  switch (data.theme) {
    case 'minimal':
      return <MinimalTheme data={data} context={context} />
    case 'dark':
      return <DarkTheme data={data} context={context} />
    case 'active-ledger':
      return <ActiveLedgerTheme data={data} context={context} />
    case 'broadsheet':
      return <BroadsheetTheme data={data} context={context} />
    case 'warm-sidebar':
      return <WarmSidebarTheme data={data} context={context} />
    case 'typewriter':
      return <TypewriterTheme data={data} context={context} />
    case 'academic':
      return <AcademicTheme data={data} context={context} />
    case 'apple':
      return <AppleTheme data={data} context={context} />
    case 'spotify':
      return <SpotifyTheme data={data} context={context} />
    default:
      return <MinimalTheme data={data} context={context} />
  }
}
