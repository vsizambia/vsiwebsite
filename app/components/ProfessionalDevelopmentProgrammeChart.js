import { pool } from "../../lib/db";

const COURSE_DEFINITIONS = [
  { code: "FAHR-PDP-009", title: "Safeguarding, Protection and Staff Conduct Training" },
  { code: "FAHR-PDP-013", title: "Foundations of Mental Health and Psychosocial Support" },
  { code: "FAHR-PDP-014", title: "Foundations of Project Management" },
  { code: "FAHR-PDP-015", title: "Adolescent HIV Management" },
];

async function getCompletedCourseRegisters() {
  const result = await pool.query(
    `WITH completions AS (
       SELECT DISTINCT ON (a.activity_code, v.id)
         a.activity_code,
         v.id AS volunteer_record_id,
         v.full_name
       FROM public.volunteer_activity_register a
       INNER JOIN public.volunteer_applications v ON v.id = a.volunteer_id
       WHERE a.verified = TRUE
         AND v.status = 'approved'
         AND a.activity_date >= DATE '2026-09-01'
         AND a.activity_code = ANY($1::text[])
       ORDER BY a.activity_code, v.id, a.activity_date DESC, a.id DESC
     )
     SELECT activity_code, volunteer_record_id, full_name
     FROM completions
     ORDER BY activity_code, LOWER(TRIM(full_name)), full_name`,
    [COURSE_DEFINITIONS.map((course) => course.code)]
  );

  return COURSE_DEFINITIONS.map((course) => ({
    ...course,
    volunteers: result.rows
      .filter((row) => row.activity_code === course.code)
      .map((row) => ({ recordId: row.volunteer_record_id, name: row.full_name })),
  }));
}

export default async function ProfessionalDevelopmentProgrammeChart() {
  let completedCourses = [];
  let loadFailed = false;

  try {
    completedCourses = await getCompletedCourseRegisters();
  } catch (error) {
    loadFailed = true;
    console.error("Public professional development register could not be loaded.", error?.message || "unknown error");
  }

  const totalCompletions = completedCourses.reduce((sum, course) => sum + course.volunteers.length, 0);
  const uniqueVolunteers = new Set(completedCourses.flatMap((course) => course.volunteers.map((volunteer) => volunteer.recordId))).size;

  return (
    <main className="vsi-partners-workspace vsi-pdp-workspace">
      <header className="vsi-partners-heading vsi-pdp-page-heading">
        <p className="vsi-partners-kicker">VOLUNTEER CAPACITY BUILDING</p>
        <p className="vsi-partners-intro">
          A live register of VSI volunteers whose professional development course completions have been verified.
        </p>
        <div className="vsi-pdp-meta-row">
          <div className="vsi-pdp-period" aria-label="Reporting period">
            <span>REPORTING PERIOD</span>
            <strong>1 SEPTEMBER 2026 – ONGOING</strong>
          </div>
          <div className="vsi-pdp-summary" aria-label="Completion summary">
            <div><strong>{uniqueVolunteers}</strong><span>Distinct volunteers on this register</span></div>
            <div><strong>{totalCompletions}</strong><span>Course completions in this period</span></div>
          </div>
        </div>
      </header>

      <section className="vsi-partners-register" aria-label="Verified professional development course completions">
        {loadFailed ? (
          <p className="vsi-pdp-load-message" role="status">
            The live register is temporarily unavailable. Please try again shortly.
          </p>
        ) : (
          <div className="vsi-pdp-course-columns">
            <div className="vsi-pdp-course-column">
              {completedCourses.slice(0, 1).map((course) => (
                <section className="vsi-pdp-course" key={course.code}>
                  <div className="vsi-pdp-course-heading">
                    <div><h3>{course.title}</h3><span>{course.code}</span></div>
                    <strong>{course.volunteers.length} {course.volunteers.length === 1 ? "volunteer" : "volunteers"}</strong>
                  </div>
                  <div className="vsi-pdp-volunteer-table-wrap">
                    <table className="vsi-partners-table vsi-pdp-volunteer-table">
                      <thead><tr><th scope="col">No.</th><th scope="col">Volunteer name</th></tr></thead>
                      <tbody>
                        {course.volunteers.length ? course.volunteers.map((volunteer, index) => (
                          <tr key={`${course.code}-${volunteer.recordId}`}><td data-label="No.">{index + 1}</td><td data-label="Volunteer name">{volunteer.name}</td></tr>
                        )) : <tr><td colSpan={2} className="vsi-pdp-empty">No verified completions recorded yet.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </div>
            <div className="vsi-pdp-course-column">
              {completedCourses.slice(1).map((course) => (
                <section className="vsi-pdp-course" key={course.code}>
                  <div className="vsi-pdp-course-heading">
                    <div><h3>{course.title}</h3><span>{course.code}</span></div>
                    <strong>{course.volunteers.length} {course.volunteers.length === 1 ? "volunteer" : "volunteers"}</strong>
                  </div>
                  <div className="vsi-pdp-volunteer-table-wrap">
                    <table className="vsi-partners-table vsi-pdp-volunteer-table">
                      <thead><tr><th scope="col">No.</th><th scope="col">Volunteer name</th></tr></thead>
                      <tbody>
                        {course.volunteers.length ? course.volunteers.map((volunteer, index) => (
                          <tr key={`${course.code}-${volunteer.recordId}`}><td data-label="No.">{index + 1}</td><td data-label="Volunteer name">{volunteer.name}</td></tr>
                        )) : <tr><td colSpan={2} className="vsi-pdp-empty">No verified completions recorded yet.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}
        <p className="vsi-pdp-note">
          This register updates from VSI's verified activity records. Each volunteer is listed once under each
          course completed. Duplicate submissions do not increase the volunteer count. Only approved volunteers
          and verified course completions are displayed; VSI identification numbers and personal contact details
          are not published.
        </p>
      </section>
    </main>
  );
}
