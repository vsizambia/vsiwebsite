import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SITE_ORIGIN = "https://www.vsizambia.org";
const ALLOWED_HOSTS = new Set(["www.vsizambia.org", "vsizambia.org"]);
const MAX_REQUEST_BYTES = 4 * 1024;
const MAX_PAGE_BYTES = 600 * 1024;
const PAGE_TIMEOUT_MS = 4000;

// Deliberately curated: the assistant can retrieve only published, public VSI pages.
// Never accept a URL, path, hostname, or database selector from a visitor.
const PUBLIC_PAGES = [
  { path: "/", title: "VSI Homepage" },
  { path: "/discover", title: "About VSI" },
  { path: "/programmes", title: "VSI Programmes" },
  { path: "/partners", title: "VSI Partners" },
  { path: "/team", title: "VSI Team" },
  { path: "/volunteer", title: "Volunteering with VSI" },
  { path: "/calendar/2027", title: "VSI Activity Calendar 2027" },
  { path: "/elearning", title: "VSI Training and E-learning" },
  { path: "/news", title: "VSI News and Updates" },
  { path: "/events", title: "VSI Events" },
  { path: "/target-audience", title: "VSI Target Audience" },
  { path: "/impact", title: "VSI Impact and Evidence" },
  { path: "/generosity", title: "VSI Generosity and Giving" },
  { path: "/recruitment", title: "VSI Recruitment and Opportunities" },
  { path: "/data-protection", title: "VSI Data Protection and Legal Framework" },
  { path: "/data-rights", title: "VSI Data Rights" },
  { path: "/privacy-policy", title: "VSI Privacy Policy" },
];

// Fixed public JSON feeds only. These endpoints return published/approved public
// content; applicant, volunteer, administrator and safeguarding APIs are excluded.
const PUBLIC_DATA_ENDPOINTS = {
  news: "/api/news",
  events: "/api/events",
  calendar: "/api/calendar/2027?from=2027-01-01&to=2027-12-31",
  opportunities: "/api/recruitment/opportunities",
};

const STOP_WORDS = new Set([
  "who", "what", "where", "when", "why", "how", "are", "the", "and", "for",
  "with", "from", "does", "did", "can", "could", "would", "should", "tell",
  "me", "about", "please", "you", "your", "our", "their", "they", "this",
  "that", "these", "those", "have", "has", "was", "were", "is", "of", "to",
  "in", "on", "at", "a", "an", "be", "we", "vsi",
]);

function jsonError(message, status) {
  return NextResponse.json({ error: message }, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

async function readLimitedBody(request) {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_REQUEST_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, total).toString("utf8");
}

function decodeHtml(value) {
  const named = {
    amp: "&", nbsp: " ", quot: '"', apos: "'", lt: "<", gt: ">",
    rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–",
    mdash: "—", bull: "•", copy: "©", reg: "®",
  };
  return value
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
      if (entity[0] === "#") {
        const hex = entity[1]?.toLowerCase() === "x";
        const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
        return Number.isFinite(code) && code > 0 && code <= 0x10ffff
          ? String.fromCodePoint(code)
          : " ";
      }
      return named[entity.toLowerCase()] ?? " ";
    })
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ");
}

function htmlToSegments(html) {
  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|iframe|form|nav|footer|header)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<(br|\/p|\/li|\/h[1-6]|\/tr|\/section|\/article|\/div|\/td|\/th)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  return decodeHtml(cleaned)
    .split(/[\n\r]+/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter((part) => part.length >= 24 && part.length <= 900)
    .filter((part) => !/^\s*(menu|skip to content|copyright|all rights reserved)\b/i.test(part));
}


