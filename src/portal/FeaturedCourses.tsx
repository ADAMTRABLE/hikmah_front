import { Link } from 'react-router-dom'
import { useData } from './data'

export default function FeaturedCourses() {
  const { data } = useData<{ id: number; title: string; description: string; instructor_name: string }>('/api/v1/courses/')
  if (!data.length) return null
  return <section className="section"><div className="wrap"><h2>Featured courses</h2>
    <div className="series-grid">{data.slice(0, 4).map(c => <article className="offer" key={c.id}>
      <h3>{c.title}</h3><p>{c.description}</p><p>{c.instructor_name}</p><Link className="btn" to={`/courses/${c.id}`}>View course</Link>
    </article>)}</div></div></section>
}
