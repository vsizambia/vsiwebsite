-- VSI 2027 Annual Work Plan and Activity Calendar
-- Independent from the 2026 master catalogue. Run through controlled migration workflow.

BEGIN;

-- Add the three approved professional-development courses that were agreed
-- during 2027 planning but are not yet present in the separate 2027 catalogue.
INSERT INTO vsi_2027_activity_catalogue
  (directorate, programme_code, programme, project_code, project, activity_code, activity, sdgs, au_agenda_2063, zambia_8ndp_alignment)
VALUES
  ('Directorate of Finance and Administration','FAHR-PDP-27','Professional Development Programmes','FAHR-PDP-27-01','Professional Training and Skills Development','FAHR-PDP-27-004','Psychological First Aid','SDG 3 – Good Health and Well-being; SDG 4 – Quality Education','Aspiration 1; Aspiration 6','Human and Social Development'),
  ('Directorate of Finance and Administration','FAHR-PDP-27','Professional Development Programmes','FAHR-PDP-27-01','Professional Training and Skills Development','FAHR-PDP-27-005','Anti-Money Laundering and Countering the Financing of Terrorism (AML/CFT)','SDG 4 – Quality Education; SDG 16 – Peace, Justice and Strong Institutions','Aspiration 3; Aspiration 4','Good Governance Environment'),
  ('Directorate of Finance and Administration','FAHR-PDP-27','Professional Development Programmes','FAHR-PDP-27-01','Professional Training and Skills Development','FAHR-PDP-27-006','Civic Leadership','SDG 4 – Quality Education; SDG 16 – Peace, Justice and Strong Institutions','Aspiration 3; Aspiration 6','Good Governance Environment')
ON CONFLICT (activity_code) DO NOTHING;

CREATE TABLE IF NOT EXISTS vsi_2027_annual_work_plan (
  id BIGSERIAL PRIMARY KEY,
  activity_code TEXT NOT NULL UNIQUE REFERENCES vsi_2027_activity_catalogue(activity_code) ON UPDATE CASCADE ON DELETE RESTRICT,
  annual_target TEXT NOT NULL,
  target_quantity NUMERIC(12,2),
  target_unit TEXT,
  quarterly_focus JSONB NOT NULL DEFAULT '{}'::jsonb,
  measurement_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vsi_2027_activity_events (
  id BIGSERIAL PRIMARY KEY,
  activity_code TEXT NOT NULL REFERENCES vsi_2027_activity_catalogue(activity_code) ON UPDATE CASCADE ON DELETE RESTRICT,
  event_title TEXT NOT NULL,
  internal_notes TEXT,
  needs_assessment TEXT,
  resource_assessment TEXT,
  start_date DATE,
  end_date DATE,
  start_time TIME,
  end_time TIME,
  venue TEXT,
  province TEXT,
  district TEXT,
  constituency TEXT,
  ward TEXT,
  delivery_method TEXT,
  responsible_team TEXT,
  target_participants INTEGER,
  partner_names TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  implementation_status TEXT NOT NULL DEFAULT 'planned'
    CHECK (implementation_status IN ('planned','approved','in_progress','completed','delayed','cancelled')),
  public_visible BOOLEAN NOT NULL DEFAULT FALSE,
  public_approved BOOLEAN NOT NULL DEFAULT FALSE,
  public_title TEXT,
  public_summary TEXT,
  public_description TEXT,
  public_venue TEXT,
  public_location TEXT,
  public_delivery_method TEXT,
  public_partner_names TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  public_contact TEXT,
  archived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date IS NULL OR start_date IS NULL OR end_date >= start_date),
  CHECK (target_participants IS NULL OR target_participants >= 0),
  CHECK (NOT public_approved OR (public_visible AND start_date IS NOT NULL AND public_title IS NOT NULL AND length(trim(public_title)) > 0 AND public_summary IS NOT NULL AND length(trim(public_summary)) > 0))
);

CREATE INDEX IF NOT EXISTS vsi_2027_events_activity_idx ON vsi_2027_activity_events(activity_code);
CREATE INDEX IF NOT EXISTS vsi_2027_events_dates_idx ON vsi_2027_activity_events(start_date, end_date) WHERE archived_at IS NULL;
CREATE INDEX IF NOT EXISTS vsi_2027_events_public_idx ON vsi_2027_activity_events(start_date) WHERE public_visible AND public_approved AND archived_at IS NULL;

