import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../../../services/api'
import { useAuth } from '../../../../context/AuthContext'

interface Resource { id: number; title: string; url: string | null; resource_format: string }
interface Lesson { id: number; title: string; description: string; notes: string; is_locked: boolean; lock_reason: string | null; resources: Resource[] }
interface Course { id: number; title: string; instructor_name: string; average_rating: number | null; rating_count: number; my_rating: number | null; topics: { id: number; title: string; subtopics: Lesson[] }[] }
interface Comment { id: number; parent: number | null; text: string; name: string; is_instructor: boolean }
interface Test { id: number; name: string; assessment_type: string; topic: number | null }

const embed = (url: string) => url.replace(/youtu\.be\/|youtube\.com\/watch\?v=/, 'youtube.com/embed/').replace(/\/\/(www\.)?vimeo\.com\//, '//player.vimeo.com/video/').split('&')[0]
const isFile = (url: string) => /\.(mp4|webm)(\?|$)/i.test(url)
const Notes = ({ text }: { text: string }) => <>{text.split(/\n\s*\n/).map((t, i) => <p key={i}>{t}</p>)}</>

function Discussion({ lesson, moderator }: { lesson: number; moderator: boolean }) {
  const url = `/api/v1/courses/subtopics/${lesson}/comments/`
  const [items, setItems] = useState<Comment[] | null>(null)
  const [reply, setReply] = useState<number | null>(null)
  const [msg, setMsg] = useState('')
  useEffect(() => { setItems(null); setMsg(''); api.get(url).then(r => setItems(r.data)).catch(e => setMsg(e.response?.data?.detail ?? 'Log in to join the discussion.')) }, [url])
  const send = async (e: FormEvent<HTMLFormElement>, parent: number | null) => {
    e.preventDefault()
    const form = e.currentTarget
    try { setItems((await api.post(url, { text: new FormData(form).get('text'), parent })).data); form.reset(); setReply(null) }
    catch { setMsg('Your comment could not be sent.') }
  }
  const box = (parent: number | null) => <form onSubmit={e => send(e, parent)}><div className="field">
    <textarea name="text" aria-label={parent ? 'Your reply' : 'Your comment'} placeholder={parent ? 'Write a reply' : 'Ask a question or leave a comment'} maxLength={2000} required /></div><button className="btn">{parent ? 'Reply' : 'Comment'}</button></form>
  const remove = async (cid: number) => {
    if (!window.confirm('Delete this comment?')) return
    try { await api.delete(`/api/v1/courses/comments/${cid}/`); setItems((await api.get(url)).data) }
    catch { setMsg('The comment could not be deleted.') }
  }
  const line = (c: Comment) => <p><strong>{c.name}{c.is_instructor ? ' (Instructor)' : ''}:</strong> {c.text}
    {moderator && <button type="button" className="linkbtn" onClick={() => remove(c.id)}> Delete</button>}</p>
  return <div className="form"><h3>Discussion</h3>
    <p role="status">{msg}</p>
    {items?.filter(c => !c.parent).map(c => <div key={c.id}>{line(c)}
      <div className="replies">{items.filter(r => r.parent === c.id).map(r => <div key={r.id}>{line(r)}</div>)}
        {reply === c.id ? box(c.id) : <button type="button" className="linkbtn" onClick={() => setReply(c.id)}>Reply</button>}</div></div>)}
    {items && box(null)}
  </div>
}

export default function QuranArabicCourse() {
  const { id } = useParams()
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const [course, setCourse] = useState<Course | null>(null)
  const [lessonId, setLessonId] = useState<number | null>(null)
  const [done, setDone] = useState<number[]>([])
  const [tests, setTests] = useState<Test[]>([])
  const [msg, setMsg] = useState('')
  const [tab, setTab] = useState('Summary')
  const load = () => api.get(`/api/v1/courses/${id}/`).then(r => setCourse(r.data)).catch(() => setMsg('Could not load this course.'))
  useEffect(() => {
    load()
    api.get(`/api/v1/courses/assessments/?course=${id}`).then(r => setTests(r.data)).catch(() => {})
    if (!isAuthenticated) return
    // Enrol first: the discussion and rating are for enrolled students
    api.post(`/api/v1/courses/${id}/enroll/`).then(() => setLessonId(x => x)).catch(e => setMsg(e.response?.data?.detail ?? ''))
    api.get(`/api/v1/courses/${id}/progress/`).then(r => setDone(r.data.completed_subtopic_ids)).catch(() => {})
  }, [id, isAuthenticated])

  if (!course) return <section className="section"><div className="wrap empty-state">{msg || 'Loading…'}</div></section>
  const lessons = course.topics.flatMap(t => t.subtopics)
  const index = Math.max(0, lessons.findIndex(l => l.id === lessonId))
  const lesson = lessons[index]
  const topic = course.topics.find(t => t.subtopics.some(l => l.id === lesson?.id))
  const video = lesson?.resources.find(r => r.resource_format === 'video' && r.url)
  const others = lesson?.resources.filter(r => r.id !== video?.id) ?? []

  const complete = async () => {
    try { await api.post(`/api/v1/courses/subtopics/${lesson.id}/complete/`); setDone(d => [...d, lesson.id]) }
    catch { setMsg('Log in to save your progress.') }
  }
  const rate = async (stars: number) => {
    try { await api.post(`/api/v1/courses/${id}/rate/`, { stars }); load() }
    catch (e) { setMsg((e as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Log in to rate this course.') }
  }

  const certificate = async () => {
    try { navigate(`/certificate/${(await api.post(`/api/v1/courses/${id}/certificate/`)).data.number}`) }
    catch (e) { setMsg((e as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Could not issue the certificate.') }
  }

  return <section className="section study-page"><div className="wrap study-wrap">
    <div className="study-top"><Link className="back-link btn secondary" to="/courses">← Back to Courses</Link></div><h2>{course.title}</h2>
    <p className="article-byline">{course.instructor_name} · {course.average_rating ? `${course.average_rating} ★ (${course.rating_count})` : 'Not yet rated'} · {done.filter(d => lessons.some(l => l.id === d)).length} of {lessons.length} lessons complete</p>
    {isAuthenticated && <button type="button" className="btn secondary" onClick={certificate}>Get certificate</button>}
    <p role="status">{msg}</p>
    <div className="study-layout">
      <aside className="curriculum-panel"><div className="eyebrow">Curriculum</div><progress style={{ width: '100%' }} aria-label="Course progress" max={lessons.length || 1} value={done.filter(d => lessons.some(l => l.id === d)).length} />{course.topics.map(t => <div key={t.id}><h4>{t.title}</h4>
        {t.subtopics.map(l => <button key={l.id} type="button" className="curriculum-item" aria-current={l.id === lesson?.id} onClick={() => setLessonId(l.id)}>{done.includes(l.id) ? '✓ ' : ''}{l.is_locked ? '🔒 ' : ''}{l.title}</button>)}
        {tests.filter(x => x.topic === t.id).map(x => <Link key={x.id} to={`/assessments/${x.id}`}>Test: {x.name}</Link>)}</div>)}
        {tests.filter(x => !x.topic).map(x => <Link key={x.id} className="btn secondary" to={`/assessments/${x.id}`}>{x.name}</Link>)}
      </aside>
      {!lesson ? <div className="empty-state">No lessons have been added yet.</div> : <div className="study-content">
        <h3>{topic?.title}: {lesson.title}</h3>
        {lesson.is_locked ? <div className="screen empty-state">{lesson.lock_reason === 'test' ? <p>Take the earlier module test and read your corrections to open this module.</p>
              : <><p>This topic is for subscribers.</p><Link className="btn" to="/account">Subscribe to unlock</Link></>}</div>
          : video ? <div className="study-video">{isFile(video.url!) ? <video controls src={video.url!} />
            : <iframe title={video.title} src={embed(video.url!)} allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen />}</div>
          : <div className="screen reading">{lesson.notes ? <Notes text={lesson.notes} /> : <p>{lesson.description || 'No video or notes yet.'}</p>}</div>}
        {!lesson.is_locked && <>
          <div className="actions">
            <button type="button" className="btn secondary" disabled={index === 0} onClick={() => setLessonId(lessons[index - 1].id)}>← Previous</button>
            <button type="button" className="btn" disabled={done.includes(lesson.id)} onClick={complete}>{done.includes(lesson.id) ? 'Completed' : 'Mark complete'}</button>
            <button type="button" className="btn secondary" disabled={index === lessons.length - 1} onClick={() => setLessonId(lessons[index + 1].id)}>Next →</button>
          </div>
          <div className="study-tabs">{['Summary', 'Resources', 'Comments'].map(n => <button key={n} type="button" aria-selected={tab === n} onClick={() => setTab(n)}>{n}</button>)}</div>
          <div className="study-tab-content">
            {tab === 'Summary' && (<p>{lesson.description || 'A lesson summary will appear here when the instructor adds one.'}</p>)}
            {tab === 'Resources' && <>{video && lesson.notes && <><h3>Lesson notes</h3><Notes text={lesson.notes} /></>}{others.length ? others.map(r => r.resource_format === 'audio' ? <div key={r.id}><p>{r.title}</p><audio controls src={r.url ?? ''} /></div>
              : <p key={r.id}><a href={r.url ?? '#'} target="_blank" rel="noreferrer">{r.title}</a></p>)   : !(video && lesson.notes) && <p>No resources for this lesson yet.</p>}</>}
            {tab === 'Comments' && (isAuthenticated ? <Discussion lesson={lesson.id} moderator={!!user?.is_staff} /> : <p><Link to="/account">Log in</Link> to join the discussion.</p>)}
          </div>
        </>}
        {isAuthenticated && <p>{course.my_rating ? `You rated this course ${course.my_rating} ★` : <>Rate this course: {[1, 2, 3, 4, 5].map(n => <button key={n} type="button" className="chip" onClick={() => rate(n)}>{n} ★</button>)}</>}</p>}
      </div>}
    </div>
  </div></section>
}
