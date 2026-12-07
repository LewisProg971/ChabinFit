import { useEffect, useRef, useState } from 'react'
import { Activity, ArrowLeft, ArrowRight, Bike, Check, ChevronDown, ChevronUp, Clock3, Copy, Download, Dumbbell, Flame, Home, ListChecks, Menu, Pause, Pencil, Play, Plus, RotateCcw, Save, Settings2, SkipForward, Trash2, Upload, X } from 'lucide-react'
import ExerciseArt from './ExerciseArt'
import { defaultBlock } from './seed'
import { loadData, saveData, validateBackup } from './storage'
import type { ActiveWorkout, AppData, Exercise, ExerciseKind, Program, SessionTemplate, SetResult, WorkoutBlock, WorkoutLog } from './types'
import { formatDate, formatDuration, makeId } from './types'

type View = 'home' | 'programs' | 'history' | 'settings' | 'editor' | 'workout'

const kindLabel: Record<ExerciseKind, string> = { strength: 'Renforcement', cardio: 'Cardio', mobility: 'Mobilité' }
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(value) ? value : min))

function NavIcon({ view }: { view: View }) {
  return view === 'home' ? <Home size={20} /> : view === 'programs' ? <ListChecks size={20} /> : view === 'history' ? <Activity size={20} /> : <Settings2 size={20} />
}

