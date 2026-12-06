import { useEffect, useMemo, useState } from 'react'
import { LABS } from './modules.js'
import { SIMS } from './sims.js'
import { QUIZ } from './quiz.js'

const API = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

function Plot({ sim, p }) {
  const [a, b] = sim.xr(p)
  const N = 120
  const pts = useMemo(() => Array.from({ length: N + 1 }, (_, i) => {
    const x = a + (b - a) * i / N
    return [x, sim.f(x, p)]
  }), [sim, p, a, b])
  const ys = pts.map(q => q[1])
  const y0 = Math.min(0, ...ys)
  const y1 = Math.max(1e-9, ...ys)
  const W = 560, H = 280, m = 48
  const X = x => m + (x - a) / (b - a || 1) * (W - m - 14)
  const Y = y => H - 34 - (y - y0) / (y1 - y0 || 1) * (H - 54)
  return <svg viewBox={`0 0 ${W} ${H}`} className="plot" role="img" aria-label={`${sim.title} graph`}>
    <line x1={m} y1={H-34} x2={W-14} y2={H-34} className="axis"/>
    <line x1={m} y1={14} x2={m} y2={H-34} className="axis"/>
    <polyline fill="none" className="curve" points={pts.map(q => `${X(q[0])},${Y(q[1])}`).join(' ')}/>
    <text x={m} y={H-13} className="tick">{a.toFixed(1)}</text>
    <text x={W-14} y={H-13} textAnchor="end" className="tick">{b.toFixed(0)}</text>
    <text x={m-8} y={Y(y1)+4} textAnchor="end" className="tick">{y1.toFixed(y1<10?2:0)}</text>
    <text x={m-8} y={Y(y0)} textAnchor="end" className="tick">{y0.toFixed(0)}</text>
    <text x={(W+m)/2} y={H-2} textAnchor="middle" className="axis-label">{sim.x}</text>
    <text transform={`translate(12 ${H/2}) rotate(-90)`} textAnchor="middle" className="axis-label">{sim.y}</text>
  </svg>
}

function Simulation({ id }) {
  const sim = SIMS[id]
  const [params, setParams] = useState(() => Object.fromEntries(sim.params.map(q => [q.k, q.v])))
  return <section className="panel simulation">
    <div className="panel-heading"><div><span className="eyebrow">INTERACTIVE MODEL</span><h3>{sim.title}</h3></div><button className="reset" onClick={() => setParams(Object.fromEntries(sim.params.map(q => [q.k, q.v])))}>Reset</button></div>
    <div className="sim-layout">
      <Plot sim={sim} p={params}/>
      <div className="controls">{sim.params.map(q => <label className="control" key={q.k}>
        <span>{q.l}<b>{params[q.k]}</b></span>
        <input type="range" min={q.min} max={q.max} step={q.step} value={params[q.k]} onChange={e => setParams({ ...params, [q.k]: Number(e.target.value) })}/>
      </label>)}
      <div className="readout">{sim.out(params)}</div></div>
    </div>
    <p className="model-note">Model uses a simplified educational approximation. It is not a validated clinical model.</p>
  </section>
}

function Quiz({ items }) {
  const [picked, setPicked] = useState({})
  if (!items) return null
  const right = items.filter((it, i) => picked[i] === it.a).length
  return <section className="panel quiz">
    <div className="section-heading"><div><span className="eyebrow">SELF-CHECK</span><h2>Test your understanding</h2></div><span className="count">{right}/{items.length} correct</span></div>
    {items.map((it, i) => <div key={i} className="quiz-q"><p>{it.q}</p>
      {it.o.map((o, j) => <button key={j} className={`opt ${picked[i] != null && j === it.a ? 'ok' : picked[i] === j ? 'bad' : ''}`} onClick={() => setPicked({ ...picked, [i]: j })}>{o}</button>)}
    </div>)}
  </section>
}

