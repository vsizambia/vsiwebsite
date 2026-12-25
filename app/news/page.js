"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import InnerPageLayout from "../components/InnerPageLayout";
import "./news-calendar.css";

const dateValue = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

export default function NewsPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/news", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) =>
        setArticles(Array.isArray(data.articles) ? data.articles : [])
      )
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <InnerPageLayout fullWidth>
      <div className="vsi-news-calendar">
        <header className="vsi-news-heading">
          <h1>VSI News</h1>
          <p>
            Published stories, community voices, programme updates and
            announcements from Visionary Students Initiative.
          </p>
          <a
            className="vsi-news-latest"
            href="https://web.facebook.com/vsizambia"
            target="_blank"
            rel="noopener noreferrer"
          >
            MOST RECENT STORY
          </a>
        </header>

        {loading ? (
          <div className="vsi-news-loading">Loading published articles...</div>
        ) : articles.length === 0 ? (
          <div className="vsi-news-empty">
            <h2>No published articles yet.</h2>
            <p>New stories will appear here once they are published by VSI.</p>
          </div>
        ) : (
          <>
            <section className="vsi-news-cards" aria-label="Published VSI news articles">
              {articles.map((article) => (
                <article className="vsi-news-card" key={article.id}>
                  <a
                    href={`/news/${article.slug}`}
                    aria-label={`Read ${article.title}`}
                  >
                    <div className="vsi-news-image">
                      {article.featured_image ? (
                        <Image
                          src={article.featured_image}
                          alt={article.title}
                          fill
                          sizes="(max-width: 760px) 100vw, (max-width: 1050px) 50vw, 33vw"
                        />
                      ) : null}
                    </div>
                  </a>
                  <div className="vsi-news-copy">
                    {article.category ? (
                      <p className="vsi-news-category">{article.category}</p>
                    ) : null}
                    <h2>
                      <a href={`/news/${article.slug}`}>{article.title}</a>
                    </h2>
                    <p className="vsi-news-date">{dateValue(article.published_at)}</p>
                    {article.excerpt ? (
                      <p className="vsi-news-excerpt">{article.excerpt}</p>
                    ) : null}
                    <a className="vsi-news-read" href={`/news/${article.slug}`}>
                      Read article
                    </a>
                  </div>
                </article>
              ))}
            </section>
          </>
        )}
      </div>
    </InnerPageLayout>
  );
}