-- Seed the approved annual targets and quarterly priorities. Event-level
-- dates, venues, teams, partners and participant targets remain unassigned
-- until needs and resource assessments have been completed.
INSERT INTO vsi_2027_annual_work_plan (activity_code, annual_target, target_quantity, target_unit, quarterly_focus, measurement_notes)
VALUES
('OVC-27-001','Assess and respond to 100% of verified and approved eligible requests, subject to available resources.',100,'percent','{"Q1":"Establish intake, assessment and verification; respond to priority eligible cases.","Q2":"Continue needs-based assistance and follow-up.","Q3":"Continue needs-based assistance and follow-up.","Q4":"Continue assistance; conduct annual review and prepare 2028 recommendations."}','Denominator is verified and approved eligible requests, not all enquiries.'),
('OVC-27-002','Assess and respond to 100% of verified and approved eligible requests, subject to available resources.',100,'percent','{"Q1":"Establish intake, assessment and verification; respond to priority eligible cases.","Q2":"Continue needs-based assistance and follow-up.","Q3":"Continue needs-based assistance and follow-up.","Q4":"Continue assistance; conduct annual review and prepare 2028 recommendations."}','Denominator is verified and approved eligible requests, not all enquiries.'),
('OVC-27-003','Assess and respond to 100% of verified and approved eligible requests, subject to available resources.',100,'percent','{"Q1":"Establish intake, assessment and verification; respond to priority eligible cases.","Q2":"Coordinate support with school requirements and follow up.","Q3":"Continue needs-based assistance and follow-up.","Q4":"Continue assistance; conduct annual review and prepare 2028 recommendations."}','Denominator is verified and approved eligible requests, not all enquiries.'),
('OVC-27-004','Assess and respond to 100% of verified and approved eligible requests, subject to available resources.',100,'percent','{"Q1":"Establish intake, assessment and verification; respond to priority eligible cases.","Q2":"Continue needs-based assistance and follow-up.","Q3":"Continue needs-based assistance and follow-up.","Q4":"Continue assistance; conduct annual review and prepare 2028 recommendations."}','Denominator is verified and approved eligible requests, not all enquiries.'),
('OVC-27-005','Assess and respond to 100% of verified and approved eligible requests, subject to available resources.',100,'percent','{"Q1":"Establish intake, assessment and verification; respond to priority eligible cases.","Q2":"Continue needs-based assistance and follow-up.","Q3":"Continue needs-based assistance and follow-up.","Q4":"Continue assistance; conduct annual review and prepare 2028 recommendations."}','Denominator is verified and approved eligible requests, not all enquiries.'),
('OVC-27-006','Assess and respond to 100% of verified and approved eligible requests, subject to available resources.',100,'percent','{"Q1":"Establish intake, assessment and verification; respond to priority eligible cases.","Q2":"Continue needs-based assistance and follow-up.","Q3":"Continue needs-based assistance and follow-up.","Q4":"Continue assistance; conduct annual review and prepare 2028 recommendations."}','Denominator is verified and approved eligible requests, not all enquiries.'),
('OVC-27-007','At least 4 mentorship or personal development sessions during the year.',4,'sessions','{"Q1":"One mentorship or personal development session.","Q2":"One mentorship or personal development session.","Q3":"One mentorship or personal development session.","Q4":"One mentorship or personal development session."}','Four programme-level sessions; dates and participant targets are assigned after needs assessment.'),
('OVC-27-008','Assess and appropriately refer 100% of identified cases requiring additional psychosocial support, where necessary.',100,'percent','{"Q1":"Assess identified needs and establish appropriate referral pathways.","Q2":"Ongoing assessment, referral and follow-up.","Q3":"Ongoing assessment, referral and follow-up.","Q4":"Ongoing assessment, referral, follow-up and annual review."}','Protect confidential case information; measure against identified cases requiring additional support.'),
('KZCGH-27-001','12 community and school environmental clean-up activities.',12,'activities','{"Q1":"Commence regular clean-up activities.","Q2":"Continue implementation and expand where feasible.","Q3":"Continue implementation.","Q4":"Continue implementation and review annual outputs."}','One annual activity target per month; event-level locations and participant targets are set after assessment.'),
('KZCGH-27-002','12 awareness sessions reaching at least 600 people.',12,'sessions','{"Q1":"Commence environmental cleanliness, hygiene, sanitation and waste-management awareness.","Q2":"Continue awareness sessions.","Q3":"Continue awareness sessions.","Q4":"Continue awareness sessions and consolidate reach."}','Track both sessions and verified participants; annual reach target is at least 600.'),
('KZCGH-27-003','Plant at least 500 trees across at least 5 sites, with a target survival rate of 70% or higher.',500,'trees','{"Q1":"Identify and assess potential sites and prepare for the planting season.","Q2":"Plant where weather and site conditions permit.","Q3":"Continue planting where appropriate and monitor survival.","Q4":"Monitor survival and prepare annual results."}','Record site count and follow-up survival checks; actual planting dates depend on conditions.'),
('KZCGH-27-004','At least 12 environmental awareness publications or digital content pieces.',12,'publications','{"Q1":"Publish environmental awareness content.","Q2":"Publish environmental awareness content.","Q3":"Publish environmental awareness content.","Q4":"Publish environmental awareness content and review reach."}','Count distinct published materials.'),
('MHSP-27-001','Reach at least 16 schools; conduct 64 school-based sessions, 12 community sessions and publish 12 online or media awareness materials.',64,'school sessions','{"Q1":"Commence school and community awareness; confirm school engagement arrangements.","Q2":"Continue school and community sessions and prepare intensified campaigns.","Q3":"Continue delivery and intensify suicide-prevention awareness.","Q4":"Intensify mental-health awareness and complete annual review."}','Track schools, school sessions, community sessions, publications and participants separately.'),
('CFTAML-27-001','At least 8 AML/CFT awareness sessions reaching a minimum of 400 participants.',8,'sessions','{"Q1":"Deliver two awareness sessions after materials and technical engagement are ready.","Q2":"Deliver two awareness sessions.","Q3":"Deliver two awareness sessions.","Q4":"Deliver two awareness sessions and review annual results."}','Two awareness sessions per quarter across all four quarters, subject to technical readiness and partner availability.'),
('CFTAML-27-002','At least 12 AML/CFT awareness publications or digital content pieces.',12,'publications','{"Q1":"Publish awareness content and validate technical messaging.","Q2":"Publish awareness content.","Q3":"Publish awareness content.","Q4":"Publish awareness content and review reach."}','Count distinct published materials; technical content should be reviewed.'),
('NVP-27-001','At least 8 national values and principles awareness sessions reaching a minimum of 400 participants.',8,'sessions','{"Q1":"Deliver two awareness sessions after materials and implementation arrangements are ready.","Q2":"Deliver two awareness sessions.","Q3":"Deliver two awareness sessions and youth/community engagements.","Q4":"Deliver two awareness sessions and review annual results."}','Two awareness sessions per quarter across all four quarters, subject to readiness.'),
('NVP-27-002','At least 12 national values and principles awareness publications or digital content pieces.',12,'publications','{"Q1":"Prepare and publish awareness content.","Q2":"Publish awareness content.","Q3":"Publish awareness content.","Q4":"Publish awareness content and review reach."}','Count distinct published materials.'),
('ADSAP-27-001','At least 12 alcohol, drug and substance-abuse prevention awareness sessions reaching a minimum of 600 participants.',12,'sessions','{"Q1":"Prepare materials and commence prevention awareness.","Q2":"Continue awareness sessions.","Q3":"Continue prevention outreach.","Q4":"Continue awareness sessions and review annual results."}','Track sessions and verified participants separately.'),
('ADSAP-27-002','At least 12 alcohol, drug and substance-abuse prevention publications or digital content pieces.',12,'publications','{"Q1":"Prepare and publish prevention content.","Q2":"Publish prevention content.","Q3":"Publish prevention content.","Q4":"Publish prevention content and review reach."}','Count distinct published materials.'),
('ADSAP-27-003','Map at least 6 relevant service providers and conduct at least 4 information-sharing or referral-awareness engagements.',6,'service providers','{"Q1":"Identify and verify service providers and referral information.","Q2":"Conduct information-sharing or referral-awareness engagement(s).","Q3":"Conduct information-sharing or referral-awareness engagement(s).","Q4":"Complete remaining engagements and verify the provider directory."}','Track six mapped providers and four engagements as separate measures.'),
('FAHR-PDP-27-001','One structured course with 20 participant places: Foundations of Mental Health and Psychosocial Support.',20,'participants','{"Q1":"Deliver the structured course, subject to facilitator and participant readiness."}','Track enrolment, attendance, assessment and completion.'),
('FAHR-PDP-27-002','One structured course with 20 participant places: Foundations of Project Management.',20,'participants','{"Q2":"Deliver the structured course, subject to facilitator and participant readiness."}','Track enrolment, attendance, assessment and completion.'),
('FAHR-PDP-27-003','One structured course with 20 participant places: Adolescent HIV Management.',20,'participants','{"Q3":"Deliver the structured course, subject to facilitator and participant readiness."}','Track enrolment, attendance, assessment and completion.'),
('FAHR-PDP-27-004','One structured course with 20 participant places: Psychological First Aid.',20,'participants','{"Q2":"Deliver the structured course, subject to facilitator and participant readiness."}','Track enrolment, attendance, assessment and completion.'),
('FAHR-PDP-27-005','One structured course with 20 participant places: AML/CFT.',20,'participants','{"Q4":"Deliver the structured course, subject to facilitator and participant readiness."}','Distinct from public AML/CFT awareness under CFTAML-27.'),
('FAHR-PDP-27-006','One structured course with 20 participant places: Civic Leadership.',20,'participants','{"Q3":"Deliver the structured course, subject to facilitator and participant readiness."}','Track enrolment, attendance, assessment and completion.')
ON CONFLICT (activity_code) DO NOTHING;

COMMIT;
