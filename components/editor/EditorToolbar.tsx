'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCVStore } from '@/lib/cv-store'
import type { ThemeId } from '@/lib/cv-types'
import { CV_THEMES } from '@/lib/cv-themes'
import { DownloadPDFButton } from '../DownloadPDFButton'
import { createClient } from '@/lib/supabase/client'
import { Copy, Check, Globe, Lock, LogOut } from 'lucide-react'
import styles from './editor.module.css'

const BLUE = '#1111cc'
const BG = '#f3f4e8'

interface EditorToolbarProps {
  isPublished: boolean
  isDemo: boolean
}

export function EditorToolbar({ isPublished: initialIsPublished, isDemo }: EditorToolbarProps) {
  const router = useRouter()
  const { cv, isDirty, lastSaved, saveError, setTheme, markSaved, setSaveError } = useCVStore()
  const [copied, setCopied] = useState(false)
  const [isPublished, setIsPublished] = useState(initialIsPublished)
  const [publishLoading, setPublishLoading] = useState(false)

  // Debounced auto-save to Supabase
  useEffect(() => {
    if (isDemo || !isDirty || !cv) return
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/cv', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cvData: cv }),
        })
        if (res.ok) {
          markSaved()
        } else {
          const data = await res.json()
          setSaveError(data.error ?? 'Save failed')
        }
      } catch {
        setSaveError('Save failed — check your connection')
      }
    }, 600)
    return () => clearTimeout(timer)
  }, [isDemo, isDirty, cv, markSaved, setSaveError])

  async function togglePublish() {
    setPublishLoading(true)
    try {
      const res = await fetch('/api/cv/publish', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !isPublished }),
      })
      if (res.ok) {
        setIsPublished((prev) => !prev)
      }
    } finally {
      setPublishLoading(false)
    }
  }

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  function copyLink() {
    if (!cv) return
    navigator.clipboard.writeText(`${window.location.origin}/${cv.slug}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const saveLabel = saveError
    ? saveError
    : isDirty
    ? 'Saving…'
    : lastSaved
    ? `Saved ${new Date(lastSaved).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    : 'All changes saved'

  return (
    <div className={styles.toolbar} data-demo={isDemo}>
      {isDemo ? (
        <Link href="/" className={styles.brand}>CV.live</Link>
      ) : (
        <span className={styles.brand}>CV.live</span>
      )}

      {!isDemo && cv && (
        <span className={styles.slug}>
          /{cv.slug}
        </span>
      )}

      {/* Theme picker */}
      <div className={styles.themeButtons} role="group" aria-label="CV theme">
        {CV_THEMES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={cv?.theme === id}
            onClick={() => setTheme(id)}
            style={{
              padding: '4px 10px',
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.08em',
              cursor: 'pointer',
              fontFamily: 'inherit',
              border: `1px solid ${cv?.theme === id ? BLUE : 'rgba(10,10,180,0.2)'}`,
              backgroundColor: cv?.theme === id ? BLUE : 'transparent',
              color: cv?.theme === id ? BG : BLUE,
              transition: 'all 0.1s',
            }}
          >
            {label.toUpperCase()}
          </button>
        ))}
      </div>

      <select
        className={styles.themeSelect}
        aria-label="CV theme"
        value={cv?.theme ?? 'minimal'}
        onChange={(event) => setTheme(event.target.value as ThemeId)}
      >
        {CV_THEMES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
      </select>

      {/* Save status */}
      <span className={styles.saveStatus} data-error={Boolean(saveError)} role="status">
        {isDemo ? 'Demo · Edits reset on reload' : saveLabel}
      </span>

      <div className={styles.toolbarActions}>
        {!isDemo && (
          <>
            {/* Publish toggle */}
            <button
              onClick={togglePublish}
              disabled={publishLoading}
              title={isPublished ? 'Make private' : 'Publish CV'}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.08em',
                padding: '4px 10px',
                cursor: publishLoading ? 'not-allowed' : 'pointer',
                opacity: publishLoading ? 0.5 : 1,
                fontFamily: 'inherit',
                border: isPublished ? `1px solid rgba(10,10,180,0.5)` : `1px solid rgba(10,10,180,0.2)`,
                backgroundColor: isPublished ? 'rgba(10,10,180,0.08)' : 'transparent',
                color: BLUE,
              }}
            >
              {isPublished ? <Globe size={11} /> : <Lock size={11} />}
              {isPublished ? 'PUBLISHED' : 'PUBLISH'}
            </button>

            {/* Share */}
            <button
              onClick={copyLink}
              disabled={!isPublished}
              title={isPublished ? 'Copy public link' : 'Publish your CV to share it'}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.08em',
                padding: '4px 10px',
                cursor: isPublished ? 'pointer' : 'not-allowed',
                opacity: isPublished ? 1 : 0.35,
                fontFamily: 'inherit',
                border: `1px solid rgba(10,10,180,0.2)`,
                backgroundColor: 'transparent',
                color: BLUE,
              }}
            >
              {copied ? <Check size={11} /> : <Copy size={11} />}
              {copied ? 'COPIED!' : 'SHARE'}
            </button>
          </>
        )}

        {/* Download PDF */}
        {cv && (
          <DownloadPDFButton
            cvData={cv}
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.08em',
              padding: '4px 10px',
              backgroundColor: BLUE,
              color: BG,
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          />
        )}
      </div>

      {!isDemo && (
        <button
          className={styles.signOut}
          onClick={handleSignOut}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={13} />
        </button>
      )}
    </div>
  )
}
