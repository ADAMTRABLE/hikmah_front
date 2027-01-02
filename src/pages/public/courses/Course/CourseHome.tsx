import { useState, useEffect } from 'react';
import { TeamList } from '../../../../portal/data';
import PageBanner from '../../../../portal/PageBanner';
import { Link } from 'react-router-dom';
import api from '../../../../services/api';
import { getMediaUrl } from '../../../../utils/media';

type Course = {
  id: number;
  title: string;
  description: string;
  long_description: string;
  duration: string;
  instructor_name: string;
  average_rating: number | null;
  icon: string;
  tag: string;
  cover_image: string | null;
  category: number;
  category_name: string;
  category_slug: string;
};

type Category = {
  id: number;
  name: string;
  slug: string;
  icon: string;
  course_count: number;
};

const CourseHome = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch categories and courses from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [coursesRes, categoriesRes] = await Promise.all([
          api.get('/api/v1/courses/'),
          api.get('/api/v1/courses/categories/'),
        ]);
        setCourses(coursesRes.data);
        setCategories(categoriesRes.data);
      } catch {
        setError('Failed to load courses. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const [q, setQ] = useState('');
  const filteredCourses = courses.filter(c => (activeCategory === 'all' || c.category_slug === activeCategory)
    && [c.title, c.description, c.instructor_name].join(' ').toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="pageview">
      <PageBanner eyebrow="Hikmah Academy" title="Courses for Study" />
      <div className="catalogue-sticky-actions"><div className="wrap"><div className="catalogue-nav"><Link className="btn secondary catalogue-back" to="/programs">← Back to Programs</Link><button type="button" className="btn" onClick={() => document.getElementById('our-instructors')?.scrollIntoView()}>Our Instructors ↓</button></div></div></div>
      <section className="section learning-catalogue"><div className="wrap">
        <div className="catalogue-tools"><input type="search" aria-label="Search all courses" placeholder="Search all courses" value={q} onChange={e => setQ(e.target.value)} /></div>
        <div className="chips">
          {[{ slug: 'all', name: 'All Courses' }, ...categories].map(c => <button key={c.slug} type="button" className="chip" aria-pressed={activeCategory === c.slug} onClick={() => setActiveCategory(c.slug)}>{c.name}</button>)}
        </div>
        {(isLoading || error || !filteredCourses.length) && <div className="empty-state">{isLoading ? 'Loading…' : error || 'No courses found in this category yet.'}</div>}
        <div className="unified-catalogue">
          {!isLoading && !error && filteredCourses.map(c => <article className="unified-course" key={c.id}>
            <div className="course-visual">{c.cover_image && <img className="cardcover" src={getMediaUrl(c.cover_image) ?? undefined} alt="" loading="lazy" />}</div>
            <div className="unified-copy"><div className="eyebrow">{[c.category_name, c.tag].filter(Boolean).join(' · ')}</div><h3>{c.title}</h3><p>{c.description}</p>
              <p className="article-byline">{[c.instructor_name, c.duration || 'Self-paced', c.average_rating && `${c.average_rating} ★`].filter(Boolean).join(' · ')}</p></div>
            <div className="unified-action"><Link className="btn" to={`/courses/${c.id}`}>View course</Link></div>
          </article>)}
        </div>
      </div></section>
      <section className="section instructors-jump" id="our-instructors"><div className="wrap">
        <div className="sectionhead"><h2>Our Instructors</h2><p className="lede">Meet the instructors who guide our academic courses.</p></div>
        <div className="teamgrid instructor-list"><TeamList /></div>
      </div></section>
    </div>
  );
};

export default CourseHome;
