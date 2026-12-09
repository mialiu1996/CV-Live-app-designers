import type { CSSProperties, ReactNode } from 'react'
import type { CVBio, CVData, CVEducation, CVExperience, CVRenderContext } from '@/lib/cv-types'
import { getCVThemeBackground } from '@/lib/cv-themes'
import { groupByPageBreaks } from '@/lib/pagination-utils'
import { ensureHttp } from '@/lib/url-utils'
import { DescriptionRenderer } from '../sections/DescriptionRenderer'

export interface ThemeProps {
  data: CVData
  context: CVRenderContext
}

interface ThemePagesProps extends ThemeProps {
  style: CSSProperties
  children: (experience: CVExperience[], firstPage: boolean) => ReactNode
}

export function ThemePages({ data, context, style, children }: ThemePagesProps) {
  const pages = data.experience.length
    ? groupByPageBreaks(data.experience, context.pageBreaks, [5, 6, Infinity])
    : [[]]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: context.isPdfRender ? 0 : 'var(--cv-page-gap, 2rem)' }}>
      {pages.map((experience, index) => (
        <article
          key={index}
          className="cv-page"
          data-cv-theme={data.theme}
          style={{
            ...style,
            width: context.isPdfRender ? '210mm' : '100%',
            maxWidth: '210mm',
            marginInline: 'auto',
            padding: 'var(--cv-page-padding, 10mm)',
            overflowWrap: 'anywhere',
            boxSizing: 'border-box',
            backgroundColor: getCVThemeBackground(data.theme),
          }}
        >
          {children(experience, index === 0)}
        </article>
      ))}
    </div>
  )
}

interface ContactLineProps {
  bio: CVBio
  style?: CSSProperties
  linkColor?: string
}

export function ContactLine({ bio, style, linkColor = 'inherit' }: ContactLineProps) {
  const links = [
    { href: bio.email ? `mailto:${bio.email}` : '', label: bio.email },
    { href: bio.phone ? `tel:${bio.phone}` : '', label: bio.phone },
    { href: bio.website && ensureHttp(bio.website), label: bio.website },
    { href: bio.linkedin && ensureHttp(bio.linkedin), label: 'LinkedIn' },
    { href: bio.github && ensureHttp(bio.github), label: 'GitHub' },
    { href: bio.twitter && ensureHttp(bio.twitter), label: 'X / Twitter' },
  ]

  if (!bio.location && !links.some(({ href }) => href)) return null

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem 0.9rem', fontSize: '0.85rem', ...style }}>
      {bio.location && <span>{bio.location}</span>}
      {links.map(({ href, label }) => href && (
        <a key={href} href={href} style={{ color: linkColor, textDecoration: 'underline', textUnderlineOffset: '0.2em' }}>
          {label}
        </a>
      ))}
    </div>
  )
}

interface SectionProps {
  title: string
  headingStyle: CSSProperties
  children: ReactNode
}

export function ThemeSection({ title, headingStyle, children }: SectionProps) {
  return (
    <section style={{ marginTop: '1.35rem', minWidth: 0 }}>
      <h2 style={{ margin: '0 0 0.7rem', fontWeight: 700, fontSize: '1.1rem', breakAfter: 'avoid', ...headingStyle }}>
        {title}
      </h2>
      {children}
    </section>
  )
}

interface EntryStyles {
  muted: string
  accent: string
  divider?: string
  dateStyle?: CSSProperties
  skillStyle?: CSSProperties
}

export function ExperienceList({ entries, colors }: { entries: CVExperience[]; colors: EntryStyles }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
      {entries.map((entry) => (
        <div
          key={entry.id}
          data-exp-idx={entry.id}
          style={{
            breakInside: 'avoid',
            borderTop: colors.divider && `1px solid ${colors.divider}`,
            paddingTop: colors.divider ? '0.65rem' : 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.12rem 1rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.06rem', fontWeight: 700 }}>{entry.title}</h3>
            <DateRange start={entry.startDate} end={entry.endDate} style={{ color: colors.muted, ...colors.dateStyle }} />
          </div>
          {entry.company && <p style={{ margin: '0.12rem 0 0', color: colors.muted }}>{entry.company}</p>}
          {entry.impactLine && <p style={{ margin: '0.4rem 0 0', fontWeight: 600, color: colors.accent }}>{entry.impactLine}</p>}
          <DescriptionRenderer text={entry.description} style={{ marginTop: '0.38rem', maxWidth: '70ch' }} />
          {(entry.skills.length > 0 || entry.caseStudyUrl) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.2rem 0.65rem', marginTop: '0.5rem', color: colors.muted, fontSize: '0.82rem' }}>
              {entry.skills.map((skill, index) => <span key={index} style={colors.skillStyle}>{skill}</span>)}
              {entry.caseStudyUrl && (
                <a href={ensureHttp(entry.caseStudyUrl)} style={{ color: colors.accent, textDecoration: 'underline' }}>Case study ↗</a>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export function EducationList({ entries, color }: { entries: CVEducation[]; color: string }) {
  return (
    <div style={{ display: 'grid', gap: '0.65rem' }}>
      {entries.map((entry) => (
        <div key={entry.id} style={{ breakInside: 'avoid' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.12rem 1rem' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>{entry.degree}</h3>
            <DateRange start={entry.startDate} end={entry.endDate} style={{ color }} />
          </div>
          {entry.institution && <p style={{ margin: '0.12rem 0 0', color }}>{entry.institution}</p>}
          {entry.description && <DescriptionRenderer text={entry.description} style={{ marginTop: '0.3rem' }} />}
        </div>
      ))}
    </div>
  )
}

function DateRange({ start, end, style }: { start: string; end: string; style: CSSProperties }) {
  const range = [start, end].filter(Boolean).join(' – ')
  if (!range) return null

  return <span style={{ fontSize: '0.82rem', fontVariantNumeric: 'tabular-nums', ...style }}>{range}</span>
}
