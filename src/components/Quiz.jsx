import React, { useEffect, useMemo, useRef, useState } from 'react'
import { shuffleArray, pickN } from '../utils/random.js'
import { beepCorrect, beepWrong } from '../utils/sound.js'
import { t } from '../utils/i18n.js'

const API_URL = 'https://restcountries.com/v3.1/all?fields=name,translations,flags,cca2,region'

const FALLBACK = [
  { name: { common: 'Türkiye' }, translations:{ tur:{common:'Türkiye'} }, flags: { svg: 'https://flagcdn.com/tr.svg', png: 'https://flagcdn.com/w320/tr.png' }, cca2: 'TR', region: 'Asia' },
  { name: { common: 'United States' }, translations:{ tur:{common:'Amerika Birleşik Devletleri'} }, flags: { svg: 'https://flagcdn.com/us.svg', png: 'https://flagcdn.com/w320/us.png' }, cca2: 'US', region: 'Americas' },
  { name: { common: 'France' }, translations:{ tur:{common:'Fransa'} }, flags: { svg: 'https://flagcdn.com/fr.svg', png: 'https://flagcdn.com/w320/fr.png' }, cca2: 'FR', region: 'Europe' },
  { name: { common: 'Japan' }, translations:{ tur:{common:'Japonya'} }, flags: { svg: 'https://flagcdn.com/jp.svg', png: 'https://flagcdn.com/w320/jp.png' }, cca2: 'JP', region: 'Asia' },
  { name: { common: 'Brazil' }, translations:{ tur:{common:'Brezilya'} }, flags: { svg: 'https://flagcdn.com/br.svg', png: 'https://flagcdn.com/w320/br.png' }, cca2: 'BR', region: 'Americas' },
  { name: { common: 'Germany' }, translations:{ tur:{common:'Almanya'} }, flags: { svg: 'https://flagcdn.com/de.svg', png: 'https://flagcdn.com/w320/de.png' }, cca2: 'DE', region: 'Europe' },
  { name: { common: 'Kenya' }, translations:{ tur:{common:'Kenya'} }, flags: { svg: 'https://flagcdn.com/ke.svg', png: 'https://flagcdn.com/w320/ke.png' }, cca2: 'KE', region: 'Africa' },
  { name: { common: 'Australia' }, translations:{ tur:{common:'Avustralya'} }, flags: { svg: 'https://flagcdn.com/au.svg', png: 'https://flagcdn.com/w320/au.png' }, cca2: 'AU', region: 'Oceania' },
]

