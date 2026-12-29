# VSI Data Processing Register

**Organisation:** Visionary Students Initiative (VSI), Zambia  
**System:** VSI public website, volunteer management, recruitment, events, Generosity, finance and internal administration  
**Version:** 1.1 — evidence-based technical review  
**Prepared:** 29 December 2026  
**Status:** Internal working register for management/DPO review; not a legal opinion or a certification of compliance.

> This revision is based on the production application code, production database schema metadata, Vercel project configuration and Vercel Blob store metadata reviewed on 29 December 2026. No personal database rows were opened, no secret values were decrypted, and no destructive or production changes were made. Management must validate the purposes, lawful bases, actual record counts, access lists, provider contracts and retention periods.

## 1. Controller and application status

VSI appears to act as the data controller for its own volunteer, recruitment, event, supporter, website and internal administration activities. The precise role for jointly delivered programmes or data received from partners must be assessed case by case.

**DPC registration:** VSI has informed the project team that its registration application has already been submitted and payment remains outstanding. This register does not represent VSI as registered or certified. Record the application reference, invoice, payment evidence and certificate when available.

**Overseas storage/transfer authorisation:** No separate authorisation has been evidenced in this technical review. Treat this as an outstanding compliance item pending written confirmation from VSI and the DPC.

## 2. Processing inventory

| Processing activity | Data categories observed in code/schema | Purpose | Main systems | Risk |
|---|---|---|---|---|
| Volunteer applications and profiles | Name, DOB/age, nationality, gender, faith, email, phone, Zambian location, occupation, education, skills, availability, motivation, volunteering history, references, emergency contact, criminal-conviction declaration/details, disability declaration/certificate, profile photo, guardian details/consent, application status and review notes | Recruitment, membership, placement, suitability review, communication and volunteer administration | Neon PostgreSQL; private Vercel Blob for profile photos; Resend for verification email | **Very high** |
| Volunteer identity and portal access | Volunteer ID, linked application ID, email/identity hashes, one-time-code hashes, IP hashes, session-token hashes, expiry/consumption times | Verify volunteer identity and provide self-service access | Neon PostgreSQL; Vercel application runtime | High |
| Volunteer service/activity records | Volunteer link/ID, activity code/name, project/directorate, date, location, start/end time, hours, contribution, supervisor/facilitator, verification status | Record and verify service delivered | Neon PostgreSQL | High |
| Professional development | Volunteer link/ID, programme, date, provider, hours, notes, review status/comment, reviewer | Record learning and professional development | Neon PostgreSQL | Medium-high |
| Volunteer finance | Volunteer link/ID, membership payment month, amounts due/paid, payment date/method/reference/notes, other payments, donations and spending records | Financial administration and accountability | Neon PostgreSQL; restricted finance database role | High |
| Recruitment applications | Name, email, phone, gender, residential location, education history, occupation, experience, references, skills, interests, motivation, portfolio URL, CV reference/file name, opportunity, application status and reviewer notes | Recruitment and selection | Neon PostgreSQL; Resend verification; attachment storage destination requires confirmation | High |
| Event registrations | Name, designation, email, phone, organisation, gender, disability/accessibility information, province/district/residential area, event, attendance mode, fee and payment status | Event registration, inclusion/accessibility planning, attendance and payment administration | Neon PostgreSQL | High |
| Generosity goods pledges | First/last name, gender, age range, email, phone, town/area, pickup address, contact preferences/consent, item categories, quantities, notes, verification and status | Coordinate in-kind goods pledges and collection | Neon PostgreSQL; Resend verification; Cloudflare Turnstile anti-bot check | High |
| Safeguarding reports and casework | Reporter identity/contact or anonymous status, safe contact method, affected-person type/age band, concern category and narrative, incident date, danger flags, risk assessment, protective action, referral, outcome, case notes, assigned staff and audit history | Receive, assess and manage safeguarding concerns | Neon PostgreSQL; dedicated database roles; Vercel runtime | **Critical** |
| Data-subject requests | Requester name/email, request type, details, status and completion date | Respond to access, correction, deletion, consent withdrawal and related requests | Neon PostgreSQL; dedicated public submission function and restricted admin role | High |
| Consent evidence | Subject type/ID, consent type, policy version, grant/withdrawal state, timestamp and source | Demonstrate and manage consent | Neon PostgreSQL | High |
| Data incidents and retention actions | Incident type/summary, whether personal data affected, containment, DPC/data-subject notification timestamps, retention rule/action, reason and audit data | Incident response, accountability and lifecycle management | Neon PostgreSQL; restricted compliance role | High |
| Website events and speakers | Speaker/contact names, titles, institutions, topics, photos, event contact name/role/phone/email, public event content | Publish and administer VSI events | Neon PostgreSQL; Vercel Blob public media store | Medium-high |
| News and public media | Articles, author/editorial content and identifiable photographs/media where present | Public communications and reporting | Neon PostgreSQL; Vercel Blob public media store | Medium-high |
| Impact and programme reporting | Activity date and location, partner/institution, programme, aggregated counts by gender/age group, outputs and notes | Monitoring, evaluation, reporting and public impact evidence | Neon PostgreSQL | Medium; re-identification risk where groups are small |
| Admin authentication/security | Password/TOTP secrets held as protected environment variables, session-token hashes, IP hashes, user-agent hashes, failed-login timestamps and audit records | Protect privileged access and investigate misuse | Vercel environment; Neon PostgreSQL; Vercel runtime | High |
| Public website assistant | Visitor question text is handled by the VSI application and used to retrieve only allowlisted published VSI pages/public feeds | Answer public questions about VSI | Vercel runtime and public website content | Medium; do not invite personal or confidential information |
| Website analytics and privacy preference | Vercel Web Analytics events/metadata; browser-local privacy preference where the consent component is active | Website measurement and remember privacy choice | Vercel Analytics; visitor browser | Medium; consent implementation requires completion |

