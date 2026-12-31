const courses = [
  ["FAHR-PDP-001","Staff Training Needs Assessment","Staff Capacity & People Development","SDG 4 – Quality Education; SDG 8 – Decent Work and Economic Growth","Aspiration 1 – A prosperous Africa, based on inclusive growth and sustainable development"],
  ["FAHR-PDP-002","Professional Skills Development Workshops","Staff Capacity & People Development","SDG 4 – Quality Education; SDG 8 – Decent Work and Economic Growth","Aspiration 1 – A prosperous Africa, based on inclusive growth and sustainable development"],
  ["FAHR-PDP-003","Leadership and Management Development","Staff Capacity & People Development","SDG 4 – Quality Education; SDG 8 – Decent Work and Economic Growth; SDG 16 – Peace, Justice and Strong Institutions","Aspiration 3 – An Africa of good governance, democracy, respect for human rights, justice and the rule of law"],
  ["FAHR-PDP-004","Performance Management and Staff Development","Staff Capacity & People Development","SDG 8 – Decent Work and Economic Growth; SDG 16 – Peace, Justice and Strong Institutions","Aspiration 3 – An Africa of good governance, democracy, respect for human rights, justice and the rule of law"],
  ["FAHR-PDP-005","Mentorship and Coaching Programme","Staff Capacity & People Development","SDG 4 – Quality Education; SDG 8 – Decent Work and Economic Growth","Aspiration 1 – A prosperous Africa, based on inclusive growth and sustainable development"],
  ["FAHR-PDP-006","Staff Digital Skills & Information Systems Training","Staff Capacity & People Development","SDG 4 – Quality Education; SDG 8 – Decent Work and Economic Growth; SDG 9 – Industry, Innovation and Infrastructure","Aspiration 1 – A prosperous Africa, based on inclusive growth and sustainable development"],
  ["FAHR-PDP-007","Financial Management and Accountability Training","Finance & Administration","SDG 4 – Quality Education; SDG 8 – Decent Work and Economic Growth; SDG 16 – Peace, Justice and Strong Institutions","Aspiration 3 – An Africa of good governance, democracy, respect for human rights, justice and the rule of law"],
  ["FAHR-PDP-008","Human Resource Policies and Workplace Ethics Training","Staff Capacity & People Development","SDG 5 – Gender Equality; SDG 8 – Decent Work and Economic Growth; SDG 16 – Peace, Justice and Strong Institutions","Aspiration 3 – An Africa of good governance, democracy, respect for human rights, justice and the rule of law"],
  ["FAHR-PDP-009","Safeguarding, Protection and Staff Conduct Training","Safeguarding & Organisational Governance","SDG 5 – Gender Equality; SDG 10 – Reduced Inequalities; SDG 16 – Peace, Justice and Strong Institutions","Aspiration 3 – An Africa of good governance, democracy, respect for human rights, justice and the rule of law"],
  ["FAHR-PDP-010","Occupational Health, Safety and Staff Wellbeing Training","Staff Capacity & People Development","SDG 3 – Good Health and Well-being; SDG 8 – Decent Work and Economic Growth","Aspiration 1 – A prosperous Africa, based on inclusive growth and sustainable development"],
  ["FAHR-PDP-011","Communication, Teamwork and Workplace Effectiveness","Organisational Effectiveness","SDG 4 – Quality Education; SDG 8 – Decent Work and Economic Growth","Aspiration 1 – A prosperous Africa, based on inclusive growth and sustainable development"],
  ["FAHR-PDP-012","Annual Professional Development Review","Staff Capacity & People Development","SDG 4 – Quality Education; SDG 8 – Decent Work and Economic Growth","Aspiration 1 – A prosperous Africa, based on inclusive growth and sustainable development"],
  ["FAHR-PDP-013","Foundations of Mental Health and Psychosocial Support","Staff Capacity & People Development","SDG 3 – Good Health and Well-being; SDG 4 – Quality Education","Aspiration 1 – A prosperous Africa, based on inclusive growth and sustainable development"],
  ["FAHR-PDP-014","Foundations of Project Management","Staff Capacity & People Development","SDG 4 – Quality Education; SDG 8 – Decent Work and Economic Growth; SDG 16 – Peace, Justice and Strong Institutions","Aspiration 3 – An Africa of good governance, democracy, respect for human rights, justice and the rule of law"],
  ["FAHR-PDP-015","Adolescent HIV Management","Staff Capacity & People Development","SDG 3 – Good Health and Well-being; SDG 4 – Quality Education; SDG 5 – Gender Equality","Aspiration 1 – A prosperous Africa, based on inclusive growth and sustainable development"],
];

export default function ProfessionalDevelopmentProgrammeChart() {
  return (
    <main className="vsi-partners-workspace vsi-pdp-workspace">
      <header className="vsi-partners-heading">
        <p className="vsi-partners-kicker">VOLUNTEER CAPACITY BUILDING</p>
        <h1>VSI VOLUNTEER PROFESSIONAL DEVELOPMENT PROGRAMME CHART</h1>
        <p className="vsi-partners-intro">
          A structured learning framework for strengthening the knowledge, practical skills,
          professional conduct and leadership capacity of VSI volunteers. The chart outlines
          the programme areas and their alignment with the Sustainable Development Goals and
          African Union Agenda 2063.
        </p>
      </header>
      <section className="vsi-partners-register" aria-labelledby="vsi-pdp-register-title">
        <div className="vsi-partners-section-heading">
          <h2 id="vsi-pdp-register-title">PROFESSIONAL DEVELOPMENT PROGRAMME REGISTER</h2>
          <span>15 PROGRAMME AREAS</span>
        </div>
        <div className="vsi-partners-table-wrap">
          <table className="vsi-partners-table vsi-pdp-table">
            <thead>
              <tr>
                <th scope="col">Programme Code</th>
                <th scope="col">Course / Training Programme</th>
                <th scope="col">Thematic Area</th>
                <th scope="col">SDG Alignment</th>
                <th scope="col">AU AGENDA 2063 ALIGNMENT</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(([code,title,theme,sdgs,agenda]) => (
                <tr key={code}>
                  <td data-label="Programme Code">{code}</td>
                  <td data-label="Course / Training Programme">{title}</td>
                  <td data-label="Thematic Area">{theme}</td>
                  <td data-label="SDG Alignment">{sdgs}</td>
                  <td data-label="AU Agenda 2063 Alignment">{agenda}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="vsi-pdp-note">
          Programme codes and descriptions follow VSI’s professional development activity
          catalogue. Specific training dates, delivery arrangements and participation
          requirements may be communicated separately for each activity.
        </p>
      </section>
    </main>
  );
}
