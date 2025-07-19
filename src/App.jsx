import React, { useEffect, useState } from 'react'
import Quiz from './components/Quiz.jsx'
import Settings from './components/Settings.jsx'
import { loadSettings, saveSettings, loadBestScore, saveBestScore } from './utils/storage.js'
import { t } from './utils/i18n.js'

export default function App() {
  const [settings, setSettings] = useState(loadSettings())
  const [best, setBest] = useState(loadBestScore())
  const [open, setOpen] = useState(false)

  useEffect(() => {
    saveSettings(settings)
  }, [settings])

  useEffect(() => {
    // Lock scroll when modal open
    document.body.classList.toggle('modal-open', open)
    return () => document.body.classList.remove('modal-open')
  }, [open])

  function onFinish(score) {
    if (score > best) {
      setBest(score)
      saveBestScore(score)
    }
  }

  return (
    <div className="app-wrap">
      <header className="app-header">
        <h1> {t(settings.lang, 'title')}</h1>
        <p className="subtitle">{t(settings.lang, 'subtitle')}</p>
      </header>
      <main>
        <div className="top-controls">
          <button className="chip" onClick={() => setOpen(true)} aria-haspopup="dialog">⚙️ {t(settings.lang, 'settingsBtn')}</button>
          <div className="best">{t(settings.lang, 'best')} <strong>{best}</strong></div>
        </div>
        <Quiz settings={settings} onFinish={onFinish} />
      </main>
      <footer className="app-footer">
        <p>
          Bayrak verileri: <a href="https://restcountries.com" target="_blank" rel="noreferrer">REST Countries</a> •
          Bayrak görselleri: <a href="https://flagcdn.com" target="_blank" rel="noreferrer">flagcdn.com</a>
        </p>
      </footer>
      {open && <Settings value={settings} onClose={() => setOpen(false)} onChange={setSettings} />}
    </div>
  )
}