## 3. High-risk field-level observations

### Volunteer applications
The production schema contains fields for faith, disability and a disability certificate, criminal-conviction declarations/details, date of birth, profile photos, references, emergency contacts and guardian information. Faith and disability/health information should be treated as sensitive personal data. Criminal-conviction information is high-risk and requires a specific legal-purpose assessment and strict access restriction.

The browser form currently blocks applicants under 18, while the server route contains a guardian-consent pathway for applicants under 18. These controls are inconsistent. Management must choose and implement one clear age policy, with server-side enforcement as the authoritative control. Do not rely on a browser-only restriction.

The application route requires a profile photograph and the application form requires faith information. VSI should document why each is necessary, whether a less intrusive alternative is possible, and whether the field can be optional. Keep profile administration consent separate from public-media consent.

### Recruitment
Recruitment records include CV references and structured education, experience, references, skills and interests. The exact upload mechanism, Blob store, access checks and deletion path for CV files must be confirmed before the attachment-storage mapping is considered complete.

### Events
The event registration API requires a disability/accessibility field. Confirm that the question is necessary for the specific event, explain the purpose, restrict access, and avoid retaining detailed health information where a simple accommodation request is sufficient.

### Safeguarding
The production database still contains safeguarding reports, case notes, audit logs, user/session tables and login-attempt records. Logical database-role separation is present, but these tables are in the same Neon project/database and region as the wider VSI application.

