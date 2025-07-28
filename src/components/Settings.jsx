import React, { useEffect, useState } from 'react'
import { t } from '../utils/i18n.js'

const REGIONS = ['Africa','Americas','Asia','Europe','Oceania','Antarctic']

export default function Settings({ value, onChange, onClose }) {
  const [local, setLocal] = useState(value)

  useEffect(() => {
    function onEsc(e){ if(e.key==='Escape') onClose() }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [onClose])

  function update(part) {
    setLocal(prev => ({ ...prev, ...part }))
  }
  function apply() {
    onChange(local)
    onClose()
  }
  const L = (k) => t(local.lang, k)
  const regionLabel = (r) => t(local.lang, `region_${r}`)

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={L('settingsBtn')}>
      <div className="modal">
        <h2>⚙️ {L('settingsBtn')}</h2>

        <div className="grid2">
          <div className="field">
            <label>{L('language')}</label>
            <select value={local.lang} onChange={e => update({ lang: e.target.value })}>
              <option value="tr">{L('tr')}</option>
              <option value="en">{L('en')}</option>
            </select>
          </div>
          <div className="field">
            <label>{L('optionCount')}</label>
            <input type="range" min="2" max="6" value={local.optionCount} onChange={e => update({ optionCount: parseInt(e.target.value,10) })} />
            <div className="hint">{local.optionCount}</div>
          </div>
        </div>

        <div className="field">
          <label>{L('questionCount')}</label>
          <select value={local.totalQuestions} onChange={e => update({ totalQuestions: e.target.value })}>
            <option value="All">{L('all')}</option>
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
        </div>

        <div className="field">
          <label>{L('regions')}</label>
          <div className="tags">
            {REGIONS.map(r => {
              const active = local.regions.includes(r)
              return (
                <button
                  key={r}
                  className={active ? 'tag active' : 'tag'}
                  onClick={() => {
                    const has = local.regions.includes(r)
                    const regions = has ? local.regions.filter(x => x!==r) : [...local.regions, r]
                    update({ regions })
                  }}
                >
                  {regionLabel(r)}
                </button>
              )
            })}
          </div>
          <p className="hint">
            {local.lang==='tr'
              ? 'Seçili bölgeler dışındaki ülkeler hariç tutulur. Seçim boşsa tüm bölgeler kabul edilir.'
              : 'Countries outside selected regions are excluded. If none selected, all regions are included.'}
          </p>
        </div>

        <div className="grid2">
          <div className="field">
            <label>{L('timer30')}</label>
            <input type="checkbox" checked={local.timerEnabled} onChange={e => update({ timerEnabled: e.target.checked })} />
          </div>
          <div className="field">
            <label>{L('timerLabel')}</label>
            <input type="number" min="5" max="60" value={local.timerSeconds} onChange={e => update({ timerSeconds: Math.max(5, Math.min(60, parseInt(e.target.value||'0',10))) })} />
          </div>
        </div>

        <div className="grid2">
          <div className="field">
            <label>{L('sounds')}</label>
            <input type="checkbox" checked={local.sound} onChange={e => update({ sound: e.target.checked })} />
          </div>
          <div className="field">
            <label>{L('keyboard')}</label>
            <div className="hint">{L('keyboardHint')}</div>
          </div>
        </div>

        <div className="actions">
          <button className="secondary" onClick={onClose}>{L('cancel')}</button>
          <button className="primary" onClick={apply}>{L('save')}</button>
        </div>
      </div>
    </div>
  )
}