function htmlFragmentToText(fragment) {
  const text = fragment
    .replace(/<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return decodeHtml(text).replace(/\s+/g, " ").trim();
}

function extractPartnerRegister(html) {
  const tables = [...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)];
  const table = tables.find((match) =>
    /vsi-partners-table/i.test(match[0]) ||
    (/STATE ACTORS/i.test(match[1]) && /NON-STATE ACTORS/i.test(match[1]))
  )?.[1];
  if (!table) return [];

  const groups = [];
  let current = null;
  for (const [, row] of table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const headerCells = [...row.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)]
      .map((match) => htmlFragmentToText(match[1]));
    const groupLabel = headerCells.join(" ").trim();
    if (/^(state actors|non-state actors)$/i.test(groupLabel)) {
      current = { label: groupLabel, names: [] };
      groups.push(current);
      continue;
    }
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)]
      .map((match) => htmlFragmentToText(match[1]));
    if (cells.length >= 2 && cells[0] && current) {
      const support = cells[1] ? " — Support: " + cells[1] : "";
      const commencement = cells[2] ? " — Commencement: " + cells[2] : "";
      current.names.push(cells[0] + support + commencement);
    }
  }
  return groups.filter((group) => group.names.length);
}

async function readHtmlResponse(response) {
  if (!response.ok) return null;
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("text/html")) return null;
  const declaredLength = Number(response.headers.get("content-length") || 0);
  if (declaredLength > MAX_PAGE_BYTES) return null;

  const reader = response.body?.getReader();
  if (!reader) return null;
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_PAGE_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, total).toString("utf8");
}

async function fetchPublicPage(page) {
  try {
    const sourceUrl = new URL(page.path, SITE_ORIGIN);
    let response = await fetch(sourceUrl, {
      method: "GET",
      headers: { Accept: "text/html" },
      redirect: "manual",
      signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
      next: { revalidate: 300 },
    });

    // Permit at most one same-page redirect, and only to VSI's two official hosts.
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) return null;
      const destination = new URL(location, sourceUrl);
      if (
        destination.protocol !== "https:" ||
        !ALLOWED_HOSTS.has(destination.hostname) ||
        destination.pathname !== page.path ||
        destination.search
      ) return null;
      response = await fetch(destination, {
        method: "GET",
        headers: { Accept: "text/html" },
        redirect: "error",
        signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
        next: { revalidate: 300 },
      });
    }

    const html = await readHtmlResponse(response);
    if (!html) return null;
    const finalUrl = new URL(response.url || sourceUrl);
    if (finalUrl.protocol !== "https:" || !ALLOWED_HOSTS.has(finalUrl.hostname)) return null;
    return {
      ...page,
      url: sourceUrl.toString(),
      segments: htmlToSegments(html),
      partnerGroups: page.path === "/partners" ? extractPartnerRegister(html) : [],
    };
  } catch {
    return null;
  }
}

async function fetchPublicJson(endpoint) {
  if (!Object.values(PUBLIC_DATA_ENDPOINTS).includes(endpoint)) return null;
  try {
    const sourceUrl = new URL(endpoint, SITE_ORIGIN);
    if (sourceUrl.protocol !== "https:" || !ALLOWED_HOSTS.has(sourceUrl.hostname)) return null;
    const response = await fetch(sourceUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok || !(response.headers.get("content-type") || "").toLowerCase().includes("application/json")) return null;
    const declaredLength = Number(response.headers.get("content-length") || 0);
    if (declaredLength > MAX_PAGE_BYTES) return null;
    const body = await response.text();
    if (Buffer.byteLength(body, "utf8") > MAX_PAGE_BYTES) return null;
    return JSON.parse(body);
  } catch {
    return null;
  }
}

