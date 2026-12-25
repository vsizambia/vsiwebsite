import Image from "next/image";
import InnerPageNavigation from "./InnerPageNavigation";
const socialLinks=[["Facebook","https://web.facebook.com/vsizambia","/icons/facebook.svg"],["Instagram","https://www.instagram.com/vsizambia","/icons/instagram.svg"],["YouTube","https://www.youtube.com/@vsizambia","/icons/youtube.svg"],["LinkedIn","https://www.linkedin.com/in/visionary-students-initiative-vsi-0a4472382/","/icons/linkedin.svg"]];
export default function InnerPageLayout({ children, slides = [], fullWidth = false, slideshowContent = null, bottomContent = null }) {
return <main className="vsi-inner-page"><aside className="vsi-inner-sidebar">
<a className="vsi-inner-logo" href="/" aria-label="Visionary Students Initiative home"><Image src="/images/vsi logo blue text.png" alt="Visionary Students Initiative" width={300} height={120} priority /></a>
<InnerPageNavigation />
<div className="vsi-inner-contact"><address>Plot No. 9173, Ben Bella Road<br />Peace Embassy, Lusaka</address><nav className="vsi-inner-legal" aria-label="Legal links"><a href="/privacy-policy">Privacy Policy</a><a href="/data-protection">Data Protection Policy</a><a href="/legal-status">Legal Status</a></nav><nav className="vsi-inner-social" aria-label="Connect with VSI">{socialLinks.map(([label,href,icon])=><a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`VSI on ${label}`}><Image src={icon} alt="" width={17} height={17}/></a>)}</nav></div>
<div className="vsi-inner-color-strip" aria-hidden="true"><i /><i /><i /><i /><i /></div>
</aside>{fullWidth ? <section className="vsi-inner-main vsi-inner-main-full"><div className="vsi-inner-dashboard-content">{children}</div></section> : <section className="vsi-inner-main"><div className="vsi-inner-copy">{children}</div><div className="vsi-inner-slideshow" aria-label="VSI photographs">
{slideshowContent || slides.map((slide,index)=><div className="vsi-inner-slide" key={slide.src} style={{"--slide-index":index}}><Image src={slide.src} alt={slide.alt} fill sizes="(max-width: 760px) 100vw, 65vw" priority={index===0}/></div>)}
<div className="vsi-inner-slide-shade" /></div>{bottomContent}</section>}</main>;
}