function App() {
  const [data, setData] = useState<AppData | null>(null)
  const [view, setView] = useState<View>('home')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const saveChain = useRef<Promise<void>>(Promise.resolve())

  useEffect(() => { loadData().then(setData).catch(() => setNotice('Impossible de charger les données locales.')) }, [])
  useEffect(() => {
    if (!data) return
    saveChain.current = saveChain.current.then(() => saveData(data)).catch(() => setNotice('Sauvegarde locale impossible. Exporte tes données avant de quitter.'))
  }, [data])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 5000)
    return () => window.clearTimeout(timer)
  }, [notice])

  if (!data) return <div className="loading"><div className="brand-mark">M<span>●</span></div><p>Préparation de ton espace…</p></div>

  const activeProgram = data.programs.find(p => p.id === data.activeProgramId) ?? data.programs[0]
  const update = (fn: (previous: AppData) => AppData) => setData(previous => previous ? fn(previous) : previous)
  const selectView = (next: View) => { setView(next); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const editProgram = (id: string) => { setEditingId(id); selectView('editor') }
  const saveProgram = (program: Program) => {
    update(previous => ({ ...previous, programs: previous.programs.some(p => p.id === program.id) ? previous.programs.map(p => p.id === program.id ? program : p) : [...previous.programs, program], activeProgramId: previous.activeProgramId || program.id }))
    setNotice('Programme enregistré.'); selectView('programs')
  }
  const startWorkout = (programId: string, sessionId: string) => {
    if (data.activeWorkout && !window.confirm('Une séance est déjà en cours. La remplacer ?')) return
    update(previous => ({ ...previous, activeWorkout: { programId, sessionId, startedAt: new Date().toISOString(), blockIndex: 0, setIndex: 0, results: [] } }))
    selectView('workout')
  }
  const finishWorkout = (workout: ActiveWorkout) => {
    const program = data.programs.find(p => p.id === workout.programId)
    const session = program?.sessions.find(s => s.id === workout.sessionId)
    const log: WorkoutLog = { id: makeId(), programName: program?.name ?? 'Programme', sessionName: session?.name ?? 'Séance', startedAt: workout.startedAt, endedAt: new Date().toISOString(), results: workout.results }
    update(previous => ({ ...previous, logs: [log, ...previous.logs], activeWorkout: null }))
    setNotice('Séance enregistrée. Bravo !'); selectView('history')
  }
  const abandonWorkout = () => {
    if (!window.confirm('Abandonner cette séance sans l’enregistrer ?')) return
    update(previous => ({ ...previous, activeWorkout: null })); selectView('home')
  }

  const navItems: { view: View; label: string }[] = [
    { view: 'home', label: 'Accueil' }, { view: 'programs', label: 'Programmes' }, { view: 'history', label: 'Historique' }, { view: 'settings', label: 'Réglages' }
  ]

  return <div className="app-shell">
    <aside className="sidebar">
      <button className="brand" onClick={() => selectView('home')} aria-label="Accueil ChabinFit"><span className="brand-mark">M<span>●</span></span><span>CHABIN<span className="brand-light">FIT</span></span></button>
      <div className="sidebar-caption">TON ESPACE D'ENTRAÎNEMENT</div>
      <nav className="desktop-nav" aria-label="Navigation principale">{navItems.map(item => <button key={item.view} className={view === item.view || (view === 'editor' && item.view === 'programs') ? 'nav-item active' : 'nav-item'} onClick={() => selectView(item.view)}><NavIcon view={item.view} />{item.label}</button>)}</nav>
      <div className="sidebar-bottom"><span className="status-dot" /> Prêt à bouger, où tu veux.</div>
    </aside>

    <main className="main-content">
      <header className="topbar"><div className="topbar-left"><span className="mobile-brand">CHABIN<span>FIT</span></span><span className="breadcrumb">{view === 'editor' ? 'Programmes / Modifier' : view === 'workout' ? 'Séance en cours' : navItems.find(item => item.view === view)?.label}</span></div><div className="topbar-right"><span className="today-label">{new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</span><div className="avatar">CF</div></div></header>
      {notice && <div role="status" className="toast">{notice}<button onClick={() => setNotice('')} aria-label="Fermer"><X size={15} /></button></div>}
      {data.activeWorkout && view !== 'workout' && <button className="resume-banner" onClick={() => selectView('workout')}><Play size={16} fill="currentColor" /> Une séance est en cours <span>Reprendre <ArrowRight size={16} /></span></button>}
      <div className="page-content">
        {view === 'home' && <HomePage data={data} program={activeProgram} onStart={startWorkout} onEdit={editProgram} onNavigate={selectView} />}
        {view === 'programs' && <ProgramsPage data={data} onEdit={editProgram} onStart={startWorkout} onActivate={id => update(previous => ({ ...previous, activeProgramId: id }))} onDuplicate={id => { const program = data.programs.find(p => p.id === id); if (!program) return; const copy = cloneProgram(program); copy.name += ' · copie'; saveProgram(copy) }} onCreate={() => { setEditingId(null); selectView('editor') }} onDelete={id => { if (!window.confirm('Supprimer ce programme ? L’historique restera disponible.')) return; update(previous => { const programs = previous.programs.filter(p => p.id !== id); return { ...previous, programs, activeProgramId: previous.activeProgramId === id ? programs[0]?.id ?? '' : previous.activeProgramId } }) }} />}
        {view === 'editor' && <ProgramEditor key={editingId ?? 'new'} initial={data.programs.find(p => p.id === editingId)} exercises={data.exercises} onSave={saveProgram} onCancel={() => selectView('programs')} />}
        {view === 'workout' && data.activeWorkout && <WorkoutPage data={data} onUpdate={workout => update(previous => ({ ...previous, activeWorkout: workout }))} onFinish={finishWorkout} onAbandon={abandonWorkout} />}
        {view === 'history' && <HistoryPage logs={data.logs} exercises={data.exercises} />}
        {view === 'settings' && <SettingsPage data={data} onAddExercise={exercise => update(previous => ({ ...previous, exercises: [...previous.exercises, exercise] }))} onDeleteExercise={id => update(previous => ({ ...previous, exercises: previous.exercises.filter(item => item.id !== id) }))} onImport={imported => { setData(imported); setNotice('Sauvegarde importée.'); selectView('home') }} onNotice={setNotice} />}
      </div>
    </main>
    <nav className="bottom-nav" aria-label="Navigation mobile">{navItems.map(item => <button key={item.view} className={view === item.view || (view === 'editor' && item.view === 'programs') ? 'active' : ''} onClick={() => selectView(item.view)}><NavIcon view={item.view} /><span>{item.label}</span></button>)}</nav>
  </div>
}

function HomePage({ data, program, onStart, onEdit, onNavigate }: { data: AppData; program?: Program; onStart: (programId: string, sessionId: string) => void; onEdit: (id: string) => void; onNavigate: (view: View) => void }) {
  const weekStart = new Date(); weekStart.setHours(0, 0, 0, 0); weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7))
  const thisWeek = data.logs.filter(log => new Date(log.endedAt) >= weekStart).length
  const totalMinutes = Math.round(data.logs.reduce((total, log) => total + (new Date(log.endedAt).getTime() - new Date(log.startedAt).getTime()) / 60000, 0))
  const lastSessionId = data.logs.find(log => program?.sessions.some(s => s.name === log.sessionName))?.sessionName
  const nextIndex = program?.sessions.findIndex(s => s.name === lastSessionId) ?? -1
  const nextSession = program?.sessions[(nextIndex + 1) % (program.sessions.length || 1)]
  return <>
    <div className="eyebrow"><span className="eyebrow-line" /> TON TABLEAU DE BORD</div>
    <section className="hero"><div className="hero-copy"><span className="hero-tag"><Flame size={15} /> TON RYTHME, TES RÈGLES</span><h1>Construis ta force.<br /><em>Garde le souffle.</em></h1><p>Un programme qui s'adapte à toi, tes haltères et ton vélo. Chaque séance compte.</p><div className="hero-actions">{nextSession && <button className="btn btn-lime" onClick={() => onStart(program!.id, nextSession.id)}>Commencer la séance <ArrowRight size={19} /></button>}<button className="btn btn-ghost" onClick={() => program ? onEdit(program.id) : onNavigate('programs')}>Adapter mon programme <Pencil size={16} /></button></div></div><div className="hero-art" aria-hidden="true"><div className="art-circle outer" /><div className="art-circle inner" /><div className="art-letter">M</div><div className="art-caption">MOVE<br />BETTER.</div></div></section>
    <div className="stat-grid"><Stat icon={<ListChecks size={21} />} label="Cette semaine" value={String(thisWeek)} detail={`sur ${program?.daysPerWeek ?? 0} séances prévues`} /><Stat icon={<Clock3 size={21} />} label="Temps investi" value={`${totalMinutes} min`} detail="depuis le début" /><Stat icon={<Activity size={21} />} label="Séances terminées" value={String(data.logs.length)} detail="à ton rythme" /></div>
    <div className="section-heading"><div><div className="eyebrow small">TON PROGRAMME ACTIF</div><h2>{program?.name ?? 'Crée ton premier programme'}</h2></div><button className="text-action" onClick={() => onNavigate('programs')}>Voir les programmes <ArrowRight size={17} /></button></div>
    {program ? <><div className="program-summary"><span><Clock3 size={16} /> {program.targetMinutes} min / séance</span><span><Activity size={16} /> {program.daysPerWeek} jours / semaine</span><span><Dumbbell size={16} /> {program.sessions.length} séances modulables</span></div><div className="session-grid">{program.sessions.map((session, index) => <SessionCard key={session.id} session={session} index={index} exercises={data.exercises} onStart={() => onStart(program.id, session.id)} />)}</div></> : <div className="empty-card"><p>Aucun programme pour le moment.</p><button className="btn btn-lime" onClick={() => onNavigate('programs')}>Créer un programme <Plus size={17} /></button></div>}
  </>
}