function publicFeedAnswer(question, feeds) {
  const q = question.toLowerCase();
  if (/news|article|story|latest update|announcement/i.test(q) && feeds.news) {
    const articles = Array.isArray(feeds.news.articles) ? feeds.news.articles : [];
    if (!articles.length) return "There are no published VSI news articles available at the moment. New stories will appear on https://www.vsizambia.org/news.";
    const lines = articles.slice(0, 5).map((item) =>
      `• ${item.title}${item.published_at ? ` — ${new Date(item.published_at).toLocaleDateString("en-ZM", { day: "numeric", month: "long", year: "numeric" })}` : ""}${item.excerpt ? `\n  ${String(item.excerpt).slice(0, 320)}` : ""}\n  https://www.vsizambia.org/news/${item.slug}`
    );
    return `Here are the latest published VSI stories:\n\n${lines.join("\n\n")}\n\nBrowse all published news: https://www.vsizambia.org/news.`;
  }

  if (/upcoming event|events|conference|workshop|dialogue|seminar/i.test(q) && feeds.events) {
    const events = Array.isArray(feeds.events.events) ? feeds.events.events : [];
    if (!events.length) return "There are no upcoming published VSI events listed at the moment. Please check https://www.vsizambia.org/events for new announcements.";
    const lines = events.slice(0, 6).map((item) =>
      `• ${item.title} — ${item.event_date ? new Date(String(item.event_date).slice(0, 10) + "T00:00:00").toLocaleDateString("en-ZM", { day: "numeric", month: "long", year: "numeric" }) : "Date to be confirmed"}${item.venue || item.location ? ` · ${item.venue || item.location}` : ""}${item.summary ? `\n  ${String(item.summary).slice(0, 260)}` : ""}\n  https://www.vsizambia.org/events/${item.slug}`
    );
    return `These are the upcoming VSI events currently published on the website:\n\n${lines.join("\n\n")}\n\nSee event details: https://www.vsizambia.org/events.`;
  }

  if (/calendar|2027 activit|scheduled activit|activities.*2027|what.*happening in 2027/i.test(q) && feeds.calendar) {
    const events = Array.isArray(feeds.calendar.events) ? feeds.calendar.events : [];
    if (!events.length) return "The public 2027 activity calendar does not currently show any approved activities for that period. Check https://www.vsizambia.org/calendar/2027 for updates.";
    const lines = events.slice(0, 8).map((item) =>
      `• ${item.public_title} — ${item.start_date ? new Date(String(item.start_date).slice(0, 10) + "T00:00:00").toLocaleDateString("en-ZM", { day: "numeric", month: "long", year: "numeric" }) : "Date to be confirmed"} · ${item.programme || "VSI activity"}${item.public_venue || item.public_location ? ` · ${item.public_venue || item.public_location}` : ""}${item.public_summary ? `\n  ${String(item.public_summary).slice(0, 240)}` : ""}`
    );
    return `Here are activities currently approved for public display in VSI’s 2027 calendar:\n\n${lines.join("\n\n")}\n\nView and filter the full calendar: https://www.vsizambia.org/calendar/2027.`;
  }

  if (/recruit|vacan|job|career|employment|consultant|internship|intern|opportunit/i.test(q) && feeds.opportunities) {
    const opportunities = Array.isArray(feeds.opportunities.opportunities) ? feeds.opportunities.opportunities : [];
    if (!opportunities.length) return "There are no currently published active VSI recruitment opportunities listed. Please revisit https://www.vsizambia.org/recruitment for new vacancies, consultancy assignments, project roles and volunteer opportunities.";
    const lines = opportunities.slice(0, 8).map((item) =>
      `• ${item.title} — ${item.opportunity_type || "Opportunity"}${item.department ? ` · ${item.department}` : ""}${item.duty_station ? ` · ${item.duty_station}` : ""}${item.closing_date ? ` · Closes ${new Date(String(item.closing_date).slice(0, 10) + "T00:00:00").toLocaleDateString("en-ZM", { day: "numeric", month: "long", year: "numeric" })}` : ""}${item.description ? `\n  ${String(item.description).slice(0, 260)}` : ""}`
    );
    return `These are the published VSI opportunities currently open for applications:\n\n${lines.join("\n\n")}\n\nRead requirements and apply through: https://www.vsizambia.org/recruitment.`;
  }
  return "";
}

