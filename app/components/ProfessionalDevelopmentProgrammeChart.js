const completedCourses = [
  {
    title: "Safeguarding, Protection and Staff Conduct Training",
    code: "FAHR-PDP-009",
    volunteers: [
      "Alice mulele", "Bweupe Christina", "CHAPESHAMANO HAGGAI CHONGWE", "Chilando Blessings",
      "Deborah Hamuka Mulenga", "Delroy Ngoma", "Esther simwanza", "Ineli Ngulube",
      "Ivy Nambeye", "Joy Wakunguma", "Kalenga Chilupe", "Langson Phiri",
      "Lisa Mutale", "Lisa Mutema", "Mazuba Ngambi", "Memory Nachilima",
      "Mildred Katunga", "Mirriam kasanda", "MONDE MWALUSI", "Musanda Chiholyonga",
      "Musonda Mwalula", "Musowe Maluba", "Natalie Milambo", "Natasha Mulenga",
      "Nelly Sigwidi", "Niza Nakanyika", "Oladeji godliness", "Patience Namukonda",
      "Prominent Nyasha Jena", "Rabecca Chipope", "Rabecca Zulu", "Rosariah Mabo",
      "Saiton Zulu", "Sarah Kauta", "Sepo Muyamwa", "Sumis Banda",
      "Timothy Kakhobwe", "Womba kangelu",
    ],
  },
  {
    title: "Foundations of Mental Health and Psychosocial Support",
    code: "FAHR-PDP-013",
    volunteers: [
      "Chilando Blessings", "Joy Wakunguma", "Julia Mulenga", "Kalenga Chilupe",
      "Langson Phiri", "Lisa Mutema", "MONDE MWALUSI", "MutintaSiamate",
      "Natalie Milambo", "Niza Nakanyika", "Priscilla Kapya", "Rosariah Mabo",
      "Sarah Kauta", "Sepo Muyamwa", "Timothy Kakhobwe",
    ],
  },
  {
    title: "Foundations of Project Management",
    code: "FAHR-PDP-014",
    volunteers: [
      "Ashley Kalepa", "Chilando Blessings", "Chilufya chisanga", "Joy Wakunguma",
      "Kalenga Chilupe", "Langson Phiri", "Lisa Mutema", "MONDE MWALUSI",
      "Natalie Milambo", "Rabecca Chipope", "Rosariah Mabo", "Sarah Kauta",
      "Timothy Kakhobwe",
    ],
  },
  {
    title: "Adolescent HIV Management",
    code: "FAHR-PDP-015",
    volunteers: [
      "Langson Phiri", "Matthews Lungu", "Prominent Nyasha Jena", "Sarah Kauta",
    ],
  },
];

export default function ProfessionalDevelopmentProgrammeChart() {
  const totalCompletions = completedCourses.reduce((sum, course) => sum + course.volunteers.length, 0);
  const uniqueVolunteers = new Set(completedCourses.flatMap((course) => course.volunteers.map((name) => name.trim().toLowerCase()))).size;

  return (
    <main className="vsi-partners-workspace vsi-pdp-workspace">
      <header className="vsi-partners-heading vsi-pdp-page-heading">
        <p className="vsi-partners-kicker">VOLUNTEER CAPACITY BUILDING</p>
        <p className="vsi-partners-intro">
          A record of VSI volunteers who completed the professional development courses listed below.
        </p>
        <div className="vsi-pdp-meta-row">
          <div className="vsi-pdp-period" aria-label="Reporting period">
            <span>REPORTING PERIOD</span>
            <strong>1 SEPTEMBER – 31 DECEMBER 2026</strong>
          </div>
          <div className="vsi-pdp-summary" aria-label="Completion summary">
            <div><strong>{uniqueVolunteers}</strong><span>Distinct volunteers on this register</span></div>
            <div><strong>{totalCompletions}</strong><span>Course completions in this period</span></div>
          </div>
        </div>
      </header>

      <section className="vsi-partners-register" aria-labelledby="vsi-pdp-register-title">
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
                    <tbody>{course.volunteers.map((name, index) => (
                      <tr key={name}><td data-label="No.">{index + 1}</td><td data-label="Volunteer name">{name}</td></tr>
                    ))}</tbody>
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
                    <tbody>{course.volunteers.map((name, index) => (
                      <tr key={name}><td data-label="No.">{index + 1}</td><td data-label="Volunteer name">{name}</td></tr>
                    ))}</tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>
        </div>
        <p className="vsi-pdp-note">
          Each volunteer is listed once under each course completed. A volunteer who
          completed more than one course therefore appears in more than one course table.
        </p>
      </section>
    </main>
  );
}