The public safeguarding page is absent from the current main branch. The API implementation and \`SAFEGUARDING_PUBLIC_DATABASE_URL\` remain in the codebase/environment, but current production \`middleware.js\` explicitly returns HTTP 404 for \`/api/safeguarding\` and all child paths, so public requests are already blocked at the middleware layer. This review did not establish that production submissions were being accepted. This PR adds a route-level HTTP 404 guard to \`POST /api/safeguarding/reports\` as defence in depth; that additional guard is not in production until merged and deployed. Existing safeguarding records and restricted casework access are not modified.

## 4. Production hosting and processor register

| Provider/service | Observed purpose | Verified location/configuration | Data exposure and outstanding checks |
|---|---|---|---|
| Neon PostgreSQL | Main structured production database | AWS \`eu-west-2\` (London, United Kingdom) | Stores volunteer, recruitment, event, finance, Generosity, data-protection and safeguarding records. The production database schema includes sensitive/high-risk tables. Confirm contract/DPA, backups/PITR location, support access, retention and DPC authorisation. |
| Vercel Functions | Website/API runtime and form processing | Project default function region \`iad1\` (Washington, D.C., United States) | Personal data is received/validated/processed by application functions before database writes and when records are served. Confirm contractual transfer safeguards, support access, logs and failover behaviour. |
| Vercel Blob — \`vsi-volunteer-photos\` | Volunteer profile images | Private store, \`cpt1\` (Cape Town, South Africa); 194 objects reported in store metadata | Private access is a useful technical control, but storage remains outside Zambia. Review authenticated read route, cache headers, deletion and backup arrangements. |
| Vercel Blob — \`vsi-news-media\` | Public news/media assets | Public store, \`cpt1\` (Cape Town, South Africa); 14 objects reported in store metadata | Public objects are intentionally accessible by URL and Vercel CDN delivery is global. Verify image/media consent and remove any asset lacking an appropriate publication basis. |
| Resend | Transactional verification and notification email | Region not verified in this review | Application code sends names, email addresses, references and verification links/tokens for volunteer, recruitment and Generosity workflows. Obtain DPA, subprocessor list, data-location/transfer information, retention and incident-notification terms. |
| Cloudflare Turnstile | Anti-bot verification on the Generosity form | Global service; exact processing/retention location not verified | Confirm privacy notice, contractual terms, data processed and international-transfer position. |
| Google Workspace/Gmail | VSI operational email and correspondence | Account/provider known operationally; data region, admin access, retention and DPA not reviewed here | Email may contain applications, personal correspondence and attachments. Include mailbox access, forwarding, retention, MFA and shared-mailbox governance in the processor assessment. |
| GitHub | Source-code repository and development workflow | GitHub-hosted service; exact data location not reviewed | No live applicant/volunteer database records were identified in the reviewed repository workflow. Prevent test data, secrets and exported personal records from being committed. |
| Vercel Web Analytics | Website measurement | Enabled in Vercel project settings | Main-branch root layout loads the Analytics component unconditionally. The current main-branch cookie component is accept-only and is not mounted globally in the root layout. Consent changes are pending separately and are not production until merged/deployed. |

### Important hosting conclusion

The database, both Blob stores and the Vercel function runtime are all outside Zambia. The private Blob store is in Cape Town, the public media store is also in Cape Town, the database is in London, and the default application runtime is in the United States. Logical role separation reduces which application credentials can access records; it does not change the physical data location or create a separate in-country environment.

Vercel documents that Blob stores are regional but their CDN delivery/caching is global. Public media therefore needs a deliberate publication basis and cache/deletion review. The precise locations of backups, Resend, Cloudflare and Google Workspace have not been verified.

## 5. Data-flow summary

1. A visitor submits a form or requests a page through the VSI website.
2. Vercel's global network receives the request; application functions use the configured \`iad1\` region unless a route overrides it.
3. API routes validate data and connect to the Neon production database in London using separate least-privilege credentials for several workflows.
4. Volunteer profile images are stored in the private Cape Town Blob store. Public news/media assets are stored in the public Cape Town Blob store.
5. Verification emails are sent through Resend. Generosity form submissions also use Cloudflare Turnstile.
6. Operational correspondence may be handled through VSI's email mailbox.
7. The public VSI assistant retrieves from fixed, allowlisted public pages and published feeds; the inspected route does not provide visitor access to private database, volunteer, recruitment, finance, admin or safeguarding endpoints.

## 6. Technical safeguards observed

- Separate database credentials/pools exist for volunteer submissions, recruitment submissions, volunteer portal, finance, data-protection administration, safeguarding administration, safeguarding public intake and data-protection public intake.
- Several public workflows use \`NOBYPASSRLS\` least-privilege roles and narrowly scoped database functions.
- Volunteer profile photos are uploaded to a private Blob store.
- Verification codes/tokens and session tokens are represented by hashes in relevant database tables.
- Admin session records store token hashes, with IP and user-agent hashes for security context.
- Volunteer/recruitment email verification links are time-limited and single-use according to the application code.
- The public assistant is constrained to a curated list of published pages and fixed public JSON feeds.
- Data-protection request, consent, incident and retention-action tables and an admin compliance interface exist.

These are useful technical controls, not proof of full compliance. The actual permissions, RLS policies, processor contracts, access roster, backups, incident drills and deletion workflows still require verification.

## 7. Legal and governance controls to complete

- Confirm DPC registration payment and obtain the certificate before representing VSI as registered.
- Obtain written DPC guidance on offshore storage and cross-border processing. Section 70 of the Data Protection Act requires personal data to be processed and stored on a server/data centre in Zambia; section 70(3) separately addresses sensitive personal data. Section 71 contains specific conditions for transfers outside Zambia. Do not assume that a generic consent checkbox or the registration application itself authorises the current architecture.
- Appoint and document a Data Protection Officer (DPO), with reporting to the highest VSI authority.
- Complete a data protection impact/risk assessment for volunteer, safeguarding, recruitment and other high-risk processing.
- Put written data-processing agreements and subprocessor controls in place with each relevant provider.
- Maintain records of processing, purposes, recipients, disclosures, retention and security controls.
- Establish a breach response process that can meet the Act's 24-hour notification requirement to the Commissioner and notification obligations to affected data subjects.
- Approve a retention schedule consistent with section 51 and other applicable recordkeeping duties. The previous proposed retention periods are not statutory periods and must not be treated as approved policy until management/legal review.
- Formalise data-subject request identity checks, assignment, response tracking and evidence of completion.
- Verify children's-data and guardian-consent controls, particularly the inconsistency between the volunteer form and server route.
- Confirm separate and valid consent for public photographs, stories and media; do not rely on profile-administration consent as public-media permission.

## 8. Priority remediation register

| Priority | Finding | Required action | Status |
|---|---|---|---|
| Critical | Neon production database is in London and contains sensitive/high-risk records | Obtain written DPC advice; plan migration of personal and sensitive records to an appropriate Zambia-based hosting environment, including backups | Open |
| Critical | Vercel application functions default to Washington, D.C. | Obtain DPC advice on processing/transfer; design an in-country processing path or approved architecture | Open |
| Critical | Volunteer photo and public media Blob stores are in Cape Town | Assess whether these files are personal data; plan lawful in-country storage or obtain applicable written authorisation; verify global cache behaviour | Open |
| High | Safeguarding public intake code and its dedicated credential remain configured, although middleware currently blocks public requests with HTTP 404 | Add route-level 404 defence in depth; after deployment, verify public route denial and then consider removing only the public-intake credential after checking no internal dependency; preserve existing records and restricted casework access | In PR #175 |
| High | DPO appointment not evidenced | Appoint internal or external DPO and record role, contact, authority and reporting line | Open |
| High | Resend, Cloudflare and Google Workspace processing/locations/contracts not fully mapped | Obtain DPAs, subprocessor lists, locations, retention, access and breach terms | Open |
| High | Volunteer age controls differ between browser form and API | Align UI and server policy; enforce age/guardian requirements server-side | Open |
| High | Faith, disability, conviction and event accessibility fields need necessity review | Document purpose and lawful basis; make non-essential fields optional or remove them; restrict access | Open |
| High | Analytics consent is not complete on main branch | Finish and test the consent/preference change in PR #174 before production promotion | Open |
| High | Retention rules exist but policy periods and operational deletion evidence need review | Approve retention schedule, test each record type, record authorised actions and backup expiry | Open |
| High | Incident register exists but response readiness is unverified | Assign incident lead/deputy, 24-hour escalation process, notification templates and conduct a tabletop exercise | Open |
| Medium | Public media and speaker/event contact details may identify people | Verify publication basis/consent and establish takedown/withdrawal process | Open |
| Medium | Impact statistics can risk re-identification in small cohorts | Apply aggregation and suppression thresholds before publication | Open |

## 9. Retention and deletion

The production database contains \`data_retention_rules\` and \`data_retention_actions\`, and the admin compliance interface supports review and authorised anonymisation/deletion actions. This review did not inspect personal rows or execute retention actions.

Management must approve a record-specific schedule. Under section 51, retention must be tied to the specific purpose and relevance of the data, and the Act includes a minimum one-year post-purpose retention rule unless another period is prescribed. Finance, employment, safeguarding, grant and litigation holds may require separate schedules. Do not bulk-delete existing records to address the hosting issue.

## 10. Evidence limitations and next verification

This is a technical inventory, not a full audit. The following remain unverified:

- DPC application reference, payment, registration certificate and any separate overseas storage/transfer authorisation.
- DPO appointment and management approval of lawful bases/purposes.
- Neon backup and point-in-time recovery locations, provider contract and support-access arrangements.
- Resend, Cloudflare and Google Workspace regions, DPAs, subprocessors and retention.
- Exact CV attachment upload path/store and deletion route.
- Production API reachability and safeguarding route disablement.
- Actual database record counts and whether records remain in any other system, spreadsheets, email inboxes, paper files or personal devices.
- Access lists and effective grants/RLS policies for every production database role.
- Full security, accessibility and legal compliance testing.

No live personal record contents or secret credentials were accessed for this assessment.
