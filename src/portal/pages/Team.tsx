import { ManagementList } from '../data'

export default function Team() {
  return <div className={"pageview"}><section className={"page-banner"}><div aria-hidden={"true"} className={"flowphotos"}><span></span><span></span><span></span></div><div className={"wrap"}><div className={"eyebrow"}>{"Our people"}</div><h1>{"Our Team"}</h1></div></section><section className={"section"}><div className={"wrap"}><div className={"sectionhead"}><div><h2>{"Our Team"}</h2></div><p className={"lede"}>{"The people behind the work of Hikmah."}</p></div><div className="teamgrid"><ManagementList /></div></div></section></div>
}
