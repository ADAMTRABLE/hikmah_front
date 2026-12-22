import { useAuth } from '../../../context/AuthContext';
import React, { useState, useRef, useEffect } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../services/api';

// --- Types ---
type Category =
  | 'Quran'
  | 'Arabic'
  | 'Tafseer'
  | 'History'
  | 'Seerah'
  | 'Aqeedah'
  | 'Fiqh'
  | 'Spirituality'
  | 'Family';

type SurahName = string;

const ALL_SURAHS: { number: number; name: string }[] = [
  { number: 1, name: 'Al-Fatihah' }, { number: 2, name: 'Al-Baqarah' }, { number: 3, name: "Aal-E-Imran" },
  { number: 4, name: 'An-Nisa' }, { number: 5, name: "Al-Ma'idah" }, { number: 6, name: "Al-An'am" },
  { number: 7, name: "Al-A'raf" }, { number: 8, name: 'Al-Anfal' }, { number: 9, name: 'At-Tawbah' },
  { number: 10, name: 'Yunus' }, { number: 11, name: 'Hud' }, { number: 12, name: 'Yusuf' },
  { number: 13, name: "Ar-Ra'd" }, { number: 14, name: 'Ibrahim' }, { number: 15, name: 'Al-Hijr' },
  { number: 16, name: 'An-Nahl' }, { number: 17, name: 'Al-Isra' }, { number: 18, name: 'Al-Kahf' },
  { number: 19, name: 'Maryam' }, { number: 20, name: 'Ta-Ha' }, { number: 21, name: 'Al-Anbiya' },
  { number: 22, name: 'Al-Hajj' }, { number: 23, name: "Al-Mu'minun" }, { number: 24, name: 'An-Nur' },
  { number: 25, name: 'Al-Furqan' }, { number: 26, name: "Ash-Shu'ara" }, { number: 27, name: 'An-Naml' },
  { number: 28, name: 'Al-Qasas' }, { number: 29, name: 'Al-Ankabut' }, { number: 30, name: 'Ar-Rum' },
  { number: 31, name: 'Luqman' }, { number: 32, name: 'As-Sajdah' }, { number: 33, name: 'Al-Ahzab' },
  { number: 34, name: 'Saba' }, { number: 35, name: 'Fatir' }, { number: 36, name: 'Ya-Sin' },
  { number: 37, name: 'As-Saffat' }, { number: 38, name: 'Sad' }, { number: 39, name: 'Az-Zumar' },
  { number: 40, name: 'Ghafir' }, { number: 41, name: 'Fussilat' }, { number: 42, name: 'Ash-Shuraa' },
  { number: 43, name: 'Az-Zukhruf' }, { number: 44, name: 'Ad-Dukhan' }, { number: 45, name: 'Al-Jathiyah' },
  { number: 46, name: 'Al-Ahqaf' }, { number: 47, name: 'Muhammad' }, { number: 48, name: 'Al-Fath' },
  { number: 49, name: 'Al-Hujurat' }, { number: 50, name: 'Qaf' }, { number: 51, name: 'Adh-Dhariyat' },
  { number: 52, name: 'At-Tur' }, { number: 53, name: 'An-Najm' }, { number: 54, name: 'Al-Qamar' },
  { number: 55, name: 'Ar-Rahman' }, { number: 56, name: "Al-Waqi'ah" }, { number: 57, name: 'Al-Hadid' },
  { number: 58, name: 'Al-Mujadila' }, { number: 59, name: 'Al-Hashr' }, { number: 60, name: 'Al-Mumtahanah' },
  { number: 61, name: 'As-Saff' }, { number: 62, name: "Al-Jumu'ah" }, { number: 63, name: 'Al-Munafiqun' },
  { number: 64, name: 'At-Taghabun' }, { number: 65, name: 'At-Talaq' }, { number: 66, name: 'At-Tahrim' },
  { number: 67, name: 'Al-Mulk' }, { number: 68, name: 'Al-Qalam' }, { number: 69, name: 'Al-Haqqah' },
  { number: 70, name: "Al-Ma'arij" }, { number: 71, name: 'Nuh' }, { number: 72, name: 'Al-Jinn' },
  { number: 73, name: 'Al-Muzzammil' }, { number: 74, name: 'Al-Muddaththir' }, { number: 75, name: 'Al-Qiyamah' },
  { number: 76, name: 'Al-Insan' }, { number: 77, name: 'Al-Mursalat' }, { number: 78, name: 'An-Naba' },
  { number: 79, name: "An-Nazi'at" }, { number: 80, name: 'Abasa' }, { number: 81, name: 'At-Takwir' },
  { number: 82, name: 'Al-Infitar' }, { number: 83, name: 'Al-Mutaffifin' }, { number: 84, name: 'Al-Inshiqaq' },
  { number: 85, name: 'Al-Buruj' }, { number: 86, name: 'At-Tariq' }, { number: 87, name: "Al-A'la" },
  { number: 88, name: 'Al-Ghashiyah' }, { number: 89, name: 'Al-Fajr' }, { number: 90, name: 'Al-Balad' },
  { number: 91, name: 'Ash-Shams' }, { number: 92, name: 'Al-Layl' }, { number: 93, name: 'Ad-Duhaa' },
  { number: 94, name: 'Ash-Sharh' }, { number: 95, name: 'At-Tin' }, { number: 96, name: 'Al-Alaq' },
  { number: 97, name: 'Al-Qadr' }, { number: 98, name: 'Al-Bayyinah' }, { number: 99, name: 'Az-Zalzalah' },
  { number: 100, name: 'Al-Adiyat' }, { number: 101, name: "Al-Qari'ah" }, { number: 102, name: 'At-Takathur' },
  { number: 103, name: 'Al-Asr' }, { number: 104, name: 'Al-Humazah' }, { number: 105, name: 'Al-Fil' },
  { number: 106, name: 'Quraysh' }, { number: 107, name: "Al-Ma'un" }, { number: 108, name: 'Al-Kawthar' },
  { number: 109, name: 'Al-Kafirun' }, { number: 110, name: 'An-Nasr' }, { number: 111, name: 'Al-Masad' },
  { number: 112, name: 'Al-Ikhlas' }, { number: 113, name: 'Al-Falaq' }, { number: 114, name: 'An-Nas' },
];

