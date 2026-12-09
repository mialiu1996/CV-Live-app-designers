'use client'

import { useState } from 'react'
import { createCVStore, CVStoreContext } from '@/lib/cv-store'
import type { CVData } from '@/lib/cv-types'
import { EditorToolbar } from './EditorToolbar'
import { PreviewPane } from './PreviewPane'
import { BioForm } from './forms/BioForm'
import { ExperienceForm } from './forms/ExperienceForm'
import { SkillsForm } from './forms/SkillsForm'
import { EducationForm } from './forms/EducationForm'
import { LanguagesForm } from './forms/LanguagesForm'
import styles from './editor.module.css'

const BLUE = '#1111cc'
const BG = '#f3f4e8'
const GRID = 'rgba(10, 10, 180, 0.12)'

type EditorView = 'edit' | 'preview'

type Tab = 'bio' | 'experience' | 'skills' | 'education' | 'languages'

const TABS: { id: Tab; label: string }[] = [
  { id: 'bio', label: 'Bio' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'languages', label: 'Languages' },
]

interface EditorLayoutProps {
  initialCV: CVData
  isPublished?: boolean
  isDemo?: boolean
}

export function EditorLayout({ initialCV, isPublished = false, isDemo = false }: EditorLayoutProps) {
  const [store] = useState(() => createCVStore(initialCV))
  const [activeTab, setActiveTab] = useState<Tab>('bio')
  const [view, setView] = useState<EditorView>('edit')

  function switchView(nextView: EditorView) {
    if (view === nextView) return

    const activeElement = document.activeElement
    if (activeElement instanceof HTMLElement && activeElement.closest('#editor-form')) {
      activeElement.blur()
    }

    setView(nextView)
    window.scrollTo(0, 0)
  }

  return (
    <CVStoreContext.Provider value={store}>
      <div
        className={styles.editor}
        style={{
          backgroundColor: BG,
          backgroundImage: `
            linear-gradient(to right, ${GRID} 1px, transparent 1px),
            linear-gradient(to bottom, ${GRID} 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          fontFamily: 'var(--font-inter), Inter, sans-serif',
          color: BLUE,
        }}
      >
        <EditorToolbar isPublished={isPublished} isDemo={isDemo} />

        <div className={styles.viewSwitch} role="group" aria-label="Editor view">
          <button type="button" aria-pressed={view === 'edit'} aria-controls="editor-form" onClick={() => switchView('edit')}>
            Edit
          </button>
          <button type="button" aria-pressed={view === 'preview'} aria-controls="editor-preview" onClick={() => switchView('preview')}>
            Preview
          </button>
        </div>

        <div className={styles.workspace} data-view={view}>
          <aside id="editor-form" className={styles.formPane} aria-label="Edit CV">
            <div className={styles.formTabs} role="group" aria-label="CV section">
              {TABS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={activeTab === id}
                  onClick={() => setActiveTab(id)}
                  style={{
                    fontSize: 9,
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    fontFamily: 'inherit',
                    background: 'none',
                    border: 'none',
                    borderBottom: activeTab === id ? `2px solid ${BLUE}` : '2px solid transparent',
                    color: activeTab === id ? BLUE : `rgba(10,10,180,0.4)`,
                    transition: 'all 0.1s',
                  }}
                >
                  {label.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Form content */}
            <div className={styles.formContent}>
              {activeTab === 'bio' && <BioForm />}
              {activeTab === 'experience' && <ExperienceForm />}
              {activeTab === 'skills' && <SkillsForm />}
              {activeTab === 'education' && <EducationForm />}
              {activeTab === 'languages' && <LanguagesForm />}
            </div>
          </aside>

          <section id="editor-preview" className={styles.previewPane} aria-label="CV preview">
            <PreviewPane />
          </section>
        </div>
      </div>
    </CVStoreContext.Provider>
  )
}
