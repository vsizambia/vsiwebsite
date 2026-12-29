# VSI Hosting and Data-Flow Assessment

**Assessment date:** 29 December 2026  
**Scope:** Production VSI website and operational database  
**Classification:** Internal — governance and compliance  
**Status:** Initial technical evidence review; management/DPO and legal validation required.

## Executive finding

VSI's production technical architecture currently processes and stores personal information outside Zambia:

- Neon PostgreSQL: AWS London (\`eu-west-2\`).
- Vercel application functions: Washington, D.C. (\`iad1\`).
- Vercel Blob private volunteer-photo store: Cape Town (\`cpt1\`).
- Vercel Blob public news/media store: Cape Town (\`cpt1\`).

The Neon production database contains volunteer, recruitment, event, finance, Generosity, data-protection and safeguarding tables. The safeguarding records include allegations and casework notes, making this a particularly high-risk category. The current technical review found logical access separation, but all these database tables remain within the same Neon production project/database and offshore region.

This is a **critical data-location and cross-border processing issue** requiring written guidance from the Data Protection Commissioner and a Zambia-based architecture plan. The DPC registration application is already submitted according to VSI; payment is pending. Registration payment and certificate issuance are separate from the outstanding hosting/transfer assessment.

## 1. Verified production locations

| Resource | Production configuration | Region | Country |
|---|---|---|---|
| Neon project — Official VSI Website | PostgreSQL project region \`aws-eu-west-2\` | London | United Kingdom |
| Vercel project — vsiwebsite | Default serverless function region \`iad1\` | Washington, D.C. | United States |
| Vercel Blob — vsi-volunteer-photos | Private store; 194 objects in store metadata | \`cpt1\` | South Africa |
| Vercel Blob — vsi-news-media | Public store; 14 objects in store metadata | \`cpt1\` | South Africa |

Vercel documentation identifies \`cpt1\` as Cape Town, South Africa and \`iad1\` as Washington, D.C., USA. Neon project metadata identifies the database region as AWS \`eu-west-2\`, London.

Vercel Blob stores are region-specific, but Vercel documents that its CDN caches and delivers files globally. The physical store region therefore does not describe every location from which a file may be served or cached.

## 2. Main data flows

### A. Volunteer applications
Browser form → Vercel API function (\`iad1\`) → Neon volunteer application table (London). Profile photograph → private Vercel Blob store (Cape Town). Email verification → Resend (region not verified).

Fields include identity and contact details, date of birth, nationality, gender, faith, location, education, skills, references, emergency contact, criminal-conviction declaration/details, disability information/certificate, profile photo and consent records.

### B. Recruitment
Applicant browser → Vercel API function (\`iad1\`) → Neon recruitment application and verification tables (London). CV attachment reference is stored in the recruitment table; exact upload store/path and deletion mechanism still require confirmation. Verification email → Resend.

### C. Events
Registration browser → Vercel API function (\`iad1\`) → Neon event registration table (London). Records include identity/contact details, organisation/designation, gender, disability/accessibility information, location, fee/payment status and attendance mode.

### D. Generosity goods pledges
Pledge form → Cloudflare Turnstile verification → Vercel API function (\`iad1\`) → Neon pledge/item tables (London). Email verification → Resend. Records include contact details, area/pickup address, contact preferences, age range/gender and goods pledged.

### E. Safeguarding
The report API implementation and dedicated public database role remain in the project, but current production \`middleware.js\` returns HTTP 404 for \`/api/safeguarding\` and all child paths, including this endpoint. Thus public requests are already blocked at the middleware layer; this review did not establish that submissions were being accepted. PR #175 adds a route-level HTTP 404 guard as defence in depth, pending deployment. Restricted casework/admin APIs use a separate safeguarding role; existing records and restricted access are untouched.

### F. Volunteer portal and finance
Volunteer portal requests → Vercel API functions (\`iad1\`) → dedicated volunteer portal and finance database roles → Neon (London). Session tokens, one-time challenges, activity records, professional development, membership payments, donations and spending are represented in the production schema.

### G. Data protection administration
Public data-rights request → Vercel API function (\`iad1\`) → narrowly scoped database function → Neon (London). Restricted administration uses a separate compliance role. Consent, incident, retention rule and retention action tables exist.

### H. Public website assistant and analytics
The VSI assistant route is designed to read only a fixed allowlist of public pages and published public feeds; it does not expose private database or administration APIs to visitors. Visitor questions are nevertheless handled by the Vercel application runtime. Vercel Web Analytics is enabled in project settings, and the main-branch root layout currently loads the Analytics component without a consent-state check.

## 3. Provider and processor questions

| Provider | What is known | What VSI must obtain |
|---|---|---|
| Neon | Production database region is London | Executed DPA/terms, backup/PITR region, support-access locations, subprocessors, incident notification and deletion/return commitments |
| Vercel | Application runtime default is Washington, D.C.; Blob stores in Cape Town; CDN global | DPA, subprocessors, function/log/backup locations, support access, retention, data transfer terms and whether project configuration can meet DPC requirements |
| Resend | Used to send verification emails | DPA, data locations, subprocessors, retention, email content handling and breach-notification terms |
| Cloudflare | Turnstile used on Generosity form | DPA, processing location, data categories, retention and international transfer terms |
| Google Workspace/Gmail | Used for VSI operational email | Workspace account/security configuration, mailbox access and forwarding, retention, DPA and data-location details |
| GitHub | Source-code repository and development workflow | Confirm no live data exports, applicant files, database dumps, secrets or personal records are committed or attached to issues/PRs |

## 4. Zambian legal implications

The Data Protection Act, 2021 (Act No. 3 of 2021) is the primary legal reference for this assessment:

- Section 48 requires a data controller and data processor to appoint a Data Protection Officer.
- Section 49 requires a data controller to notify the Commissioner within 24 hours of a security breach affecting personal data processed; processors must notify the controller as soon as practicable, and affected data subjects must be notified as soon as practicable.
- Section 50 requires internal mechanisms to demonstrate compliance.
- Section 51 addresses retention and requires records of processing purpose and disclosures.
- Section 70(1) requires a controller to process and store personal data on a server/data centre located in Zambia. Section 70(3) separately requires sensitive personal data to be processed and stored in Zambia.
- Section 71 sets conditions for transfers of personal data outside Zambia. These provisions must be considered separately from storage-location requirements.

The DPC registration guide states that overseas cloud storage and off-site disaster recovery count as storage outside Zambia and that a separate authorisation is required where the applicant stores personal data outside Zambia. A registration application or payment should not be treated as a substitute for an overseas-storage/transfer decision.

**Interpretation caution:** Section 70 and section 71 must be read together with current regulations and DPC guidance. Do not assume that a consent checkbox or a generic overseas-storage approval resolves the specific statutory treatment of sensitive data. Obtain written DPC guidance and Zambian legal advice before choosing the final architecture.

## 5. Architecture options to assess

### Preferred compliance direction
Plan for personal-data processing and storage to occur in a suitable Zambia-based environment, including:
- primary database and database backups;
- uploaded profile photos, CVs and sensitive documents;
- application/API processing that receives or handles personal information;
- logs, exports and disaster-recovery copies where they contain personal data.

Public static website content can be evaluated separately. Do not assume that public availability removes personal-data obligations for identifiable photographs, speaker information or contact details.

### Interim controls while the location issue is resolved
1. Do not add new sensitive-data collection fields without a documented purpose and DPO/legal review.
2. Retain the existing middleware 404 block and deploy the additional route-level 404 guard in PR #175. Verify the public endpoint returns 404 in production after deployment. Only then assess whether the dedicated public-intake credential can be removed safely; preserve existing case records and restricted access.
3. Keep the current role separation and private Blob access; these are useful safeguards but do not solve data residency.
4. Restrict access to volunteer, recruitment, event and finance exports; prohibit production data in preview/test environments.
5. Confirm and document all provider contracts and data-location commitments.
6. Do not bulk-delete or migrate production records without a tested plan, backup, integrity checks and approval.

## 6. Evidence captured

- Neon project metadata: project region \`aws-eu-west-2\`; production branch \`production\`.
- Neon schema metadata: public tables for volunteer applications, recruitment, events, finance, Generosity, data protection, safeguarding, sessions and verification; a \`vsi_private\` schema contains volunteer email-verification data.
- Vercel project metadata: default function region \`iad1\`; Web Analytics enabled.
- Vercel Blob metadata: \`vsi-volunteer-photos\` is private in \`cpt1\`; \`vsi-news-media\` is public in \`cpt1\`.
- Application source: volunteer/recruitment/Generosity verification email calls use Resend; Generosity form calls Cloudflare Turnstile; volunteer photo upload uses private Blob.
- Application source: the public assistant uses a curated allowlist of published pages and public feeds.
- Application source and production environment metadata: safeguarding public intake implementation and dedicated credential remain configured; the production middleware blocks the entire path with HTTP 404. PR #175 adds a route-level denial as defence in depth.

No personal table rows were read, no secrets were decrypted, no uploads were downloaded, and no production setting or record was changed.

## 7. Open questions for VSI management/DPO

- What DPC application reference and invoice were issued, and what category was selected?
- Has VSI separately applied for overseas storage or cross-border transfer authorisation, or received any written DPC direction?
- Who will be appointed as VSI's DPO, and what is the official contact channel?
- Which records are held outside the website (spreadsheets, email inboxes, paper files, personal devices and partner systems)?
- Where are Neon backups and Vercel logs/support data located?
- Which provider DPAs and subprocessor lists have been accepted?
- Does VSI wish to retain the safeguarding module in a suspended state, with the public API disabled and existing records preserved?
- What retention schedule has management approved for volunteer, recruitment, finance, event, safeguarding and email records?

## 8. Recommended next work package

1. Disable the residual safeguarding public intake API and verify that it returns no new records, without deleting existing casework.
2. Prepare the DPC questions and architecture description using this assessment.
3. Appoint the DPO and create processor/DPA records.
4. Compare Zambia-based database, file-storage and application-hosting options.
5. Prepare a controlled migration plan for personal and sensitive data, with validation, backup, rollback and access-control testing.
6. Complete consent, analytics, privacy notice and retention workflow testing.
