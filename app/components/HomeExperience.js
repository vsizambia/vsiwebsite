"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const heroSlides = [
  { src: "/images/_MG_3787.jpg", alt: "VSI youth and community engagement" },
  { src: "/images/vsi volunteers 1.jpg", alt: "VSI volunteers working together" },
  { src: "/images/cleaning programme2.jpg", alt: "Young people participating in environmental cleaning action" },
  { src: "/images/vsi volunteers charity work.jpg", alt: "VSI volunteers supporting community action" },
];

const sections = [
  {
    id: "who-we-are",
    cardTitle: "Who We Are",
    cardDescription: "To empower students to become active citizens and ethical leaders who influence public policy and contribute to Zambia’s sustainable and inclusive development.",
    description: "We promote policies and initiatives that give young people the knowledge, voice, skills and opportunities to participate meaningfully in Zambia’s future.",
    alt: "Students participating in a civic engagement activity",
    learnMore: "/discover",
  },
  {
    id: "vsi-in-action",
    cardTitle: "Our Vision",
    cardDescription: "A Zambia where every student is empowered to lead, influence public policy, and contribute meaningfully to inclusive and sustainable national development.",
    description: "From school-based initiatives to community engagement, we create opportunities for young people to learn, lead and make a practical difference.",
    alt: "VSI volunteers taking part in a community activity",
    learnMore: "/projects",
  },
  {
    id: "impact",
    cardTitle: "Our Mission",
    cardDescription: "To empower students through advocacy, leadership development, research, innovation, and community engagement so they can shape public policy, strengthen democratic governance, and drive sustainable development.",
    description: "Explore VSI projects, the people they reach and the lessons that help strengthen youth participation and community-led change.",
    alt: "VSI research and advocacy work",
    learnMore: "/impact",
  },
  {
    id: "community-voices",
    cardTitle: "Our Beneficiaries",
    cardDescription: "Students from all walks of life, out-of-school youth, the aged, and the general public.",
    description: "Discover stories, perspectives and updates from students, volunteers and communities working towards a more inclusive future.",
    alt: "Young people participating in community action",
    learnMore: "/news",
  },
  {
    id: "volunteer",
    cardTitle: "Volunteer with VSI",
    cardDescription: "Be part of the change. Make a difference.",
    description: "Join a community of young people and supporters contributing their time, energy and skills to youth-led change across Zambia.",
    alt: "VSI volunteers working together",
    learnMore: "/volunteer",
  },
];

export default function HomeExperience() {
  const [activeId, setActiveId] = useState("who-we-are");
  const [activeSlide, setActiveSlide] = useState(0);
  const active = sections.find((item) => item.id === activeId) || sections[0];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="home-experience">
      <section className="hero home-hero" aria-label={active.cardTitle}>
        <div className="hero-image home-hero-slideshow" aria-hidden="true">
          {heroSlides.map((slide, index) => (
            <div className={`home-hero-slide ${activeSlide === index ? "is-active" : ""} ${index === 1 ? "is-subject-focus" : ""}`} key={slide.src}>
              {index === 1 && (
                <Image
                  src={slide.src}
                  alt=""
                  aria-hidden="true"
                  fill
                  priority={false}
                  sizes="100vw"
                  className="home-hero-slide-blur"
                />
              )}
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                priority={index === 0}
                sizes="100vw"
                className={index === 1 ? "home-hero-slide-subjects" : ""}
              />
            </div>
          ))}
        </div>
        <div className="hero-overlay" />
        <div className="section-shell hero-content home-hero-content">
          {active.eyebrow && <p className="kicker light">{active.eyebrow}</p>}
          {active.title && <h1>{active.title}</h1>}
          <p className="home-hero-description">{active.description}</p>
          <div className="hero-actions home-hero-actions">
            <a className="button button-yellow" href={active.learnMore}>Learn More</a>
            <a className="button button-primary" href="/volunteer">Volunteer with VSI</a>
            <a className="button button-news" href="/news">VSI News</a>
            <a className="button button-yellow" href="/generosity">Donate</a>
          </div>
        </div>
      </section>

      <nav className="home-section-cards" aria-label="Explore VSI sections">
        {sections.map((section) => (
          <button
            type="button"
            className={`home-section-card ${activeId === section.id ? "is-active" : ""}`}
            key={section.id}
            onClick={() => {
              setActiveId(section.id);
              if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            aria-pressed={activeId === section.id}
            aria-label={`Show ${section.cardTitle} hero`}
          >
            <span className="home-section-card-copy">
              <span className="home-section-card-title">{section.cardTitle}</span>
              <span className="home-section-card-description">{section.cardDescription}</span>
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}
