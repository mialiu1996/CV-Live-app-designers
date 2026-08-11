export type ThemeId = 'minimal' | 'active-ledger' | 'dark' | 'broadsheet' | 'warm-sidebar' | 'typewriter'

export interface CVRenderContext {
  mode: 'web' | 'pdf'
  isPdfRender: boolean
  /**
   * Split indices into `experience` marking where each PDF page should end,
   * measured by rendering the CV once in Puppeteer and packing items by
   * their real rendered height (see lib/pdf-utils.ts#estimatePageBreaks).
   * - `undefined` (web preview, or PDF before measurement): themes fall back
   *   to their default fixed-size chunking.
   * - `[]`: render everything as one unbounded page-1 frame — used for the
   *   measurement pass itself.
   * - `[5, 8]` etc: real measured split points for the final PDF render.
   */
  pageBreaks?: number[]
}

export interface CVBio {
  firstName: string
  lastName: string
  title: string
  location: string
  availability?: string
  summary: string
  email: string
  phone?: string
  website?: string
  linkedin?: string
  github?: string
  twitter?: string
}

export interface CVExperience {
  id: string
  title: string
  company: string
  startDate: string
  endDate: string // "Present" or date string
  impactLine: string // highlighted impact sentence
  description: string
  skills: string[]
  caseStudyUrl?: string
  hidden?: boolean
}

export interface CVEducation {
  id: string
  degree: string
  institution: string
  startDate: string
  endDate: string
  description?: string
}

export interface CVLanguage {
  id: string
  name: string
  level: 'Native' | 'Fluent' | 'Professional' | 'Basic'
}

export interface CVData {
  slug: string
  theme: ThemeId
  accentColor: string
  bio: CVBio
  experience: CVExperience[]
  skills: string[]
  education: CVEducation[]
  languages: CVLanguage[]
}