function termsFor(question) {
  return [...new Set(
    (question.toLowerCase().match(/[a-z0-9]{3,}/g) || [])
      .filter((word) => !STOP_WORDS.has(word)),
  )].slice(0, 12);
}

function pagePriority(path, question) {
  const q = question.toLowerCase();
  const rules = [
    ["/partners", /partner|collaborat|stakeholder|institutional relationship/],
    ["/programmes", /program|project|pillar|ovc|mental|suicide|environment|clean.?green|substance|drug|civic|national values|financial crime|money laundering|terrorist financ/],
    ["/discover", /vision|mission|objective|purpose|about|what is vsi|who is vsi|who are you|what do you do|membership|member|join vsi|core value|principle|what.*stand for|full name|full form|meaning of vsi/],
    ["/team", /team|staff|secretariat|founder|director|leadership|who leads/],
    ["/volunteer", /volunteer|volunteering|eligib|duties|responsibilit|code of conduct/],
    ["/recruitment", /recruit|vacan|job|career|employment|consultant|opportunit|intern|apply for a job/],
    ["/target-audience", /target|audience|beneficiar|who.*serve|who.*work with|who.*help|who.*benefit|where.*work|where.*operate|across zambia/],
    ["/impact", /impact|evidence|results|reach|beneficiar|sdg|agenda 2063/],
    ["/generosity", /donat|donation|give|giving|generosity|pledge|contribut.*item|support vsi|help vsi/],
    ["/calendar/2027", /calendar|schedule|activity date|activit|2027 activit|when.*activit/],
    ["/elearning", /training|learn|course|module|e-learning|elearning|orientation/],
    ["/news", /news|article|story|announcement|update/],
    ["/events", /event|conference|workshop|dialogue|upcoming/],
    ["/data-protection", /legal status|registered|registration|ngo|privacy|data protect|personal data|law/],
    ["/data-rights", /access my data|correct.*data|delete.*data|withdraw.*consent|data rights/],
    ["/privacy-policy", /privacy|cookies|personal information/],
  ];
  return rules.reduce((score, [candidate, pattern]) => score + (candidate === path && pattern.test(q) ? 12 : 0), 0);
}

function pagesForQuestion(question) {
  const matched = PUBLIC_PAGES.filter((page) => pagePriority(page.path, question) > 0);
  // Fall back to the full public allowlist for questions that do not match a
  // known topic, so unusual but answerable questions are still searchable.
  return matched.length ? matched : PUBLIC_PAGES;
}

function findRelevantContent(question, pages) {
  const terms = termsFor(question);
  const normalizedQuestion = question.toLowerCase();
  const partnerPage = pages.find((page) => page?.path === "/partners");

  if (partnerPage && /partner|partnership|collaborat|stakeholder/i.test(normalizedQuestion)) {
    if (partnerPage.partnerGroups?.length) {
      const register = partnerPage.partnerGroups
        .map((group) => `${group.label.toUpperCase()}\n${group.names.map((name) => `• ${name}`).join("\n")}`)
        .join("\n\n");
      return [{
        title: partnerPage.title,
        url: partnerPage.url,
        text: `VSI’s published partnership register groups its partners as follows:\n\n${register}\n\nThe register also describes each partner’s type of support and partnership commencement date.`,
        score: 100,
      }];
    }
  }

  if (!terms.length && !pages.some((page) => page && pagePriority(page.path, question))) return [];
  const ranked = [];
  for (const page of pages.filter(Boolean)) {
    const sourceSegments = page.path === "/partners" && page.partnerGroups?.length
      ? page.partnerGroups.flatMap((group) => group.names)
      : page.segments;
    const hint = pagePriority(page.path, question);
    for (const segment of sourceSegments) {
      const lower = segment.toLowerCase();
      const hits = terms.reduce((count, term) => count + (lower.includes(term) ? 1 : 0), 0);
      if (!hits && !hint) continue;
      ranked.push({ title: page.title, url: page.url, text: segment, score: hits * 3 + hint });
    }
  }

  const unique = new Map();
  for (const item of ranked.sort((a, b) => b.score - a.score)) {
    const key = item.url + "|" + item.text.slice(0, 120);
    if (!unique.has(key)) unique.set(key, item);
  }
  return [...unique.values()].slice(0, 5);
}