function Stat({ icon, label, value, detail }: { icon: React.ReactNode; label: string; value: string; detail: string }) { return <div className="stat-card"><span className="stat-icon">{icon}</span><div><span className="stat-label">{label}</span><strong>{value}</strong><span className="stat-detail">{detail}</span></div></div> }

function SessionCard({ session, index, exercises, onStart }: { session: SessionTemplate; index: number; exercises: Exercise[]; onStart: () => void }) {
  const strength = session.blocks.filter(b => exercises.find(e => e.id === b.exerciseId)?.kind === 'strength').length
  const cardio = session.blocks.some(b => exercises.find(e => e.id === b.exerciseId)?.kind === 'cardio')
  return <article className="session-card"><div className="session-card-top"><span className="session-number">{String(index + 1).padStart(2, '0')}</span><span className="session-chip">{session.focus || 'Séance libre'}</span></div><div className="session-art"><ExerciseArt exerciseId={session.blocks[0]?.exerciseId ?? ""} name={exercises.find(item => item.id === session.blocks[0]?.exerciseId)?.name ?? session.name} kind={exercises.find(item => item.id === session.blocks[0]?.exerciseId)?.kind ?? "strength"} imageDataUrl={exercises.find(item => item.id === session.blocks[0]?.exerciseId)?.imageDataUrl} /></div><h3>{session.name}</h3><div className="session-meta"><span><Dumbbell size={15} /> {strength} exercices</span>{cardio && <span><Bike size={15} /> Cardio</span>}</div><div className="session-exercises">{session.blocks.slice(0, 4).map(block => exercises.find(e => e.id === block.exerciseId)?.name ?? 'Exercice').join(' · ')}{session.blocks.length > 4 ? '…' : ''}</div><button className="card-start" onClick={onStart}>Lancer la séance <ArrowRight size={18} /></button></article>
}

