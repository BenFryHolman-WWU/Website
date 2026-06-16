import './Resume.css';

const RESUME_PDF = '/updated_resume_BFH.pdf';

const EXPERIENCE = [
  {
    title: 'Peer Advisor',
    org: 'Western Washington University Student Business Office — Bellingham, WA',
    date: 'November 2022 – Present',
    bullets: [
      'Train and onboard new student employees on office procedures, student support workflows, and internal systems.',
      'Work on outreach reports and write queries to review student account information and support office operations.',
      'Create tutorial videos for office processes and student resources published on WWU websites.',
      'Provide direct support to students by answering questions, resolving account issues, and communicating clearly.',
    ],
  },
  {
    title: 'Basketball Referee / Scorekeeper',
    org: 'Bellingham Parks and Recreation — Bellingham, WA',
    date: 'September 2025 – Present',
    bullets: [
      'Officiate adult league basketball games while maintaining control in high-pressure situations.',
      'Manage technical fouls, ejections, and conflict resolution with professionalism and composure.',
      'Scorekeep accurately and assist with court and game setup to support smooth league operations.',
    ],
  },
  {
    title: 'Event Operations / Guest Services Staff',
    org: 'Seattle Mariners — Seattle, WA',
    date: 'May 2021 – October 2023',
    bullets: [
      'Supported game-day and event operations assisting with guest flow, promotions, and attraction setup.',
      'Verified vaccination documentation during the 2021 season in accordance with venue health protocols.',
      'Trained new staff on operating fan attractions including Kids Corner, Kids Club, and Speed Pitch.',
      'Used radio communication protocols to coordinate with staff during games, concerts, and promotional events.',
    ],
  },
];

const EDUCATION = [
  {
    title: 'B.S. in Computer Science, Minor in Mathematics',
    org: 'Western Washington University — Bellingham, WA',
    date: 'Expected 2026',
    bullets: [
      'CS Departmental Scholarship Recipient, 2025–2026',
      'Western Award for Excellence, 2022–2023',
      'Relevant Coursework: Database Systems, Data Structures, Analysis of Algorithms I/II, Object Oriented Design',
    ],
  },
];

const SKILLS = [
  { category: 'Languages', items: ['Java', 'Python', 'C'] },
  { category: 'Frameworks & Libraries', items: ['Pandas', 'scikit-learn', 'PyQt6', 'Matplotlib', 'PyQtGraph'] },
  { category: 'Core Skills', items: ['OOP', 'Data Structures', 'Database Fundamentals', 'Data Cleaning', 'Data Visualization'] },
  { category: 'Leadership', items: ['FRC Team 2928 Programming Lead (2022)'] },
];

export default function Resume() {
  return (
    <main className="page">
      <div className="resume-title-row">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Resume</h1>
        {RESUME_PDF && (
          <a href={RESUME_PDF} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            Download PDF
          </a>
        )}
      </div>
      <p className="page-subtitle">My experience, education, and skills.</p>

      {/* Education */}
      <section className="resume-section">
        <h2 className="resume-section-title">Education</h2>
        {EDUCATION.map((entry, i) => (
          <div className="resume-entry" key={i}>
            <div className="resume-entry-header">
              <span className="resume-entry-title">{entry.title}</span>
              <span className="resume-entry-date">{entry.date}</span>
            </div>
            <div className="resume-entry-org">{entry.org}</div>
            {entry.bullets.length > 0 && (
              <ul>
                {entry.bullets.map((b, j) => <li key={j}>{b}</li>)}
              </ul>
            )}
          </div>
        ))}
      </section>

      <hr className="divider" />

      {/* Experience */}
      <section className="resume-section">
        <h2 className="resume-section-title">Experience</h2>
        {EXPERIENCE.map((entry, i) => (
          <div className="resume-entry" key={i}>
            <div className="resume-entry-header">
              <span className="resume-entry-title">{entry.title}</span>
              <span className="resume-entry-date">{entry.date}</span>
            </div>
            <div className="resume-entry-org">{entry.org}</div>
            {entry.bullets.length > 0 && (
              <ul>
                {entry.bullets.map((b, j) => <li key={j}>{b}</li>)}
              </ul>
            )}
          </div>
        ))}
      </section>

      <hr className="divider" />

      {/* Skills */}
      <section className="resume-section">
        <h2 className="resume-section-title">Skills</h2>
        <div className="skills-grid">
          {SKILLS.map((group, i) => (
            <div className="skills-group" key={i}>
              <h4>{group.category}</h4>
              <div>
                {group.items.map(item => (
                  <span className="tag" key={item}>{item}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
