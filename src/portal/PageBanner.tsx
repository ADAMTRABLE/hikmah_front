export default function PageBanner({ eyebrow, title }: { eyebrow: string; title: string }) {
  return <section className="page-banner"><div aria-hidden="true" className="flowphotos"><span /><span /><span /></div>
    <div className="wrap"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1></div></section>
}