function ProgramsPage({ data, onEdit, onStart, onActivate, onDuplicate, onCreate, onDelete }: { data: AppData; onEdit: (id: string) => void; onStart: (pid: string, sid: string) => void; onActivate: (id: string) => void; onDuplicate: (id: string) => void; onCreate: () => void; onDelete: (id: string) => void }) {
  const [expanded, setExpanded] = useState<string | null>(data.activeProgramId)
  return <><PageHeading eyebrow="PERSONNALISATION" title="Tes programmes" subtitle="Construis tes séances exactement comme tu veux. Tout peut évoluer avec toi." action={<button className="btn btn-lime" onClick={onCreate}><Plus size={18} /> Nouveau programme</button>} />
    {data.programs.length === 0 && <div className="empty-card">Aucun programme. Crée le premier pour commencer.</div>}
    <div className="program-list">{data.programs.map(program => <article className="program-card" key={program.id}><div className="program-card-main"><div className="program-icon"><Dumbbell size={25} /></div><div className="program-info"><div className="program-title-row"><h3>{program.name}</h3>{data.activeProgramId === program.id && <span className="active-badge">ACTIF</span>}</div><p>{program.description || 'Programme personnalisé'}</p><div className="program-facts"><span><Clock3 size={15} /> {program.targetMinutes} min</span><span><Activity size={15} /> {program.daysPerWeek}× / semaine</span><span><ListChecks size={15} /> {program.sessions.length} séances</span></div></div></div><div className="program-controls"><button className="icon-btn" title="Modifier" aria-label={`Modifier ${program.name}`} onClick={() => onEdit(program.id)}><Pencil size={17} /></button><button className="icon-btn" title="Dupliquer" aria-label={`Dupliquer ${program.name}`} onClick={() => onDuplicate(program.id)}><Copy size={17} /></button><button className="icon-btn danger" title="Supprimer" aria-label={`Supprimer ${program.name}`} onClick={() => onDelete(program.id)}><Trash2 size={17} /></button></div><div className="program-card-footer"><button className="subtle-link" onClick={() => setExpanded(expanded === program.id ? null : program.id)}>{expanded === program.id ? 'Masquer les séances' : 'Voir les séances'} {expanded === program.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button>{data.activeProgramId !== program.id && <button className="subtle-link accent" onClick={() => onActivate(program.id)}>Définir comme actif <Check size={16} /></button>}</div>{expanded === program.id && <div className="program-sessions">{program.sessions.map((session, index) => <div key={session.id} className="program-session-row"><span className="small-index">{String(index + 1).padStart(2, '0')}</span><div><strong>{session.name}</strong><small>{session.blocks.length} exercices · {session.focus || 'Séance libre'}</small></div><button className="small-play" onClick={() => onStart(program.id, session.id)} aria-label={`Lancer ${session.name}`}><Play size={15} fill="currentColor" /></button></div>)}</div>}</article>)}</div>
  </>
}

function PageHeading({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle: string; action?: React.ReactNode }) { return <div className="page-heading"><div><div className="eyebrow small">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div> }

function cloneProgram(program: Program): Program { return { ...structuredClone(program), id: makeId(), sessions: program.sessions.map(session => ({ ...structuredClone(session), id: makeId(), blocks: session.blocks.map(block => ({ ...block, id: makeId() })) })) } }

function ProgramEditor({ initial, exercises, onSave, onCancel }: { initial?: Program; exercises: Exercise[]; onSave: (program: Program) => void; onCancel: () => void }) {
  const [draft, setDraft] = useState<Program>(initial ? structuredClone(initial) : { id: makeId(), name: '', description: '', targetMinutes: 60, daysPerWeek: 3, sessions: [] })
  const [openSession, setOpenSession] = useState<string | null>(draft.sessions[0]?.id ?? null)
  const patch = (change: Partial<Program>) => setDraft(previous => ({ ...previous, ...change }))
  const patchSession = (id: string, fn: (session: SessionTemplate) => SessionTemplate) => patch({ sessions: draft.sessions.map(session => session.id === id ? fn(session) : session) })
  const moveSession = (index: number, direction: -1 | 1) => { const sessions = [...draft.sessions]; const target = index + direction; if (target < 0 || target >= sessions.length) return; [sessions[index], sessions[target]] = [sessions[target], sessions[index]]; patch({ sessions }) }
  const addSession = () => { const session: SessionTemplate = { id: makeId(), name: `Séance ${draft.sessions.length + 1}`, focus: '', blocks: [] }; patch({ sessions: [...draft.sessions, session] }); setOpenSession(session.id) }
  const save = () => { if (!draft.name.trim()) return window.alert('Donne un nom au programme.'); if (!draft.sessions.length || draft.sessions.some(s => !s.blocks.length)) return window.alert('Ajoute au moins un exercice dans chaque séance.'); onSave({ ...draft, name: draft.name.trim(), targetMinutes: clamp(draft.targetMinutes, 5, 240), daysPerWeek: clamp(draft.daysPerWeek, 1, 7) }) }
  return <><button className="back-link" onClick={onCancel}><ArrowLeft size={18} /> Retour aux programmes</button><PageHeading eyebrow="ÉDITEUR" title={initial ? 'Modifier le programme' : 'Nouveau programme'} subtitle="Change les exercices, leur ordre, les séries et les objectifs à tout moment." />
    <div className="editor-layout"><div className="editor-main"><section className="form-card"><div className="form-card-head"><span className="form-step">01</span><div><h2>Informations générales</h2><p>La structure de ton programme.</p></div></div><div className="form-grid"><label className="field wide">Nom du programme<input value={draft.name} onChange={event => patch({ name: event.target.value })} placeholder="Ex. Mon programme maison" maxLength={70} /></label><label className="field wide">Description<textarea value={draft.description} onChange={event => patch({ description: event.target.value })} placeholder="Ton objectif ou tes notes…" rows={2} /></label><label className="field">Durée cible / séance (min)<input type="number" min="5" max="240" value={draft.targetMinutes} onChange={event => patch({ targetMinutes: Number(event.target.value) })} /></label><label className="field">Séances / semaine<input type="number" min="1" max="7" value={draft.daysPerWeek} onChange={event => patch({ daysPerWeek: Number(event.target.value) })} /></label></div></section>
      <section className="form-card"><div className="form-card-head with-action"><div className="head-pair"><span className="form-step">02</span><div><h2>Séances</h2><p>Ajoute et réorganise librement.</p></div></div><button className="btn btn-outline small-btn" onClick={addSession}><Plus size={16} /> Ajouter</button></div><div className="editor-sessions">{draft.sessions.length === 0 && <div className="editor-empty">Ajoute une séance pour commencer.</div>}{draft.sessions.map((session, index) => <div className="editor-session" key={session.id}><div className="editor-session-title"><button className="session-toggle" onClick={() => setOpenSession(openSession === session.id ? null : session.id)}><span className="small-index">{String(index + 1).padStart(2, '0')}</span><strong>{session.name || 'Sans nom'}</strong><span className="muted">{session.blocks.length} exercices</span>{openSession === session.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</button><div className="row-actions"><button className="icon-btn" disabled={index === 0} aria-label="Monter la séance" onClick={() => moveSession(index, -1)}><ChevronUp size={16} /></button><button className="icon-btn" disabled={index === draft.sessions.length - 1} aria-label="Descendre la séance" onClick={() => moveSession(index, 1)}><ChevronDown size={16} /></button><button className="icon-btn danger" aria-label="Supprimer la séance" onClick={() => { if (window.confirm(`Supprimer ${session.name} ?`)) patch({ sessions: draft.sessions.filter(s => s.id !== session.id) }) }}><Trash2 size={16} /></button></div></div>{openSession === session.id && <div className="editor-session-body"><div className="form-grid"><label className="field">Nom<input value={session.name} onChange={event => patchSession(session.id, s => ({ ...s, name: event.target.value }))} /></label><label className="field">Focus<input value={session.focus} onChange={event => patchSession(session.id, s => ({ ...s, focus: event.target.value }))} placeholder="Ex. Corps entier" /></label></div><div className="blocks-header"><strong>Exercices</strong><span>Ordre de la séance</span></div>{session.blocks.map((block, blockIndex) => <BlockEditor key={block.id} block={block} index={blockIndex} exercises={exercises} onChange={newBlock => patchSession(session.id, s => ({ ...s, blocks: s.blocks.map(b => b.id === block.id ? newBlock : b) }))} onDelete={() => patchSession(session.id, s => ({ ...s, blocks: s.blocks.filter(b => b.id !== block.id) }))} onMove={direction => patchSession(session.id, s => { const blocks = [...s.blocks]; const target = blockIndex + direction; if (target >= 0 && target < blocks.length) [blocks[blockIndex], blocks[target]] = [blocks[target], blocks[blockIndex]]; return { ...s, blocks } })} />)}<button className="add-block" onClick={() => { const exercise = exercises[0]; if (exercise) patchSession(session.id, s => ({ ...s, blocks: [...s.blocks, defaultBlock(exercise.id, exercise.kind)] })) }}><Plus size={17} /> Ajouter un exercice</button></div>}</div>)}</div></section>
    </div><aside className="editor-aside"><div className="aside-card"><div className="aside-icon"><Menu size={23} /></div><h3>Tout reste modifiable</h3><p>Tu peux changer les séances, les exercices et la durée cible lorsque ton niveau ou ton emploi du temps évolue.</p><div className="aside-divider" /><span>{draft.sessions.length} séances</span><span>{draft.sessions.reduce((n, s) => n + s.blocks.length, 0)} exercices au total</span></div></aside></div><div className="editor-footer"><button className="btn btn-ghost" onClick={onCancel}>Annuler</button><button className="btn btn-lime" onClick={save}><Save size={17} /> Enregistrer le programme</button></div>
  </>
}

function BlockEditor({ block, index, exercises, onChange, onDelete, onMove }: { block: WorkoutBlock; index: number; exercises: Exercise[]; onChange: (block: WorkoutBlock) => void; onDelete: () => void; onMove: (direction: -1 | 1) => void }) {
  const exercise = exercises.find(item => item.id === block.exerciseId)
  const kind = exercise?.kind ?? 'strength'
  const patch = (change: Partial<WorkoutBlock>) => onChange({ ...block, ...change })
  return <div className="block-editor"><div className="block-top"><span className="block-index">{String(index + 1).padStart(2, '0')}</span><select aria-label="Exercice" value={block.exerciseId} onChange={event => { const found = exercises.find(item => item.id === event.target.value); if (found) onChange({ ...defaultBlock(found.id, found.kind), id: block.id }) }}>{exercises.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select><span className={`kind-pill ${kind}`}>{kindLabel[kind]}</span><div className="row-actions"><button className="icon-btn" aria-label="Monter l’exercice" onClick={() => onMove(-1)}><ChevronUp size={15} /></button><button className="icon-btn" aria-label="Descendre l’exercice" onClick={() => onMove(1)}><ChevronDown size={15} /></button><button className="icon-btn danger" aria-label="Supprimer l’exercice" onClick={onDelete}><X size={15} /></button></div></div><div className="block-art"><ExerciseArt exerciseId={block.exerciseId} name={exercise?.name ?? "Exercice"} kind={kind} imageDataUrl={exercise?.imageDataUrl} /></div><div className="block-fields"><label>Séries<input type="number" min="1" max="20" value={block.sets} onChange={event => patch({ sets: clamp(Number(event.target.value), 1, 20) })} /></label>{kind === 'strength' && <label>Répétitions<input type="number" min="1" max="100" value={block.reps} onChange={event => patch({ reps: clamp(Number(event.target.value), 1, 100) })} /></label>}{kind !== 'strength' && <label>Durée (sec)<input type="number" min="10" max="7200" value={block.seconds} onChange={event => patch({ seconds: clamp(Number(event.target.value), 10, 7200) })} /></label>}{kind === 'strength' && <label>Haltère (kg)<input type="number" min="0" max="200" step="0.5" value={block.weightKg} onChange={event => patch({ weightKg: clamp(Number(event.target.value), 0, 200) })} /></label>}<label>Repos (sec)<input type="number" min="0" max="900" value={block.restSeconds} onChange={event => patch({ restSeconds: clamp(Number(event.target.value), 0, 900) })} /></label></div><input className="block-note" value={block.note} onChange={event => patch({ note: event.target.value })} placeholder="Note facultative (ex. alterner les côtés)" /></div>
}

function WorkoutPage({ data, onUpdate, onFinish, onAbandon }: { data: AppData; onUpdate: (workout: ActiveWorkout) => void; onFinish: (workout: ActiveWorkout) => void; onAbandon: () => void }) {
  const workout = data.activeWorkout!
  const program = data.programs.find(p => p.id === workout.programId)
  const session = program?.sessions.find(s => s.id === workout.sessionId)
  const block = session?.blocks[workout.blockIndex]
  const exercise = data.exercises.find(e => e.id === block?.exerciseId)
  const [reps, setReps] = useState(block?.reps ?? 0)
  const [seconds, setSeconds] = useState(block?.seconds ?? 0)
  const [weightKg, setWeightKg] = useState(block?.weightKg ?? 0)
  const [timerEnd, setTimerEnd] = useState<number | null>(null)
  const [timerMode, setTimerMode] = useState<'exercise' | 'rest' | null>(null)
  const [remaining, setRemaining] = useState(0)
  useEffect(() => { setReps(block?.reps ?? 0); setSeconds(block?.seconds ?? 0); setWeightKg(block?.weightKg ?? 0) }, [block?.id, workout.setIndex])
  useEffect(() => { if (!timerEnd) return; const tick = () => { const left = Math.max(0, Math.ceil((timerEnd - Date.now()) / 1000)); setRemaining(left); if (left === 0) { setTimerEnd(null); setTimerMode(null) } }; tick(); const timer = window.setInterval(tick, 500); return () => window.clearInterval(timer) }, [timerEnd])
  if (!program || !session || !block || !exercise) return <div className="empty-card"><p>Cette séance n’est plus disponible.</p><button className="btn btn-outline" onClick={onAbandon}>Fermer</button></div>
  const allSets = session.blocks.reduce((sum, item) => sum + item.sets, 0)
  const completedSets = workout.results.length
  const progress = Math.round(completedSets / Math.max(1, allSets) * 100)
  const startTimer = (duration: number, mode: 'exercise' | 'rest') => { setTimerMode(mode); setRemaining(duration); setTimerEnd(Date.now() + duration * 1000) }
  const stopTimer = () => { setTimerEnd(null); setTimerMode(null); setRemaining(0) }
  const recordSet = () => {
    const result: SetResult = { id: makeId(), blockId: block.id, exerciseId: exercise.id, setNumber: workout.setIndex + 1, reps: exercise.kind === 'strength' ? clamp(reps, 0, 1000) : 0, seconds: exercise.kind !== 'strength' ? clamp(seconds, 0, 7200) : 0, weightKg: exercise.kind === 'strength' ? clamp(weightKg, 0, 200) : 0, completedAt: new Date().toISOString() }
    const next = { ...workout, results: [...workout.results, result] }
    stopTimer()
    if (workout.setIndex + 1 < block.sets) { next.setIndex++; onUpdate(next); if (block.restSeconds > 0) startTimer(block.restSeconds, 'rest') }
    else if (workout.blockIndex + 1 < session.blocks.length) { next.blockIndex++; next.setIndex = 0; onUpdate(next) }
    else onFinish(next)
  }
  const skipBlock = () => { stopTimer(); if (workout.blockIndex + 1 < session.blocks.length) onUpdate({ ...workout, blockIndex: workout.blockIndex + 1, setIndex: 0 }); else onFinish(workout) }
  return <><div className="workout-top"><button className="back-link" onClick={onAbandon}><X size={18} /> Quitter la séance</button><span className="workout-live"><span className="status-dot" /> SÉANCE EN COURS</span></div><div className="workout-heading"><div><div className="eyebrow small">{program.name.toUpperCase()}</div><h1>{session.name}</h1><p>{session.focus || 'Séance personnalisée'}</p></div><div className="workout-count"><strong>{completedSets}/{allSets}</strong><span>séries réalisées</span></div></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div><div className="workout-layout"><div className="current-exercise"><div className="exercise-top"><span className="exercise-step">EXERCICE {workout.blockIndex + 1} / {session.blocks.length}</span><span className={`kind-pill ${exercise.kind}`}>{kindLabel[exercise.kind]}</span></div><ExerciseArt exerciseId={exercise.id} name={exercise.name} kind={exercise.kind} imageDataUrl={exercise.imageDataUrl} className="exercise-hero-art" /><h2>{exercise.name}</h2><p className="exercise-description">{exercise.description}</p>{block.note && <p className="exercise-note">Note : {block.note}</p>}<div className="set-indicator">Série {workout.setIndex + 1} sur {block.sets}</div><div className="workout-inputs">{exercise.kind === 'strength' ? <><label>Répétitions<input type="number" min="0" value={reps} onChange={event => setReps(Number(event.target.value))} /></label><label>Poids / haltère (kg)<input type="number" min="0" step="0.5" value={weightKg} onChange={event => setWeightKg(Number(event.target.value))} /></label></> : <label>Durée réalisée (sec)<input type="number" min="0" value={seconds} onChange={event => setSeconds(Number(event.target.value))} /></label>}</div>{exercise.kind !== 'strength' && <div className="timer-box"><span>{timerMode === 'exercise' ? 'Temps restant' : 'Minuteur'}</span><strong>{formatDuration(timerMode === 'exercise' ? remaining : seconds)}</strong>{timerMode === 'exercise' ? <button className="btn btn-outline small-btn" onClick={stopTimer}><Pause size={15} /> Arrêter</button> : <button className="btn btn-outline small-btn" onClick={() => startTimer(clamp(seconds, 1, 7200), 'exercise')}><Play size={15} /> Démarrer</button>}</div>}{timerMode === 'rest' && <div className="rest-bar"><Clock3 size={17} /> Repos : {formatDuration(remaining)} <button onClick={stopTimer}>Passer</button></div>}<div className="workout-actions"><button className="btn btn-lime" onClick={recordSet}><Check size={19} /> Valider la série</button><button className="btn btn-ghost" onClick={skipBlock}><SkipForward size={17} /> Passer l’exercice</button></div></div><aside className="workout-queue"><h3>Dans cette séance</h3>{session.blocks.map((item, index) => { const itemExercise = data.exercises.find(e => e.id === item.exerciseId); return <div className={`queue-item ${index === workout.blockIndex ? 'current' : ''} ${index < workout.blockIndex ? 'done' : ''}`} key={item.id}><span>{index < workout.blockIndex ? <Check size={15} /> : String(index + 1).padStart(2, '0')}</span><div><strong>{itemExercise?.name ?? 'Exercice'}</strong><small>{item.sets} série{item.sets > 1 ? 's' : ''} · {itemExercise?.kind === 'strength' ? `${item.reps} reps` : formatDuration(item.seconds)}</small></div></div> })}<div className="queue-footer"><Clock3 size={17} /> Objectif : {program.targetMinutes} min</div></aside></div></>
}

function HistoryPage({ logs, exercises }: { logs: WorkoutLog[]; exercises: Exercise[] }) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const totalMinutes = Math.round(logs.reduce((sum, log) => sum + (new Date(log.endedAt).getTime() - new Date(log.startedAt).getTime()) / 60000, 0))
  return <><PageHeading eyebrow="PROGRESSION" title="Ton historique" subtitle="Chaque séance enregistrée te montre le chemin parcouru." /><div className="stat-grid history-stats"><Stat icon={<Check size={21} />} label="Séances" value={String(logs.length)} detail="réalisées" /><Stat icon={<Clock3 size={21} />} label="Temps total" value={`${totalMinutes} min`} detail="d'entraînement" /><Stat icon={<Dumbbell size={21} />} label="Séries" value={String(logs.reduce((n, log) => n + log.results.length, 0))} detail="enregistrées" /></div>{logs.length === 0 ? <div className="empty-card"><Activity size={30} /><h3>Ta progression commence ici</h3><p>Termine une séance pour voir ton historique.</p></div> : <div className="history-list">{logs.map(log => <article className="history-card" key={log.id}><button className="history-main" onClick={() => setExpanded(expanded === log.id ? null : log.id)}><span className="history-icon"><Check size={22} /></span><span className="history-info"><strong>{log.sessionName}</strong><small>{log.programName} · {formatDate(log.endedAt)}</small></span><span className="history-duration">{Math.max(1, Math.round((new Date(log.endedAt).getTime() - new Date(log.startedAt).getTime()) / 60000))} min</span>{expanded === log.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</button>{expanded === log.id && <div className="history-details">{log.results.length ? log.results.map(result => <div key={result.id}><span>{exercises.find(item => item.id === result.exerciseId)?.name ?? 'Exercice'} · série {result.setNumber}</span><span>{result.reps > 0 ? `${result.reps} répétitions${result.weightKg ? ` · ${result.weightKg} kg` : ''}` : formatDuration(result.seconds)}</span></div>) : <p>Aucune série enregistrée.</p>}</div>}</article>)}</div>}</>
}

function SettingsPage({ data, onAddExercise, onDeleteExercise, onImport, onNotice }: { data: AppData; onAddExercise: (exercise: Exercise) => void; onDeleteExercise: (id: string) => void; onImport: (data: AppData) => void; onNotice: (message: string) => void }) {
  const [name, setName] = useState('')
  const [kind, setKind] = useState<ExerciseKind>('strength')
  const [equipment, setEquipment] = useState<Exercise['equipment']>('Autre')
  const [description, setDescription] = useState('')
  const [imageDataUrl, setImageDataUrl] = useState<string | undefined>()
  const importRef = useRef<HTMLInputElement>(null)
  const exportData = () => { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `chabinfit-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000) }
  const importData = async (file?: File) => { if (!file) return; try { const parsed = JSON.parse(await file.text()); const validated = validateBackup(parsed); if (window.confirm('Importer cette sauvegarde remplacera les données actuelles. Continuer ?')) onImport(validated) } catch (error) { onNotice(error instanceof Error ? error.message : 'Import impossible.') } if (importRef.current) importRef.current.value = '' }
  const addExercise = () => { if (!name.trim()) return; onAddExercise({ id: makeId(), name: name.trim(), kind, equipment, description: description.trim(), imageDataUrl, custom: true }); setName(''); setDescription(''); setImageDataUrl(undefined); onNotice('Exercice ajouté à la bibliothèque.') }
  return <><PageHeading eyebrow="TON ESPACE" title="Réglages" subtitle="Garde la main sur tes exercices et tes données." /><div className="settings-grid"><section className="form-card"><div className="form-card-head"><span className="form-step"><Dumbbell size={19} /></span><div><h2>Bibliothèque d'exercices</h2><p>Ajoute tes propres mouvements pour les utiliser dans tes séances.</p></div></div><div className="form-grid"><label className="field wide">Nom<input value={name} onChange={event => setName(event.target.value)} placeholder="Ex. Curl avec haltères" /></label><label className="field">Type<select value={kind} onChange={event => setKind(event.target.value as ExerciseKind)}><option value="strength">Renforcement</option><option value="cardio">Cardio</option><option value="mobility">Mobilité</option></select></label><label className="field">Matériel<select value={equipment} onChange={event => setEquipment(event.target.value as Exercise['equipment'])}><option>Haltères</option><option>Tapis</option><option>Vélo</option><option>Sans matériel</option><option>Autre</option></select></label><label className="field wide">Consignes<textarea rows={2} value={description} onChange={event => setDescription(event.target.value)} placeholder="Comment réaliser l'exercice…" /></label><label className="field wide">Photo personnelle (facultative)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => { const file = event.target.files?.[0]; if (!file) return; if (file.size > 4_000_000) return onNotice("Choisis une image de moins de 4 Mo."); const reader = new FileReader(); reader.onload = () => setImageDataUrl(String(reader.result)); reader.readAsDataURL(file) }} /></label>{imageDataUrl && <img className="custom-photo-preview" src={imageDataUrl} alt="Aperçu de la photo personnelle" />}</div><button className="btn btn-lime" onClick={addExercise}><Plus size={17} /> Ajouter l'exercice</button><div className="custom-list">{data.exercises.filter(exercise => exercise.custom).map(exercise => <div key={exercise.id}><span><strong>{exercise.name}</strong><small>{kindLabel[exercise.kind]} · {exercise.equipment}</small></span><button className="icon-btn danger" aria-label={`Supprimer ${exercise.name}`} onClick={() => { if (data.programs.some(p => p.sessions.some(s => s.blocks.some(b => b.exerciseId === exercise.id)))) return onNotice('Cet exercice est utilisé dans un programme. Retire-le d’abord des séances.'); onDeleteExercise(exercise.id) }}><Trash2 size={16} /></button></div>)}{!data.exercises.some(exercise => exercise.custom) && <p className="muted">Aucun exercice personnalisé pour le moment.</p>}</div></section><section className="form-card"><div className="form-card-head"><span className="form-step"><Save size={19} /></span><div><h2>Tes données</h2><p>Tout est enregistré sur cet appareil.</p></div></div><p className="settings-text">Exporte une sauvegarde régulièrement. Tu pourras l'importer sur un autre navigateur ou iPhone. Les données locales peuvent disparaître si tu effaces les données du navigateur.</p><div className="backup-actions"><button className="btn btn-outline" onClick={exportData}><Download size={17} /> Exporter la sauvegarde</button><button className="btn btn-ghost" onClick={() => importRef.current?.click()}><Upload size={17} /> Importer une sauvegarde</button><input ref={importRef} className="visually-hidden" type="file" accept="application/json,.json" onChange={event => importData(event.target.files?.[0])} /></div><div className="settings-tip"><RotateCcw size={19} /><span>Pour installer l'application sur iPhone, ouvre le site dans Safari puis utilise « Ajouter à l'écran d'accueil ».</span></div></section></div></>
}

export default App
