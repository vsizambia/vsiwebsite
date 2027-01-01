"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import ConnectingDots from "./ConnectingDots";

const socialLinks = [
  ["Facebook", "https://web.facebook.com/vsizambia", "/icons/facebook.svg"],
  ["Instagram", "https://www.instagram.com/vsizambia", "/icons/instagram.svg"],
  ["YouTube", "https://www.youtube.com/@vsizambia", "/icons/youtube.svg"],
  ["LinkedIn", "https://www.linkedin.com/in/visionary-students-initiative-vsi-0a4472382/", "/icons/linkedin.svg"]
];

const nav = [
  { label: "WHO WE ARE", color: "#ef7622", title: "Who We Are", eyebrow: "VISIONARY STUDENTS INITIATIVE", body: "We are a youth-focused organisation working to empower students and young people to participate meaningfully in Zambia’s development. We promote policies and initiatives that give young people the knowledge, voice, skills and opportunities to shape their future.", link: "/discover", linkLabel: "Learn more about us" },
  { label: "OUR VISION", color: "#009bd7", title: "Our Vision", eyebrow: "OUR ASPIRATION", body: "A Zambia where every student is empowered to lead, influence public policy, and contribute meaningfully to inclusive and sustainable national development." },
  { label: "OUR MISSION", color: "#419b49", title: "Our Mission", eyebrow: "OUR PURPOSE", body: "To empower students through advocacy, leadership development, research, innovation, and community engagement so they can shape public policy, strengthen democratic governance, and drive sustainable development." },
  { label: "OUR TARGET AUDIENCE", color: "#a7193d", title: "Our Target Audience", eyebrow: "WHO WE SERVE", body: "Students from all walks of life, out-of-school youth, the aged, and the general public." },
  { label: "OUR PROGRAMMES", color: "#079ed0", title: "Our Programmes", eyebrow: "WHAT WE DO", body: "We focus on education and support for vulnerable children, environmental protection, mental health, substance-use prevention, civic education, national values and principles, and the fight against financial crimes.", links: [{ label: "EXPLORE OUR PROGRAMMES", href: "/programmes" }, { label: "VIEW 2027 ACTIVITY CALENDAR", href: "/calendar/2027" }, { label: "VSI VOLUNTEER PROFESSIONAL DEVELOPMENT PROGRAMME CHART", href: "/professional-development-programme" }] },
  { label: "IMPACT & EVIDENCE", color: "#f5b82e", title: "Impact & Evidence", eyebrow: "RESULTS AND LEARNING", body: "Explore the programmes, activities and community outcomes that demonstrate VSI’s work, and the evidence behind our efforts.", link: "/impact", linkLabel: "VIEW IMPACT & EVIDENCE" },
  { label: "NEWS", color: "#a7193d", title: "News", eyebrow: "LATEST UPDATES", body: "Read updates, announcements and stories from Visionary Students Initiative.", link: "/news", linkLabel: "VISIT VSI NEWS" },
  { label: "PARTNERS", color: "#079ed0", title: "Partners", eyebrow: "WORKING TOGETHER", body: "We value collaboration with public institutions, civil society, development partners, communities and the media in advancing our shared development goals.", link: "/partners", linkLabel: "List of VSI Partners" },
  { label: "TEAM", color: "#a7193d", title: "Team", eyebrow: "THE PEOPLE BEHIND THE WORK", body: "Our work is advanced by a network of young leaders, volunteers and collaborators committed to student participation and community development.", links: [{ label: "Meet the VSI Team", href: "/team" }, { label: "Join the Team", href: "/volunteer" }] }
];

export default function HomeExperience() {
  const [active, setActive] = useState(null);
  const [pinned, setPinned] = useState(false);
  const closePopup = () => { setActive(null); setPinned(false); };
  const hoverItem = (item) => {
    if (pinned || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setActive(item);
  };
  const clickItem = (item) => { setActive(item); setPinned(true); };
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event) => { if (event.key === "Escape") closePopup(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active]);
  return <div className="vsi-new-home">
    <section className="vsi-home-hero" aria-label="Visionary Students Initiative">
      <div className="vsi-home-hero-bg">
        <Image src="/images/Landing page background image.jpg" alt="" fill priority sizes="100vw" quality={82} style={{objectFit:"cover"}}/>
      </div>
      <div className="vsi-home-hero-shade"/>
      <ConnectingDots />
      <nav className="vsi-home-side-nav" aria-label="Explore VSI">
        {nav.map((item) => <button key={item.label} type="button" style={{backgroundColor:item.color}} onMouseEnter={() => hoverItem(item)} onClick={() => clickItem(item)} aria-haspopup="dialog" aria-expanded={active?.label === item.label}>{item.label}</button>)}<a className="vsi-home-quick-link vsi-home-quick-join" href="/volunteer">JOIN US</a><a className="vsi-home-quick-link vsi-home-quick-calendar" href="/calendar/2027">ACTIVITY CALENDAR</a>
      </nav>
      <a className="vsi-home-brand" href="/" aria-label="Visionary Students Initiative home"><Image src="/images/VSI LOGO white.png" alt="Visionary Students Initiative" width={300} height={120} priority/></a>
      <div className="vsi-home-address"><address>Plot No. 9173, Ben Bella Road<br/>Peace Embassy, Lusaka</address><div className="vsi-home-legal"><a href="/privacy-policy">Privacy Policy</a><a href="/data-protection">Data Protection Policy</a><a href="/legal-status">Legal Status</a></div></div>
      {active && <div className="vsi-home-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && pinned) closePopup(); }}>
        <section className="vsi-home-modal" role="dialog" aria-modal="true" aria-labelledby="vsi-home-modal-title" style={{"--popup-accent":active.color}}>
          <button className="vsi-home-modal-close" type="button" onClick={closePopup} aria-label="Close popup">×</button>
          <p className="vsi-home-modal-eyebrow">{active.eyebrow}</p>
          <h2 id="vsi-home-modal-title">{active.title}</h2>
          <div className="vsi-home-modal-rule"/>
          <p className="vsi-home-modal-body">{active.body}</p>
          {active.links ? <div className="vsi-home-modal-actions">{active.links.map((link) => <a className="vsi-home-modal-link" href={link.href} key={link.label}>{link.label}</a>)}</div> : active.link && <a className="vsi-home-modal-link" href={active.link}>{active.linkLabel}</a>}
          <div className="vsi-home-modal-social" aria-label="Follow VSI">
            <span>FOLLOW VSI</span>
            <div>{socialLinks.map(([name, href, icon]) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name}><Image src={icon} alt="" width={18} height={18}/></a>)}</div>
          </div>
        </section>
      </div>}
    </section>
    <footer className="vsi-home-mobile-footer" aria-label="VSI contact and legal information">
      <div className="vsi-home-mobile-footer-address">
        <strong>VISIT VSI</strong>
        <address>Plot No. 9173, Ben Bella Road<br/>Peace Embassy, Lusaka</address>
      </div>
      <nav className="vsi-home-mobile-footer-social" aria-label="Follow VSI">
        {socialLinks.map(([name, href, icon]) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name}><Image src={icon} alt="" width={19} height={19}/></a>)}
      </nav>
      <nav className="vsi-home-mobile-footer-legal" aria-label="Legal information">
        <a href="/privacy-policy">Privacy Policy</a>
        <a href="/data-protection">Data Protection</a>
        <a href="/legal-status">Legal Status</a>
      </nav>
      <div className="vsi-home-mobile-footer-copy">© {new Date().getFullYear()} Visionary Students Initiative</div>
    </footer>
  </div>;
}