export default function Quiz({ settings, onFinish }) {
  const [status, setStatus] = useState('loading')   // loading | ready | error | finished
  const [all, setAll] = useState([])
  const [countries, setCountries] = useState([])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [selectedCode, setSelectedCode] = useState(null)
  const [timeLeft, setTimeLeft] = useState(settings.timerSeconds)

  const current = countries[index]
  const optionCount = Math.max(2, Math.min(6, settings.optionCount))

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(API_URL)
        if (!res.ok) throw new Error('Ağ hatası')
        const data = await res.json()
        const normalized = data
          .filter(c => c?.name?.common && (c?.flags?.svg || c?.flags?.png) && c?.cca2)
          .map(c => ({
            name_en: c.name.common,
            name_tr: (c.translations && (c.translations.tur?.common || c.translations.tur?.official)) || c.name.common,
            flag: c.flags.svg || c.flags.png,
            code: c.cca2.toLowerCase(),
            region: c.region || 'Other',
          }))
        setAll(normalized)
        setStatus('ready')
      } catch (e) {
        console.error('Ülkeler alınamadı, yedek veri kullanılacak.', e)
        const normalized = FALLBACK.map(c => ({
          name_en: c.name.common,
          name_tr: (c.translations && (c.translations.tur?.common || c.translations.tur?.official)) || c.name.common,
          flag: c.flags.svg || c.flags.png,
          code: c.cca2.toLowerCase(),
          region: c.region || 'Other',
        }))
        setAll(normalized)
        setStatus('error')
      }
    }
    load()
  }, [])

  // Recompute filtered+limited list when all/settings change
  useEffect(() => {
    if (!all.length) return
    let pool = [...all]
    if (settings.regions.length) {
      pool = pool.filter(c => settings.regions.includes(c.region))
    }
    const shuffled = shuffleArray(pool)
    const totalQ = settings.totalQuestions === 'All' ? shuffled.length : Math.min(parseInt(settings.totalQuestions,10)||shuffled.length, shuffled.length)
    const subset = shuffled.slice(0, totalQ)
    setCountries(subset)
    setIndex(0)
    setScore(0)
    setAnswered(false)
    setSelectedCode(null)
    setTimeLeft(settings.timerSeconds)
  }, [all, settings])

  // Timer logic
  useEffect(() => {
    if (!settings.timerEnabled || answered || !countries.length) return
    const id = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(id)
          setAnswered(true)
          setSelectedCode('__timeout__')
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [settings.timerEnabled, answered, countries.length, index])

  // Auto-advance when answered due to timeout
  useEffect(() => {
    if (answered && selectedCode === '__timeout__') {
      const id = setTimeout(() => { nextQuestion() }, 900)
      return () => clearTimeout(id)
    }
  }, [answered, selectedCode])

  const nameOf = (c) => settings.lang === 'tr' ? c.name_tr : c.name_en

  const options = useMemo(() => {
    if (!current || !countries.length) return []
    const others = countries.filter((_, i) => i !== index)
    const picks = pickN(shuffleArray(others), optionCount - 1)
    return shuffleArray([current, ...picks])
  }, [countries, index, current, optionCount])

  function selectOption(opt) {
    if (answered) return
    setSelectedCode(opt.code)
    setAnswered(true)
    if (opt.code === current.code) {
      const bonus = settings.timerEnabled ? Math.max(0, timeLeft) : 0
      setScore(s => s + 10 + bonus)
      if (settings.sound) beepCorrect()
    } else {
      if (settings.sound) beepWrong()
    }
  }

  function nextQuestion() {
    if (!answered) return
    const next = index + 1
    if (next >= countries.length) {
      setStatus('finished')
      onFinish?.(score)
    } else {
      setIndex(next)
      setAnswered(false)
      setSelectedCode(null)
      setTimeLeft(settings.timerSeconds)
    }
  }

  function resetGame() {
    setScore(0)
    setIndex(0)
    setAnswered(false)
    setSelectedCode(null)
    setStatus('ready')
    setTimeLeft(settings.timerSeconds)
  }

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e) {
      if (status !== 'ready') return
      if (e.key >= '1' && e.key <= '6') {
        const idx = parseInt(e.key,10) - 1
        if (options[idx]) selectOption(options[idx])
      } else if (e.key === 'Enter') {
        nextQuestion()
      } else if (e.key.toLowerCase() === 'r') {
        resetGame()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [options, status, answered])

  if (status === 'loading') {
    return (
      <div className="card">
        <div className="skeleton-flag" />
        <div className="skeleton-line" />
        <div className="skeleton-line short" />
      </div>
    )
  }
  if (!countries.length) {
    return <p>{settings.lang==='tr' ? 'Seçili filtrelerle eşleşen ülke bulunamadı.' : 'No countries match selected filters.'}</p>
  }
  if (status === 'finished') {
    return (
      <section className="card result">
        <h2>{t(settings.lang, 'quizOver')}</h2>
        <p>{t(settings.lang, 'totalScore')} <strong>{score}</strong></p>
        <p>{t(settings.lang, 'totalQuestions')} <strong>{countries.length}</strong></p>
        <div className="actions center">
          <button className="primary" onClick={resetGame}>{t(settings.lang, 'startOver')}</button>
        </div>
      </section>
    )
  }

  return (
    <section className="card">
      <div className="hud">
        <div className="score">{t(settings.lang, 'score')}: <strong>{score}</strong></div>
        <div className="progress">
          <div className="bar" aria-label={t(settings.lang, 'progressAria')}>
            <div className="fill" style={{ width: `${((index + 1) / countries.length) * 100}%` }} />
          </div>
          <span>{index + 1} / {countries.length}</span>
        </div>
        {settings.timerEnabled && (
          <div className="timer" aria-live="polite">⏱ {settings.lang==='tr' ? 'Süre' : 'Timer'}: {timeLeft}s</div>
        )}
      </div>

      <div className="flag-wrap" role="img" aria-label={`Bayrak: ${nameOf(current)}`}>
        {current?.flag?.endsWith('.svg') ? (
          <img src={current.flag} alt={`Bayrak: ${nameOf(current)}`} className="flag" />
        ) : (
          <img src={`https://flagcdn.com/w320/${current.code}.png`} alt={`Bayrak: ${nameOf(current)}`} className="flag" />
        )}
      </div>

      <h2 className="question">{t(settings.lang, 'question')}</h2>
      <div className="options">
        {options.map((opt, i) => {
          const isCorrect = answered && opt.code === current.code
          const isWrong = answered && selectedCode === opt.code && opt.code !== current.code
          return (
            <button
              key={opt.code}
              onClick={() => selectOption(opt)}
              className={`option ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`}
              disabled={answered}
              aria-pressed={selectedCode === opt.code}
            >
              <span className="index">{i+1}.</span> {nameOf(opt)}
            </button>
          )
        })}
      </div>

      <div className="actions">
        <button className="secondary" onClick={resetGame}>{t(settings.lang, 'reset')}</button>
        <button className="primary" onClick={nextQuestion} disabled={!answered}>
          {index + 1 === countries.length ? t(settings.lang, 'finish') : t(settings.lang, 'next')}
        </button>
      </div>

      {status === 'error' && (
        <p className="hint">{t(settings.lang, 'offlineHint')}</p>
      )}
    </section>
  )
}