function App() {
  const all = LABS.flatMap(lab => lab.modules.map(module => ({ ...module, lab: lab.id })))
  const [currentId, setCurrentId] = useState(all[0].id)
  const [completed, setCompleted] = useState(() => { try { return JSON.parse(localStorage.getItem('medphys-progress') || '{}') } catch { return {} } })
  const [apiStatus, setApiStatus] = useState('checking')
  const [query, setQuery] = useState('')
  const current = all.find(m => m.id === currentId)
  const lab = LABS.find(l => l.id === current.lab)
  const visibleModules = all.filter(m => `${m.name} ${m.topics.join(' ')}`.toLowerCase().includes(query.toLowerCase()))
  const doneCount = Object.values(completed).filter(Boolean).length
  const totalTopics = all.reduce((n, m) => n + m.topics.length, 0)

  useEffect(() => { try { localStorage.setItem('medphys-progress', JSON.stringify(completed)) } catch { /* storage unavailable */ } }, [completed])

  useEffect(() => {
    if (!API) { setApiStatus('not configured'); return }
    fetch(`${API}/api/health`).then(r => {
      if (!r.ok) throw new Error('API unavailable')
      return r.json()
    }).then(() => setApiStatus('online')).catch(() => setApiStatus('offline'))
  }, [])

  function toggleTopic(topic) {
    setCompleted(old => ({ ...old, [topic]: !old[topic] }))
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">MP</div><div><strong>MedPhys Lab</strong><small>CLINICAL PHYSICS LEARNING</small></div></div>
      <div className="sidebar-status"><span className={`status-dot ${apiStatus === 'online' ? 'online' : ''}`}/><span>API {apiStatus}</span></div>
      <label className="search"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a topic or module"/></label>
      {LABS.map(section => <div className="nav-section" key={section.id}>
        <div className={`nav-title ${section.id}`}>{section.id === 'imaging' ? '01' : '02'} / {section.name}</div>
        {section.modules.filter(m => visibleModules.some(v => v.id === m.id)).map(module => <button key={module.id} className={`nav-item ${currentId === module.id ? `active ${section.id}` : ''}`} onClick={() => setCurrentId(module.id)}>{module.name}<span>›</span></button>)}
      </div>)}
      <div className="sidebar-footer"><span>LEARNING PROGRESS</span><strong>{doneCount} / {totalTopics} topics</strong><div className="progress-track"><i style={{ width: `${100 * doneCount / totalTopics}%` }}/></div><small>Progress is saved in this browser.</small></div>
    </aside>

    <main className={`main-content ${current.lab}`}>
      <header className="topbar"><div><span>VIRTUAL LABORATORY</span><span className="crumb"> / {lab.name}</span></div><span className="edition">EDUCATIONAL EDITION</span></header>
      <section className="welcome">
        <div><span className="eyebrow">{current.lab === 'imaging' ? 'DIAGNOSTIC IMAGING PHYSICS' : 'RADIATION ONCOLOGY PHYSICS'}</span>
          <h1>{current.name}</h1><p>{lab.description}</p></div>
        <div className="module-count"><strong>{lab.modules.length.toString().padStart(2, '0')}</strong><span>CORE MODULES</span></div>
      </section>
      <section className="panel objectives">
        <div className="section-heading"><div><span className="eyebrow">LEARNING CHECKLIST</span><h2>Knowledge and competencies</h2></div><span className="count">{current.topics.filter(t => completed[t]).length}/{current.topics.length} completed</span></div>
        <div className="topic-grid">{current.topics.map((topic, i) => <label className={`topic ${completed[topic] ? 'checked' : ''}`} key={topic}>
          <input type="checkbox" checked={!!completed[topic]} onChange={() => toggleTopic(topic)}/>
          <span className="topic-index">{String(i + 1).padStart(2, '0')}</span><span>{topic}</span>
        </label>)}</div>
        <div className="competency"><span>COMPETENCY TARGET</span><p>{current.competency}</p></div>
      </section>
      {current.sims.length > 0 ? current.sims.map(id => <Simulation key={current.id + id} id={id}/>) : <section className="panel planned"><span className="eyebrow">LAB DEVELOPMENT</span><h3>Interactive laboratory in development</h3><p>This module currently provides a structured learning checklist. A dedicated simulation and practical QA workflow can be added in a future release.</p></section>}
      <Quiz key={current.id} items={QUIZ[current.id]}/>
      <footer className="disclaimer"><strong>Educational use only.</strong> This platform contains simplified models and learning material. It is not intended for clinical calculations, equipment commissioning, patient-specific QA, treatment planning, diagnosis, or treatment approval. Always use current institutional procedures, validated systems and applicable professional guidance in clinical practice.</footer>
    </main>
  </div>
}

export default App
