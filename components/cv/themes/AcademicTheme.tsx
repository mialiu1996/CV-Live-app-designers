import type { CSSProperties } from 'react'
import { ContactLine, EducationList, ExperienceList, ThemePages, ThemeSection } from './ThemeSections'
import type { ThemeProps } from './ThemeSections'

const ink = '#28221b'
const muted = '#5c5145'
const rule = '#b7ac9a'
const headingStyle: CSSProperties = {
  borderBottom: `1px solid ${rule}`,
  paddingBottom: '0.25rem',
  fontSize: '0.95rem',
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
}

export function AcademicTheme({ data, context }: ThemeProps) {
  const { bio, education, skills, languages } = data
  const name = [bio.firstName, bio.lastName].filter(Boolean).join(' ')

  return (
    <ThemePages
      data={data}
      context={context}
      style={{ color: ink, fontFamily: '"Times New Roman", "CV Roman", Times, serif', fontSize: '1rem', lineHeight: 1.45 }}
    >
      {(experience, firstPage) => (
        <>
          <header style={{ textAlign: 'center', borderBottom: `1px solid ${rule}`, paddingBottom: firstPage ? '1rem' : '0.55rem' }}>
            {firstPage ? (
              <>
                <h1 style={{ margin: 0, fontSize: 'var(--cv-academic-name-size, 2.85rem)', lineHeight: 1.08, fontWeight: 400 }}>
                  {name}
                </h1>
                {bio.title && <p style={{ margin: '0.35rem 0 0', fontSize: '1.15rem', fontStyle: 'italic' }}>{bio.title}</p>}
                <ContactLine bio={bio} style={{ justifyContent: 'center', marginTop: '0.65rem', color: muted }} />
                {bio.availability && <p style={{ margin: '0.35rem 0 0', color: muted, fontSize: '0.9rem' }}>{bio.availability}</p>}
              </>
            ) : <strong style={{ fontSize: '1.05rem' }}>{name}</strong>}
          </header>

          {firstPage && (
            <>
              {bio.summary && (
                <ThemeSection title="Profile" headingStyle={headingStyle}>
                  <p style={{ margin: 0, whiteSpace: 'pre-wrap', maxWidth: '75ch' }}>{bio.summary}</p>
                </ThemeSection>
              )}
              {education.length > 0 && (
                <ThemeSection title="Education" headingStyle={headingStyle}>
                  <EducationList entries={education} color={muted} />
                </ThemeSection>
              )}
              {(skills.length > 0 || languages.length > 0) && (
                <ThemeSection
                  title={skills.length && languages.length ? 'Skills and Languages' : skills.length ? 'Skills' : 'Languages'}
                  headingStyle={headingStyle}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem 1.25rem', justifyContent: 'space-between' }}>
                    {skills.length > 0 && <p style={{ margin: 0 }}>{skills.join(' · ')}</p>}
                    {languages.length > 0 && (
                      <p style={{ margin: 0 }}>{languages.map(({ name, level }) => `${name} (${level})`).join(' · ')}</p>
                    )}
                  </div>
                </ThemeSection>
              )}
            </>
          )}

          {experience.length > 0 && (
            <ThemeSection title="Experience" headingStyle={headingStyle}>
              <ExperienceList entries={experience} colors={{ muted, accent: ink, dateStyle: { fontStyle: 'italic' } }} />
            </ThemeSection>
          )}
        </>
      )}
    </ThemePages>
  )
}
