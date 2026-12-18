import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { projects, sections, skills, strengths } from './portfolio.js'
import { pad } from './studio/layout.js'
import { loadLettering } from './studio/paint.js'

function locationView() {
  const [name, number] = window.location.hash.slice(1).split('/')
  const index = Number(number) - 1
  if (name === 'project' && Number.isInteger(index) && projects[index]) {
    return { view: 'project', index }
  }
  return { view: sections.some(s => s.key === name) ? name : 'room', index: 0 }
}

function visit(view, index = 0) {
  window.location.hash = view === 'project' ? 'project/' + (index + 1) : view
}

function MapStops() {
  return <nav className="stops" aria-label="프로젝트 목록">
    {projects.map((project, i) => (
      <button key={project.title} data-stop={i} onClick={() => visit('project', i)}
        aria-label={pad(i) + ' ' + project.company + ' ' + project.title}>
        <b>{pad(i)}</b>
        <span>{project.label}</span>
        <small>{project.start}</small>
      </button>
    ))}
  </nav>
}

function Project({ index }) {
  const project = projects[index]
  const button = step => () => visit('project', index + step)
  return <article className="project panel" aria-label="프로젝트 상세">
    <nav className="switcher" aria-label="프로젝트 이동">
      <button disabled={index === 0} onClick={button(-1)}>← 이전</button>
      <button onClick={() => visit('career')}>13건 전체 보기</button>
      <button disabled={index === projects.length - 1} onClick={button(1)}>다음 →</button>
    </nav>
    <div key={index} className="details" aria-live="polite">
      <p className="org">{project.company} <span>/</span> {project.start} – {project.end}</p>
      <h2>{project.title}</h2>
      <p className="role">{project.role}</p>
      <ul>{project.work.map(item => <li key={item}>{item}</li>)}</ul>
      <p className="tech">{project.stack}</p>
    </div>
  </article>
}

