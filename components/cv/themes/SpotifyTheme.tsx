import type { CSSProperties } from 'react'
import { ContactLine, EducationList, ExperienceList, ThemePages, ThemeSection } from './ThemeSections'
import type { ThemeProps } from './ThemeSections'

const ink = '#f2f7f3'
const muted = '#b6c7bd'
const accent = '#76efa3'
const rule = '#3b5043'
const headingStyle: CSSProperties = {
  color: accent,
  fontSize: '1.15rem',
  letterSpacing: '-0.02em',
}
const skillStyle: CSSProperties = {
  border: `1px solid ${rule}`,
  borderRadius: '99px',
  padding: '0.12rem 0.55rem',
}

export function SpotifyTheme({ data, context }: ThemeProps) {
  const { bio, education, skills, languages } = data
  const name = [bio.firstName, bio.lastName].filter(Boolean).join(' ')

  return (
    <ThemePages
      data={data}
      context={context}
      style={{ color: ink, fontFamily: 'system-ui, "Segoe UI", sans-serif', fontSize: '0.9375rem', lineHeight: 1.6 }}
    >
      {(experience, firstPage) => (
        <>
          {firstPage ? (
            <header style={{
              margin: 'calc(-1 * var(--cv-page-padding, 10mm)) calc(-1 * var(--cv-page-padding, 10mm)) 0',
              padding: 'var(--cv-page-padding, 10mm)',
              background: 'radial-gradient(ellipse at 90% 0%, #207144 0%, transparent 70%), linear-gradient(145deg, #193e2b 0%, #151916 88%)',
            }}>
              {bio.availability && (
                <p style={{ margin: '0 0 0.55rem', color: accent, fontSize: '0.82rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span aria-hidden="true" style={{ width: '0.46rem', height: '0.46rem', flexShrink: 0, background: accent, borderRadius: '50%' }} />
                  {bio.availability}
                </p>
              )}
              <h1 style={{ margin: 0, fontSize: 'var(--cv-spotify-name-size, 3.75rem)', fontWeight: 900, letterSpacing: '-0.067em', lineHeight: 1.03 }}>
                {name}
              </h1>
              {bio.title && <p style={{ margin: '0.5rem 0 0', color: accent, fontSize: '1.1rem', fontWeight: 750 }}>{bio.title}</p>}
              {bio.summary && <p style={{ margin: '0.65rem 0 0', maxWidth: '62ch', color: ink, whiteSpace: 'pre-wrap' }}>{bio.summary}</p>}
              <ContactLine bio={bio} linkColor={accent} style={{ marginTop: '0.75rem', color: muted }} />
            </header>
          ) : (
            <header style={{ paddingBottom: '0.55rem', borderBottom: `1px solid ${rule}`, color: ink, fontWeight: 800 }}>{name}</header>
          )}

          {firstPage && (
            <>
              {skills.length > 0 && (
                <ThemeSection title="Skills" headingStyle={headingStyle}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', fontSize: '0.85rem' }}>
                    {skills.map((skill, index) => <span key={index} style={{ ...skillStyle, backgroundColor: '#203128' }}>{skill}</span>)}
                  </div>
                </ThemeSection>
              )}
              <div className="cv-columns" style={{ display: 'flex', columnGap: '2rem' }}>
                {education.length > 0 && (
                  <div style={{ flex: '2 1 0', minWidth: 0 }}>
                    <ThemeSection title="Education" headingStyle={headingStyle}>
                      <EducationList entries={education} color={muted} />
                    </ThemeSection>
                  </div>
                )}
                {languages.length > 0 && (
                  <div style={{ flex: '1 1 0', minWidth: 0 }}>
                    <ThemeSection title="Languages" headingStyle={headingStyle}>
                      {languages.map(({ id, name, level }) => (
                        <p key={id} style={{ margin: '0 0 0.35rem' }}>{name} <span style={{ color: muted }}>· {level}</span></p>
                      ))}
                    </ThemeSection>
                  </div>
                )}
              </div>
            </>
          )}

          {experience.length > 0 && (
            <ThemeSection title="Experience" headingStyle={headingStyle}>
              <ExperienceList entries={experience} colors={{ muted, accent, divider: rule, skillStyle }} />
            </ThemeSection>
          )}
        </>
      )}
    </ThemePages>
  )
}
