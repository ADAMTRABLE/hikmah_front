import ResourceManager from './shared/ResourceManager'
import { surahs } from '../../portal/surahs'

interface Row { id: number; surah: number; ayah: number; kind: string; title: string; is_published: boolean }

export default function TafsirAdmin() {
  return <ResourceManager<Row> title="Tafsir" description="Add as many videos, audios, PDFs or notes under an ayah as you need."
    listUrl="/api/v1/tafsir/" getDetailUrl={id => `/api/v1/tafsir/${id}/`} searchableKeys={['title']} createLabel="Add Resource"
    columns={[{ key: 'surah', label: 'Ayah', render: r => `${surahs[r.surah - 1][0]} ${r.surah}:${r.ayah}` }, { key: 'title', label: 'Title' }, { key: 'kind', label: 'Type' },
      { key: 'is_published', label: 'Published', render: r => r.is_published ? 'Yes' : 'No' }]}
    fields={[
      { name: 'surah', label: 'Surah', type: 'select', required: true, options: surahs.map(([name], i) => ({ value: String(i + 1), label: `${i + 1}. ${name}` })) },
      { name: 'ayah', label: 'Ayah number', type: 'number', required: true },
      { name: 'kind', label: 'Type', type: 'select', required: true, options: [{ value: 'video', label: 'Video' }, { value: 'audio', label: 'Audio' }, { value: 'pdf', label: 'PDF' }, { value: 'text', label: 'Written research' }, { value: 'other', label: 'Other file' }] },
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'url', label: 'Link (video hosting, or a file online)', type: 'url', fullWidth: true },
      { name: 'file', label: 'Or upload a file', type: 'file', fullWidth: true },
      { name: 'body', label: 'Written text', type: 'textarea', fullWidth: true },
      { name: 'is_published', label: 'Published', type: 'checkbox', defaultValue: true },
    ]} />
}