type ResourceType = 'video' | 'pdf' | 'audio' | 'article' | 'book' | 'presentation' | string;

interface ResourceMetaVideo {
  duration?: string;
  views?: string;
  listens?: string;
}
interface ResourceMetaDoc {
  pages?: string;
  downloads?: string;
}
type ResourceMeta = ResourceMetaVideo & ResourceMetaDoc;

interface Resource {
  id: number;
  category: Category | string;
  subcategory: string;
  title: string;
  description: string;
  author: string;
  authorInitials?: string;
  type: ResourceType;
  meta: ResourceMeta;
  icon: string;
  url: string | null;
  isLocked: boolean;
}

type Subcategories = Record<string, string[]>;

// --- Component ---
const LibraryPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // State - typed
  const [activeFilter, setActiveFilter] = useState<ResourceType | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<Category>('Quran');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('All');
  const [selectedSurah, setSelectedSurah] = useState<SurahName>('Al-Fatihah');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // File upload/form state
  const [fileUploaded, setFileUploaded] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string>('');
  const [formData, setFormData] = useState({
    resourceTitle: '',
    resourceAuthor: '',
    resourceType: '',
    resourceCategory: '',
    resourceDescription: '',
    contactEmail: '',
    contactPhone: '',
    additionalNotes: ''
  });

  // file input ref (typed)
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Categories / subcategories / surahs
  const categories: Category[] = [
    'Quran',
    'Arabic',
    'Tafseer',
    'History',
    'Seerah',
    'Aqeedah',
    'Fiqh',
    'Spirituality',
    'Family'
  ];

  const subcategories: Subcategories = {
    Arabic: ['All', 'Topics', 'Deep Dives', 'Special Editions'],
    Tafseer: ['All', 'Topics', 'Deep Dives', 'Special Editions'],
    History: ['All', 'Topics', 'Deep Dives', 'Special Editions'],
    Seerah: ['All', 'Topics', 'Deep Dives', 'Special Editions'],
    Aqeedah: ['All', 'Topics', 'Deep Dives', 'Special Editions'],
    Fiqh: ['All', 'Topics', 'Deep Dives', 'Special Editions'],
    Spirituality: ['All', 'Topics', 'Deep Dives', 'Special Editions'],
    Family: ['All', 'Topics', 'Deep Dives', 'Special Editions']
  };

  // Resources fetched from the backend library API
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  // Canonical category/type choices for the "Contribute" form — fetched from the backend
  // so the values sent on submit always match what the API accepts (no hardcoded duplicate list).
  const [metaCategories, setMetaCategories] = useState<{ value: string; label: string }[]>([]);
  const [metaResourceTypes, setMetaResourceTypes] = useState<{ value: string; label: string }[]>([]);

  // Raw shape returned by the Django API (snake_case)
  type ApiResource = {
    id: number;
    category: string;
    subcategory: string;
    title: string;
    description: string;
    author_name: string;
    author_initials?: string;
    resource_type: string;
    icon: string;
    url: string | null;
    meta: ResourceMeta;
    is_locked: boolean;
  };

  useEffect(() => {
    const fetchResources = async () => {
      try {
        setIsLoading(true);
        setError('');
        const res = await api.get<ApiResource[]>('/api/v1/library/resources/');
        const mapped: Resource[] = res.data.map((r) => ({
          id: r.id,
          category: r.category,
          subcategory: r.subcategory,
          title: r.title,
          description: r.description,
          author: r.author_name,
          authorInitials: r.author_initials,
          type: r.resource_type,
          meta: r.meta,
          icon: r.icon,
          url: r.url,
          isLocked: r.is_locked,
        }));
        setResources(mapped);
      } catch {
        setError('Failed to load library resources. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchResources();
  }, []);

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const res = await api.get<{ categories: { value: string; label: string }[]; resource_types: { value: string; label: string }[] }>('/api/v1/library/meta/');
        setMetaCategories(res.data.categories);
        setMetaResourceTypes(res.data.resource_types);
      } catch {
        // If this fails, the Contribute form selects just render empty — resource browsing above is unaffected
      }
    };
    fetchMeta();
  }, []);

  // Renders the action buttons for a resource card — swaps to a
  // "Subscribe to unlock" prompt when the resource is locked instead of
  // linking to a (blanked-out) url.
  const renderResourceActions = (res: Resource) => {
    if (res.isLocked) {
      return (
        <div className="module-portal-actions">
          <button className="btn secondary" onClick={() => navigate('/subscribe')}>
            <i className="fas fa-lock" /> Subscribe to unlock
          </button>
        </div>
      );
    }

    return (
      <div className="module-portal-actions">
        <a href={res.url ?? '#'} target="_blank" rel="noopener noreferrer" className="btn secondary">
          <i className={
            res.type === 'video' ? 'fas fa-play' :
            res.type === 'audio' ? 'fas fa-play' :
            res.type === 'pdf' ? 'fas fa-eye' : 'fas fa-book-open'
          } />
          {res.type === 'video' ? 'Watch' : res.type === 'audio' ? 'Listen' : res.type === 'pdf' ? 'Preview' : 'Read'}
        </a>

        <a href={res.type === 'pdf' ? (res.url ?? '#') : '#'} download={res.type === 'pdf'} className="btn secondary">
          <i className="fas fa-download" /> Download
        </a>
      </div>
    );
  };

  // Filtering logic
  const filteredResources = resources.filter((res) => {
    const matchesCategory =
      selectedCategory === 'Quran'
        ? res.category === 'Quran' && res.subcategory === selectedSurah
        : res.category === selectedCategory && (selectedSubcategory === 'All' || res.subcategory === selectedSubcategory);

    const matchesType = activeFilter === 'all' || res.type === activeFilter;
    const matchesSearch =
      searchQuery === '' ||
      res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.author.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesType && matchesSearch;
  });

  // Surahs that currently have at least one resource, so the sidebar can flag them
  const surahsWithContent = new Set(
    resources.filter((r) => r.category === 'Quran').map((r) => r.subcategory)
  );

  // --- Handlers (typed) ---
  const handleFilterClick = (filter: ResourceType | 'all') => {
    setActiveFilter(filter);
  };

  const handleCategoryClick = (category: Category) => {
    setSelectedCategory(category);
    setSelectedSubcategory('All');
    if (category === 'Quran') {
      setSelectedSurah('Al-Fatihah');
    }
  };

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleFileUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFileUploaded(true);
      setFileName(e.target.files[0].name);
    }
  };

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const payload = new FormData();
    payload.append('resource_title', formData.resourceTitle);
    payload.append('resource_author', formData.resourceAuthor);
    payload.append('resource_type', formData.resourceType);
    payload.append('resource_category', formData.resourceCategory);
    payload.append('resource_description', formData.resourceDescription);
    payload.append('contact_email', formData.contactEmail);
    if (formData.contactPhone) payload.append('contact_phone', formData.contactPhone);
    if (formData.additionalNotes) payload.append('additional_notes', formData.additionalNotes);
    if (fileInputRef.current?.files?.[0]) {
      payload.append('file', fileInputRef.current.files[0]);
    }

    try {
      await api.post('/api/v1/library/submissions/', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      alert('Your resource has been submitted for review! Our scholars will evaluate it and you will be notified once it is approved.');
    } catch {
      alert('Something went wrong submitting your resource. Please try again.');
      return;
    }

    // Reset form
    setFormData({
      resourceTitle: '',
      resourceAuthor: '',
      resourceType: '',
      resourceCategory: '',
      resourceDescription: '',
      contactEmail: '',
      contactPhone: '',
      additionalNotes: ''
    });

    // Reset file upload
    setFileUploaded(false);
    setFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // --- JSX ---
  const chips = <T extends string>(items: readonly (readonly [T, string])[], value: T, pick: (v: T) => void) =>
    <div className="chips">{items.map(([v, label]) => <button key={v} type="button" className="chip" aria-pressed={value === v} onClick={() => pick(v)}>{label}</button>)}</div>;

  return (
    <section className="section"><div className="wrap">
      {chips(categories.map(c => [c, c] as const), selectedCategory, handleCategoryClick)}
      <div className="field"><label htmlFor="resource-search">Search resources</label><input id="resource-search" value={searchQuery} onChange={handleSearchChange} /></div>
      {chips([['all', 'All Resources'], ['video', 'Videos'], ['pdf', 'PDFs'], ['audio', 'Audios'], ['article', 'Articles']] as const, activeFilter as string, handleFilterClick)}
      {selectedCategory === 'Quran'
        ? <div className="field"><label htmlFor="surah">Surah</label><select id="surah" value={selectedSurah} onChange={e => setSelectedSurah(e.target.value)}>
            {ALL_SURAHS.map(x => <option key={x.number} value={x.name}>{x.number}. {x.name}{surahsWithContent.has(x.name) ? ' • has resources' : ''}</option>)}</select></div>
        : chips((subcategories[selectedCategory] || []).map(x => [x, x] as const), selectedSubcategory, setSelectedSubcategory)}
      {(isLoading || error || !filteredResources.length) && <div className="empty-state">{isLoading ? 'Loading…' : error || 'No resources found.'}</div>}
      <div className="series-grid">
        {!isLoading && !error && filteredResources.map(res => <article className="article-card" key={res.id}>
          <div className="eyebrow">{res.type}</div><h3>{res.title}</h3>
          <p className="article-byline">{[res.author, res.meta.duration, res.meta.pages].filter(Boolean).join(' · ')}</p>
          <p>{res.description}</p>{renderResourceActions(res)}
        </article>)}
      </div>
      <h2>Contribute to Our Library</h2>
      {user?.is_subscribed ? (
<form className="form" onSubmit={handleSubmit}>
            <div className="field">
              <h3 className="form-section-title">Resource Information</h3>
            </div>

            <div className="field">
              <label htmlFor="resourceTitle">Resource Title <span>*</span></label>
              <input
                type="text"
                id="resourceTitle"
                name="resourceTitle"
               
                placeholder="Enter resource title"
                value={formData.resourceTitle}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="resourceAuthor">Your Name <span>*</span></label>
              <input
                type="text"
                id="resourceAuthor"
                name="resourceAuthor"
               
                placeholder="Enter your name"
                value={formData.resourceAuthor}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="resourceType">Resource Type <span>*</span></label>
              <select
                id="resourceType"
                name="resourceType"
               
                value={formData.resourceType}
                onChange={handleInputChange}
                required
              >
                <option value="">Select resource type...</option>
                {metaResourceTypes.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="resourceCategory">Category <span>*</span></label>
              <select
                id="resourceCategory"
                name="resourceCategory"
               
                value={formData.resourceCategory}
                onChange={handleInputChange}
                required
              >
                <option value="">Select category...</option>
                {metaCategories.map((cat) => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="resourceDescription">Description <span>*</span></label>
              <textarea
                id="resourceDescription"
                name="resourceDescription"
               
                placeholder="Describe your resource in detail..."
                value={formData.resourceDescription}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="resource-file">Upload Resource <span>*</span></label>
              <div className="file-upload" id="upload-area" onClick={handleFileUploadClick}>
                {fileUploaded ? (
                  <>
                    <i className="fas fa-check-circle" style={{ color: 'var(--teal)' }} />
                    <h3>{fileName}</h3>
                    <p>Ready for submission</p>
                  </>
                ) : (
                  <>
                    <i className="fas fa-cloud-upload-alt" />
                    <h3>Click to upload or drag and drop</h3>
                    <p>Supported formats: PDF, MP4, MP3, DOCX (Max size: 100MB)</p>
                  </>
                )}
                <input
                  type="file"
                  id="resource-file"
                  className="file-input"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="contactEmail">Your Email <span>*</span></label>
              <input
                type="email"
                id="contactEmail"
                name="contactEmail"
               
                placeholder="Enter your email"
                value={formData.contactEmail}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="contactPhone">Phone Number</label>
              <input
                type="tel"
                id="contactPhone"
                name="contactPhone"
               
                placeholder="Enter your phone number"
                value={formData.contactPhone}
                onChange={handleInputChange}
              />
            </div>

            <div className="field">
              <label htmlFor="additionalNotes">Additional Notes</label>
              <textarea
                id="additionalNotes"
                name="additionalNotes"
               
                placeholder="Any additional information about your submission..."
                value={formData.additionalNotes}
                onChange={handleInputChange}
              />
            </div>

            <button type="submit" className="btn">
              <i className="fas fa-paper-plane" /> Submit for Review
            </button>
          </form>
      ) : <p>Submissions need an active subscription. <a href="/account">Log in or subscribe</a>.</p>}
    </div></section>
  );
};

export default LibraryPage;
