import { useState, useEffect } from 'react';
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

  const filteredCourses = activeCategory === 'all'
    ? courses
    : courses.filter(course => course.category_slug === activeCategory);

  return (
    <div className="pageview">
      <PageBanner eyebrow="Hikmah Academy" title="Courses" />
      <section className="section"><div className="wrap">
        <div className="chips">
          {[{ slug: 'all', name: 'All Courses' }, ...categories].map(c => <button key={c.slug} type="button" className="chip" aria-pressed={activeCategory === c.slug} onClick={() => setActiveCategory(c.slug)}>{c.name}</button>)}
        </div>
        {(isLoading || error || !filteredCourses.length) && <div className="empty-state">{isLoading ? 'Loading…' : error || 'No courses found in this category yet.'}</div>}
        <div className="series-grid">
          {!isLoading && !error && filteredCourses.map(c => <article className="article-card" key={c.id}>
            {c.cover_image && <img className="cardcover" src={getMediaUrl(c.cover_image) ?? undefined} alt="" loading="lazy" />}
            <div className="eyebrow">{[c.category_name, c.tag].filter(Boolean).join(' · ')}</div>
            <h3>{c.title}</h3><p>{c.description}</p>
            <p className="article-byline">{[c.instructor_name, c.duration || 'Self-paced', c.average_rating && `${c.average_rating} ★`].filter(Boolean).join(' · ')}</p>
            <Link className="btn" to={`/courses/${c.id}`}>View course</Link>
          </article>)}
        </div>
      </div></section>
    </div>
  );
};

export default CourseHome;