async function answerQuestion(question) {
  const normalized = question.toLowerCase();
  const asksAboutJoining = /volunteer|volunteering|membership|member|eligib|join|apply to/i.test(normalized);
  const ageMatch = normalized.match(/\b(?:i am|i'm|im|am|aged|age is|age of|at age|at|my (?:child|son|daughter) is)\s*(\d{1,2})\b/) || normalized.match(/\b(\d{1,2})\s*(?:years? old|yrs? old)\b/);
  const statedAge = ageMatch ? Number(ageMatch[1]) : null;

  if (asksAboutJoining && statedAge !== null && statedAge < 18) {
    return `Thank you for your interest in VSI! Our membership and volunteer eligibility requirements start at 18 years old. Because you are ${statedAge}, you are not yet eligible to apply for VSI membership or become a VSI volunteer. Please do not submit an application or share personal details here. You can learn about VSI’s work with students and communities with a parent, guardian or teacher.\n\nWhen you are 18 or older and living in Zambia, you can review the requirements here: https://www.vsizambia.org/volunteer and https://www.vsizambia.org/discover.`;
  }

  if (/volunteer|volunteering|volunteer application|eligib/i.test(normalized)) {
    return "To be eligible to apply as a VSI volunteer, you must be at least 18 years old on the date of application and currently reside in the Republic of Zambia. This requirement applies regardless of nationality. Applicants must also demonstrate integrity, reliability, respect, teamwork and commitment to VSI’s mission. Applications are assessed against programme and role requirements; meeting the minimum criteria does not guarantee selection.\n\nRead the full Eligibility and Selection Criteria: https://www.vsizambia.org/volunteer.";
  }

  if (/membership|become a member|join vsi/i.test(normalized)) {
    return "VSI membership is open to individuals who are at least 18 years old and currently reside in the Republic of Zambia, as well as eligible institutions based or operating in Zambia. Membership is voluntary and subject to VSI’s membership procedures.\n\nLearn more: https://www.vsizambia.org/discover.";
  }

  if (/contact|phone number|telephone|email address|where.*located|address|how.*reach/i.test(normalized)) {
    return "You can contact Visionary Students Initiative (VSI) through the Secretariat:\n\nEmail: vsizambia@gmail.com\nTelephone / WhatsApp: +260 968 623 786\nOffice: Plot No. 9173, Ben Bella Road, Peace Embassy, Lusaka, Zambia.\n\nWebsite: https://www.vsizambia.org";
  }

  if (/facebook|instagram|youtube|linkedin|social media|social pages/i.test(normalized)) {
    return "You can follow VSI through its official public channels:\n\nFacebook: https://web.facebook.com/vsizambia\nInstagram: https://www.instagram.com/vsizambia\nYouTube: https://www.youtube.com/@vsizambia\nLinkedIn: https://www.linkedin.com/in/visionary-students-initiative-vsi-0a4472382/";
  }

  if (/volunteer.*(record|profile|id|hours|application status)|application status|my application|my volunteer|volunteer database|list of volunteers|volunteer personal/i.test(normalized)) {
    return "I can explain VSI’s public volunteering requirements and processes, but I cannot access or disclose volunteer profiles, application status, volunteer IDs, personal details, service records or internal databases. Please use the official volunteer portal or contact the Secretariat for account-specific assistance: https://www.vsizambia.org/volunteer";
  }

  if (/recruitment.*(application|status)|my recruitment application|candidate list|applicant list|shortlist|interview result/i.test(normalized)) {
    return "I can share publicly advertised VSI opportunities and general recruitment guidance, but I cannot access or disclose candidate applications, shortlist decisions, interview records or recruitment dashboard information. Visit https://www.vsizambia.org/recruitment for published opportunities or contact vsizambia@gmail.com.";
  }

  const feedRequests = [];
  if (/news|article|story|latest update|announcement/i.test(normalized)) feedRequests.push(["news", PUBLIC_DATA_ENDPOINTS.news]);
  if (/upcoming event|events|conference|workshop|dialogue|seminar/i.test(normalized)) feedRequests.push(["events", PUBLIC_DATA_ENDPOINTS.events]);
  if (/calendar|2027 activit|scheduled activit|activities.*2027|what.*happening in 2027/i.test(normalized)) feedRequests.push(["calendar", PUBLIC_DATA_ENDPOINTS.calendar]);
  if (/recruit|vacan|job|career|employment|consultant|internship|intern|opportunit/i.test(normalized)) feedRequests.push(["opportunities", PUBLIC_DATA_ENDPOINTS.opportunities]);
  const [pages, ...feedValues] = await Promise.all([
    Promise.all(pagesForQuestion(question).map(fetchPublicPage)),
    ...feedRequests.map(([, endpoint]) => fetchPublicJson(endpoint)),
  ]);
  const feeds = Object.fromEntries(feedRequests.map(([key], index) => [key, feedValues[index]]));
  const liveFeedReply = publicFeedAnswer(question, feeds);
  if (liveFeedReply) return liveFeedReply;
  const results = findRelevantContent(question, pages);
  if (!results.length) {
    return "I couldn’t find a sufficiently relevant answer in the VSI public pages currently available to me. Please check https://www.vsizambia.org or contact the secretariat at vsizambia@gmail.com.";
  }

  const lines = results.map((item) => `${item.title}\n${item.text}\nSource: ${item.url}`);
  return `Here is the most relevant information from VSI’s published website:\n\n${lines.join("\n\n")}\n\nRead more on the linked source page.`;
}

export async function POST(request) {
  try {
    const host = (request.headers.get("host") || "").toLowerCase().split(":")[0];
    const vercelHost = (process.env.VERCEL_URL || "").toLowerCase().split(":")[0];
    const allowedHosts = new Set([...ALLOWED_HOSTS, ...(vercelHost ? [vercelHost] : [])]);
    if (!host || !allowedHosts.has(host)) {
      return jsonError("Request not allowed.", 403);
    }

    // The browser chat uses same-origin POST requests, which include Origin.
    // Reject absent Origin as well as malformed or cross-origin requests.
    const origin = request.headers.get("origin");
    if (!origin) return jsonError("Request not allowed.", 403);
    let parsedOrigin;
    try {
      parsedOrigin = new URL(origin);
    } catch {
      return jsonError("Request not allowed.", 403);
    }
    if (
      parsedOrigin.protocol !== "https:" ||
      parsedOrigin.host.toLowerCase() !== host ||
      !allowedHosts.has(parsedOrigin.hostname.toLowerCase())
    ) return jsonError("Request not allowed.", 403);

    if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
      return jsonError("Unsupported request format.", 415);
    }
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MAX_REQUEST_BYTES) {
      return jsonError("Please send a shorter question.", 413);
    }

    const rawBody = await readLimitedBody(request);
    if (rawBody === null) return jsonError("Please send a shorter question.", 413);

    let body;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return jsonError("Invalid request.", 400);
    }
    if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some((key) => key !== "question")) {
      return jsonError("Invalid request.", 400);
    }

    const question = typeof body.question === "string" ? body.question.trim() : "";
    if (!question || question.length > 1200) {
      return jsonError("Please enter a question of up to 1,200 characters.", 400);
    }

    const reply = await answerQuestion(question);
    return NextResponse.json({ reply }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return jsonError("The assistant is temporarily unavailable. Please try again shortly.", 500);
  }
}
