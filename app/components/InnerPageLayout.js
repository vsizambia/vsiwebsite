import Image from "next/image";

const navigation = [
  ["WHO WE ARE", "/discover", "#ef7622"],
  ["OUR VISION", "/vision", "#009bd7"],
  ["OUR MISSION", "/mission", "#419b49"],
  ["OUR TARGET AUDIENCE", "/target-audience", "#a7193d"],
  ["SERVICE PILLARS", "/projects", "#527b9b"],
  ["IMPACT & EVIDENCE", "/impact", "#b58b36"],
  ["NEWS", "/news", "#a7193d"],
  ["PARTNERS", "/partners", "#1769aa"],
  ["TEAM", "/team", "#394653"],
];

function NavigationLinks() {
  return navigation.map(([label, href, color]) => (
    <a href={href} key={label} style={{ backgroundColor: color }}>{label}</a>
  ));
}

export default function InnerPageLayout({ children, slides = [] }) {
  return (
    <main className="vsi-inner-page">
      <aside className="vsi-inner-sidebar">
        <a className="vsi-inner-logo" href="/" aria-label="Visionary Students Initiative home">
          <Image src="/images/vsi logo blue text.png" alt="Visionary Students Initiative" width={300} height={120} priority />
        </a>
        <nav className="vsi-inner-nav vsi-inner-nav-desktop" aria-label="Explore VSI">
          <NavigationLinks />
        </nav>
        <details className="vsi-inner-mobile-menu">
          <summary>EXPLORE VSI</summary>
          <nav className="vsi-inner-nav vsi-inner-nav-mobile" aria-label="Explore VSI">
            <NavigationLinks />
          </nav>
        </details>
        <div className="vsi-inner-contact">
          <address>Plot No. 9173, Ben Bella Road<br />Peace Embassy, Lusaka</address>
          <nav className="vsi-inner-legal" aria-label="Legal links">
            <a href="/privacy-policy">Privacy Policy</a>
            <a href="/data-protection">Data Protection Policy</a>
            <a href="/legal-status">Legal Status</a>
          </nav>
        </div>
        <div className="vsi-inner-color-strip" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      </aside>
      <section className="vsi-inner-main">
        <div className="vsi-inner-copy">{children}</div>
        <div className="vsi-inner-slideshow" aria-label="VSI photographs">
          {slides.map((slide, index) => (
            <div className="vsi-inner-slide" key={slide.src} style={{ "--slide-index": index }}>
              <Image src={slide.src} alt={slide.alt} fill sizes="(max-width: 760px) 100vw, 65vw" priority={index === 0} />
            </div>
          ))}
          <div className="vsi-inner-slide-shade" />
        </div>
      </section>
    </main>
  );
}
