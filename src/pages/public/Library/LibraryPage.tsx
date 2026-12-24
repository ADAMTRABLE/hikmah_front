import { genres } from '../../../portal/Inkwell';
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


// --- Component ---
const LibraryPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // State - typed
  const [activeFilter, setActiveFilter] = useState<ResourceType | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<Category | ''>('');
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
    const matchesCategory = !selectedCategory || res.category === selectedCategory;

    const matchesType = activeFilter === 'all' || res.type === activeFilter;
    const matchesSearch =
      searchQuery === '' ||
      res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.author.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesType && matchesSearch;
  });

  // --- Handlers (typed) ---
  const handleFilterClick = (filter: ResourceType | 'all') => {
    setActiveFilter(filter);
  };

  const handleCategoryClick = (category: Category) => {
    setSelectedCategory(category);
    if (category === 'Quran') {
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
      {chips([['', 'All Genres'] as const, ...genres.map(g => [g, g] as const)], selectedCategory as string, v => handleCategoryClick(v as never))}
      <div className="field"><label htmlFor="resource-search">Search resources</label><input id="resource-search" value={searchQuery} onChange={handleSearchChange} /></div>
      {chips([['all', 'All Resources'], ['video', 'Videos'], ['pdf', 'PDFs'], ['audio', 'Audios'], ['article', 'Articles']] as const, activeFilter as string, handleFilterClick)}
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