function Sheet({ view }) {
  const stack = view === 'skills'
  return <article className="sheet panel">
    <h2>{stack ? '기술 스택' : '핵심 역량 요약'}</h2>
    <dl>
      {(stack ? skills : strengths).map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  </article>
}

export default function App() {
  const canvas = useRef(null)
  const scene = useRef(null)
  const [status, setStatus] = useState('loading')
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [clean, setClean] = useState(false)
  const [close, setClose] = useState(false)
  const [changed, setChanged] = useState(false)
  const [greeting, setGreeting] = useState(false)
  const [{view, index}, setPage] = useState(locationView)
  const room = view === 'room'
  const ready = status === 'ready'
  const initial = useRef(true)

  useEffect(() => {
    let stopped = false
    const node = canvas.current
    const onChange = (zoomed, moved) => {
      setClose(zoomed)
      setChanged(moved)
    }
    const handleLoss = () => {
      scene.current?.dispose()
      scene.current = null
      setGreeting(false)
      setStatus('fallback')
    }
    node.addEventListener('webglcontextlost', handleLoss)
    async function boot() {
      try {
        const [{ createScene }] = await Promise.all([
          import('./scene.js'),
          loadLettering().catch(() => document.fonts.ready),
        ])
        if (stopped) return
        scene.current = createScene(node, {
          onView: visit, onChange, onGreeting: setGreeting,
          playing: !matchMedia('(prefers-reduced-motion: reduce)').matches,
        })
        setStatus('ready')
      } catch (error) {
        if (stopped) return
        console.error('작업실을 렌더링하지 못했습니다.', error)
        handleLoss()
      }
    }
    boot()
    return () => {
      stopped = true
      node.removeEventListener('webglcontextlost', handleLoss)
      scene.current?.dispose()
      scene.current = null
    }
  }, [])

  useLayoutEffect(() => {
    if (!ready) return
    scene.current.go(view, index, initial.current)
    initial.current = false
  }, [view, index, ready])

  useLayoutEffect(() => {
    scene.current?.align()
  }, [clean, close, changed, greeting])

  useEffect(() => { scene.current?.setPlaying(playing) }, [playing])

  useEffect(() => {
    function onHash() {
      setPage(locationView())
      window.scrollTo(0, 0)
    }
    function onKey(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'Escape') {
        if (room) {
          scene.current?.reset()
          if (!greeting) setClean(false)
        } else visit(view === 'project' ? 'career' : 'room')
      }
      if (view !== 'project') return
      if (event.key === 'ArrowRight' && projects[index+1]) visit('project', index+1)
      if (event.key === 'ArrowLeft' && projects[index-1]) visit('project', index-1)
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('keydown', onKey)
    }
  }, [room, view, index, greeting])

  const toggleMenu = () => {
    if (close) scene.current.reset()
    setClean(!close && !clean)
  }
  const menuHidden = ready && (clean || close || greeting)
  const hint = greeting ? '화면을 누르면 작업실로 돌아가요' :
    room ? '드래그로 회전 · 휠이나 두 손가락으로 확대' :
    view === 'career' ? '클라모스 연구소 · 프로젝트 13건' :
    view === 'project' ? '프로젝트 ' + (index+1) + ' / 13' : ''

  return <div className={'portfolio ' + status} data-view={view}>
    <header>
      <h1>김가람 <span>Frontend Developer</span></h1>
      {room ? ready && <div className="controls">
        {greeting ? <button onClick={() => scene.current.leaveCat()}>← 작업실</button> : <>
          {changed && <button onClick={() => scene.current.reset()}>처음 시점</button>}
          <button onClick={toggleMenu}>{menuHidden ? '메뉴 보기' : '메뉴 숨기기'}</button>
        </>}
        <button aria-label={playing ? '움직임 일시정지' : '움직임 재생'}
          className="motion" onClick={() => setPlaying(!playing)}>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path fill="currentColor" d={playing ? 'M5 3h3v14H5zm7 0h3v14h-3z' : 'M5 3l12 7-12 7z'} />
          </svg>
        </button>
      </div> : <button className="back" onClick={() => visit('room')}>← 작업실</button>}
    </header>

    <main className="stage">
      <canvas ref={canvas} aria-label="김가람의 야간 작업실과 흰 고양이" />
      {status === 'loading' && <p className="loading-message" role="status">작업실을 여는 중…</p>}
      {room && status === 'fallback' && <p className="fallback-message">이 환경에서는 3D 화면을 표시할 수 없어요. 아래에서 포트폴리오를 살펴보세요.</p>}
      {room && !menuHidden && <nav className="objects" aria-label="포트폴리오">
        {sections.map(({ key, name }, i) => <button key={key} data-anchor={i} onClick={() => visit(key)}>{name}</button>)}
      </nav>}
      {room && ready && !greeting && <button className="pet-cat" onClick={() => scene.current.greetCat()}>
        고양이 쓰다듬기
      </button>}
      {room && ready && !greeting && <div className="zoom">
        <button aria-label="확대" onClick={() => scene.current.zoom(.8)}>＋</button>
        <button aria-label="축소" onClick={() => scene.current.zoom(1.25)}>−</button>
      </div>}
      {view === 'career' && <MapStops />}
      {view === 'project' && <>
        <b className="active-stop" aria-hidden="true">{pad(index)}</b>
        <Project key={index} index={index} />
      </>}
      {(view === 'skills' || view === 'strengths') && <Sheet key={view} view={view} />}
    </main>

    <footer>
      <span aria-live="polite">{status !== 'fallback' || !room ? hint : ''}</span>
      {!room && <nav className="jump" aria-label="다른 섹션">
        {sections.map(({ key, name }) => <button key={key}
          aria-current={view === key || (key==='career' && view==='project') ? 'page' : undefined}
          onClick={() => visit(key)}>{name}</button>)}
      </nav>}
    </footer>
  </div>
}
