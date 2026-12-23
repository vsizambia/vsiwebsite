"use client";
import { useEffect, useState } from "react";
const navigation = [
{label:"WHO WE ARE",color:"#ef7622",title:"Who We Are",eyebrow:"VISIONARY STUDENTS INITIATIVE",body:"We are a youth-focused organisation working to empower students and young people to participate meaningfully in Zambia’s development. We promote policies and initiatives that give young people the knowledge, voice, skills and opportunities to shape their future.",link:"/discover",linkLabel:"Learn more about us"},
{label:"OUR VISION",color:"#009bd7",title:"Our Vision",eyebrow:"OUR ASPIRATION",body:"A Zambia where every student is empowered to lead, influence public policy, and contribute meaningfully to inclusive and sustainable national development.",link:"/vision",linkLabel:"Explore our vision"},
{label:"OUR MISSION",color:"#419b49",title:"Our Mission",eyebrow:"OUR PURPOSE",body:"To empower students through advocacy, leadership development, research, innovation, and community engagement so they can shape public policy, strengthen democratic governance, and drive sustainable development.",link:"/mission",linkLabel:"Explore our mission"},
{label:"OUR TARGET AUDIENCE",color:"#a7193d",title:"Our Target Audience",eyebrow:"WHO WE SERVE",body:"Students from all walks of life, out-of-school youth, the aged, and the general public.",link:"/target-audience",linkLabel:"Explore our target audience"},
{label:"OUR PROGRAMMES",color:"#079ed0",title:"Our Programmes",eyebrow:"HOW WE WORK",body:"Our programmes translate VSI’s commitment to student leadership and sustainable national development into practical action. Through initiatives in education and support for vulnerable children, environmental protection, mental health and suicide prevention, substance-use prevention, civic education and national values, and financial integrity, we work with students, young people, communities and institutional partners to promote wellbeing, responsible citizenship, inclusion and meaningful participation in Zambia’s development.",links:[{label:"Explore our work",href:"/projects"},{label:"View 2027 calendar",href:"/calendar/2027"}]},
{label:"IMPACT & EVIDENCE",color:"#f5b82e",title:"Impact & Evidence",eyebrow:"RESULTS AND LEARNING",body:"Explore the programmes, activities and community outcomes that demonstrate VSI’s work, and the evidence behind our efforts.",link:"/impact",linkLabel:"View impact & evidence"},
{label:"NEWS",color:"#a7193d",title:"News",eyebrow:"LATEST UPDATES",body:"Read updates, announcements and stories from Visionary Students Initiative.",link:"/news",linkLabel:"Visit VSI News"},
{label:"PARTNERS",color:"#079ed0",title:"Partners",eyebrow:"WORKING TOGETHER",body:"We value collaboration with public institutions, civil society, development partners, communities and the media in advancing our shared development goals.",link:"/partners",linkLabel:"List of VSI Partners"},
{label:"TEAM",color:"#a7193d",title:"Team",eyebrow:"THE PEOPLE BEHIND THE WORK",body:"Our work is advanced by a network of young leaders, volunteers and collaborators committed to student participation and community development.",links:[{label:"Core Team & Volunteers",href:"/team"},{label:"Join the Team",href:"/volunteer/apply"}]}
];
export default function InnerPageNavigation(){
const [active,setActive]=useState(null);const [pinned,setPinned]=useState(false);
const closePopup=()=>{setActive(null);setPinned(false)};
const clickItem=item=>{setActive(item);setPinned(true)};
useEffect(()=>{if(!active)return;const onKeyDown=e=>{if(e.key==="Escape")closePopup()};window.addEventListener("keydown",onKeyDown);return()=>window.removeEventListener("keydown",onKeyDown)},[active]);
const buttons=()=>navigation.map(item=><button key={item.label} type="button" style={{backgroundColor:item.color}} onClick={()=>clickItem(item)} aria-haspopup="dialog" aria-expanded={active?.label===item.label}>{item.label}</button>);
return <>
<nav className="vsi-inner-nav vsi-inner-nav-desktop" aria-label="Explore VSI">{buttons()}</nav>
<details className="vsi-inner-mobile-menu"><summary>EXPLORE VSI</summary><nav className="vsi-inner-nav vsi-inner-nav-mobile" aria-label="Explore VSI">{buttons()}</nav></details>
{active&&<div className="vsi-inner-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget&&pinned)closePopup()}}>
<section className="vsi-inner-modal" role="dialog" aria-modal="true" aria-labelledby="vsi-inner-modal-title" style={{"--popup-accent":active.color}}>
<button className="vsi-inner-modal-close" type="button" onClick={closePopup} aria-label="Close popup">×</button>
<p className="vsi-inner-modal-eyebrow">{active.eyebrow}</p><h2 id="vsi-inner-modal-title">{active.title}</h2><div className="vsi-inner-modal-rule"/>
<p className="vsi-inner-modal-body">{active.body}</p>
{active.links?<div className="vsi-inner-modal-actions">{active.links.map(link=><a className="vsi-inner-modal-link" href={link.href} key={link.label}>{link.label}</a>)}</div>:active.link&&<a className="vsi-inner-modal-link" href={active.link}>{active.linkLabel}</a>}
</section></div>}
</>;
}
