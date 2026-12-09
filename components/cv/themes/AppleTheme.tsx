import type { CSSProperties } from 'react'
import { ContactLine, EducationList, ExperienceList, ThemePages, ThemeSection } from './ThemeSections'
import type { ThemeProps } from './ThemeSections'

const ink = '#1d2532'
const muted = '#49576a'
const accent = '#1754ad'
const rule = '#d7e0ed'
const headingStyle: CSSProperties = {
  color: ink,
  fontSize: '1.2rem',
  letterSpacing: '-0.035em',
}

export function AppleTheme({ data, context }: ThemeProps) {
  const { bio, education, skills, languages } = data
  const name = [bio.firstName, bio.lastName].filter(Boolean).join(' ')

  return (
    <ThemePages
      data={data}
      context={context}
      style={{ color: ink, fontFamily: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif', fontSize: '0.9375rem', lineHeight: 1.55 }}
    >
      {(experience, firstPage) => (
        <>
          {firstPage ? (
            <header style={{
              background: 'radial-gradient(ellipse at 100% 0%, #e1edfc 0%, transparent 72%), #f0f3f8',
              borderRadius: '1.25rem',
              padding: 'var(--cv-page-padding, 1.8rem)',
            }}>
              <h1 style={{ margin: 0, fontSize: 'var(--cv-apple-name-size, 3.2rem)', fontWeight: 700, letterSpacing: '-0.06em', lineHeight: 1.05 }}>
                {name}
              </h1>
              {bio.title && <p style={{ margin: '0.42rem 0 0', color: accent, fontSize: '1.15rem', fontWeight: 600 }}>{bio.title}</p>}
              {bio.summary && <p style={{ margin: '0.8rem 0 0', maxWidth: '55ch', whiteSpace: 'pre-wrap' }}>{bio.summary}</p>}
              <ContactLine bio={bio} linkColor={accent} style={{ marginTop: '1rem', paddingTop: '0.65rem', borderTop: `1px solid ${rule}`, color: muted }} />
              {bio.availability && <p style={{ margin: '0.4rem 0 0', fontSize: '0.85rem', color: muted }}>{bio.availability}</p>}
            </header>
          ) : (
            <header style={{ borderBottom: `1px solid ${rule}`, paddingBottom: '0.55rem', fontSize: '1.05rem', fontWeight: 700 }}>{name}</header>
          )}

          {firstPage && (
            <div className="cv-columns" style={{ display: 'flex', columnGap: '2rem' }}>
              {education.length > 0 && (
                <div style={{ flex: '1 1 0', minWidth: 0 }}>
                  <ThemeSection title="Education" headingStyle={headingStyle}>
                    <EducationList entries={education} color={muted} />
                  </ThemeSection>
                </div>
              )}
              {(skills.length > 0 || languages.length > 0) && (
                <div style={{ flex: '1 1 0', minWidth: 0 }}>
                  {skills.length > 0 && (
                    <ThemeSection title="Skills" headingStyle={headingStyle}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                        {skills.map((skill, index) => (
                          <span key={index} style={{ backgroundColor: '#eaf1fc', color: '#234c85', fontSize: '0.85rem', borderRadius: '0.4rem', padding: '0.16rem 0.5rem' }}>{skill}</span>
                        ))}
                      </div>
                    </ThemeSection>
                  )}
                  {languages.length > 0 && (
                    <ThemeSection title="Languages" headingStyle={headingStyle}>
                      <p style={{ margin: 0, color: muted }}>{languages.map(({ name, level }) => `${name} · ${level}`).join(', ')}</p>
                    </ThemeSection>
                  )}
                </div>
              )}
            </div>
          )}

          {experience.length > 0 && (
            <ThemeSection title="Experience" headingStyle={headingStyle}>
              <ExperienceList entries={experience} colors={{ muted, accent, divider: rule }} />
            </ThemeSection>
          )}
        </>
      )}
    </ThemePages>
  )
}
