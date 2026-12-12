import { createFileRoute } from "@tanstack/react-router";
import {
  AlertCircle,
  BookOpenCheck,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  ScanLine,
  Settings2,
  UsersRound,
  WalletCards,
} from "lucide-react";

const workspaceLinks = [
  { label: "Overview", icon: LayoutDashboard, active: true },
  { label: "Students", icon: UsersRound, active: false },
  { label: "Attendance", icon: ScanLine, active: false },
  { label: "Teachers", icon: BookOpenCheck, active: false },
  { label: "Finance", icon: WalletCards, active: false },
  { label: "Examinations", icon: ChartNoAxesCombined, active: false },
];

const administrationLinks = [
  { label: "Staff & access", icon: ClipboardList },
  { label: "School settings", icon: Settings2 },
];

const arrivalPeriods = [
  { period: "6:30–7:00", arrivals: "84", late: "0", width: "18%" },
  { period: "7:00–7:30", arrivals: "473", late: "17", width: "100%" },
  { period: "7:30–8:00", arrivals: "159", late: "21", width: "34%" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Principal overview | School Operations" },
      {
        name: "description",
        content: "A calm, clear overview of school operations for principals.",
      },
      { property: "og:title", content: "Principal overview | School Operations" },
      {
        property: "og:description",
        content: "A calm, clear overview of school operations for principals.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="school-app">
      <div className="school-frame">
        <aside className="school-sidebar" aria-label="School workspace navigation">
          <div className="school-wordmark">
            <span className="school-wordmark__name">School Operations</span>
            <span className="school-wordmark__descriptor">Institutional workspace</span>
          </div>

          <div className="school-switcher" aria-label="Current school: Demo School">
            <div className="school-switcher__copy">
              <span className="school-switcher__eyebrow">School workspace</span>
              <span className="school-switcher__name">Demo School</span>
            </div>
            <ChevronRight aria-hidden="true" size={14} />
          </div>

          <nav className="school-nav" aria-label="Main navigation">
            <div className="school-nav__group">
              <span className="sidebar-section-label">Workspace</span>
              {workspaceLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    aria-current={item.active ? "page" : undefined}
                    aria-label={item.active ? item.label : `${item.label}, preview only`}
                    className={`school-nav-link ${item.active ? "is-current" : "is-preview"}`}
                    disabled={!item.active}
                    key={item.label}
                    title={item.active ? undefined : "Module navigation is not active in this preview"}
                    type="button"
                  >
                    <span className="school-nav-link__icon">
                      <Icon aria-hidden="true" size={16} strokeWidth={1.7} />
                    </span>
                    <span>{item.label}</span>
                    {!item.active && <span className="school-nav-link__status">Preview</span>}
                  </button>
                );
              })}
            </div>

            <div className="school-nav__group">
              <span className="sidebar-section-label">Administration</span>
              {administrationLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    aria-label={`${item.label}, preview only`}
                    className="school-nav-link is-preview"
                    disabled
                    key={item.label}
                    title="Module navigation is not active in this preview"
                    type="button"
                  >
                    <span className="school-nav-link__icon">
                      <Icon aria-hidden="true" size={16} strokeWidth={1.7} />
                    </span>
                    <span>{item.label}</span>
                    <span className="school-nav-link__status">Preview</span>
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="school-sidebar__footer">
            <div className="sidebar-help">
              <CircleHelp aria-hidden="true" size={15} strokeWidth={1.7} />
              <span>Workspace guide</span>
            </div>
            <div className="sidebar-user">
              <span aria-hidden="true" className="sidebar-user__avatar">
                P
              </span>
              <div>
                <div className="sidebar-user__name">Principal view</div>
                <div className="sidebar-user__role">School administrator</div>
              </div>
            </div>
          </div>
        </aside>

        <main className="school-main">
          <header className="school-topbar">
            <div className="school-breadcrumb" aria-label="Breadcrumb">
              <span>Principal workspace</span>
              <ChevronRight aria-hidden="true" size={13} />
              <span className="school-breadcrumb__current">Overview</span>
            </div>
            <div className="school-topbar__meta">
              <span className="school-date-label">
                <CalendarDays aria-hidden="true" size={14} strokeWidth={1.7} />
                Term II · 2026
              </span>
              <span className="school-demo-chip">
                <span aria-hidden="true" className="school-demo-chip__dot" />
                Demo environment
              </span>
            </div>
          </header>

          <div className="school-content">
            <div className="school-page-heading">
              <div>
                <p className="school-eyebrow">Management · Principal workspace</p>
                <h1 className="school-page-title">School overview</h1>
                <p className="school-page-subtitle">
                  A considered view of today’s operations and the details that need attention.
                </p>
              </div>
              <div className="school-date-stamp">Saturday · 12 December 2026</div>
            </div>

            <div className="school-demo-notice" role="note">
              <span aria-hidden="true" className="school-demo-chip__dot" />
              <span>
                <strong>Illustrative demo data.</strong> No real student, payment, or assessment
                records are connected.
              </span>
            </div>

            <section aria-labelledby="glance-heading">
              <div className="school-section-label">
                <span id="glance-heading">At a glance</span>
                <span className="school-section-label__detail">Today · sample figures</span>
              </div>
              <div className="school-metrics">
                <div className="school-metric">
                  <div className="school-metric__label">Active students</div>
                  <div className="school-metric__value">842</div>
                  <div className="school-metric__detail">Current school enrollment</div>
                </div>
                <div className="school-metric">
                  <div className="school-metric__label">Gate arrivals recorded</div>
                  <div className="school-metric__value">716</div>
                  <div className="school-metric__detail">
                    <strong>85%</strong> of enrollment · 38 recorded late
                  </div>
                </div>
                <div className="school-metric">
                  <div className="school-metric__label">Lessons completed</div>
                  <div className="school-metric__value">34 <span>of 42</span></div>
                  <div className="school-metric__detail">2 lessons have no update yet</div>
                </div>
              </div>
            </section>

            <section className="school-dashboard-grid" aria-label="Daily operations">
              <article className="school-panel">
                <div className="school-panel__inner">
                  <div className="school-panel__header">
                    <div>
                      <p className="school-eyebrow">Attendance · Today</p>
                      <h2 className="school-panel__heading">Morning arrivals</h2>
                      <p className="school-panel__caption">
                        Recorded scans by time window, with late arrivals shown separately.
                      </p>
                    </div>
                    <div className="school-panel__value">
                      716 / 842
                      <small>students recorded</small>
                    </div>
                  </div>

                  <table className="school-table">
                    <thead>
                      <tr>
                        <th scope="col">Time window</th>
                        <th scope="col">Arrivals</th>
                        <th scope="col">Late</th>
                        <th aria-label="Relative arrivals" scope="col" />
                      </tr>
                    </thead>
                    <tbody>
                      {arrivalPeriods.map((period) => (
                        <tr key={period.period}>
                          <td>{period.period}</td>
                          <td>{period.arrivals}</td>
                          <td className="is-muted">{period.late}</td>
                          <td>
                            <div
                              aria-hidden="true"
                              className="school-progress-track"
                              style={{ width: "72px", height: "4px" }}
                            >
                              <div
                                className="school-progress-track__fill"
                                style={{ width: period.width }}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="school-arrival-total">
                    <span>Total arrivals <strong>716</strong></span>
                    <span>Recorded late <strong>38</strong></span>
                  </div>
                  <div className="school-caution">
                    <AlertCircle aria-hidden="true" size={14} strokeWidth={1.8} />
                    <span>
                      126 students are <strong>not yet recorded</strong>. A missing scan is not a
                      confirmed absence.
                    </span>
                  </div>
                </div>
              </article>

              <article className="school-panel">
                <div className="school-panel__inner">
                  <div className="school-panel__header">
                    <div>
                      <p className="school-eyebrow">Teaching · Today</p>
                      <h2 className="school-panel__heading">Lesson progress</h2>
                      <p className="school-panel__caption">
                        Self-reported lesson status across today’s timetable.
                      </p>
                    </div>
                    <BookOpenCheck aria-hidden="true" color="var(--bronze)" size={18} strokeWidth={1.6} />
                  </div>

                  <div className="school-progress-row">
                    <div className="school-progress-row__number">
                      34 <span>/ 42 scheduled</span>
                    </div>
                    <span className="school-progress-row__percent">81%</span>
                  </div>
                  <div
                    aria-label="34 of 42 scheduled lessons marked complete"
                    aria-valuemax={42}
                    aria-valuemin={0}
                    aria-valuenow={34}
                    className="school-progress-track"
                    role="progressbar"
                  >
                    <div className="school-progress-track__fill" />
                  </div>

                  <div className="school-status-list">
                    <div className="school-status-row">
                      <span className="school-status-row__name">
                        <span aria-hidden="true" className="school-status-dot" />
                        Completed
                      </span>
                      <strong>34</strong>
                    </div>
                    <div className="school-status-row">
                      <span className="school-status-row__name">
                        <span aria-hidden="true" className="school-status-dot is-neutral" />
                        Scheduled ahead
                      </span>
                      <strong>6</strong>
                    </div>
                    <div className="school-status-row">
                      <span className="school-status-row__name">
                        <span aria-hidden="true" className="school-status-dot is-neutral" />
                        Not marked
                      </span>
                      <strong>2</strong>
                    </div>
                  </div>
                  <p className="school-panel__caption">
                    An unmarked lesson is not evidence that it was missed.
                  </p>
                </div>
              </article>
            </section>

            <section className="school-lower-grid" aria-label="Finance and academic overview">
              <article className="school-panel">
                <div className="school-panel__inner">
                  <div className="school-panel__header">
                    <div>
                      <p className="school-eyebrow">Finance · Term II</p>
                      <h2 className="school-panel__heading">Fee position</h2>
                    </div>
                    <WalletCards aria-hidden="true" color="var(--bronze)" size={18} strokeWidth={1.6} />
                  </div>
                  <div className="school-finance-summary">
                    <div className="school-finance-summary__item">
                      <div className="school-finance-summary__label">Billed</div>
                      <div className="school-finance-summary__value">KES 48.2m</div>
                    </div>
                    <div className="school-finance-summary__item">
                      <div className="school-finance-summary__label">Receipts allocated</div>
                      <div className="school-finance-summary__value">KES 37.6m</div>
                    </div>
                    <div className="school-finance-summary__item">
                      <div className="school-finance-summary__label">Outstanding</div>
                      <div className="school-finance-summary__value">KES 10.6m</div>
                    </div>
                  </div>
                  <div className="school-unmatched-row">
                    <span><strong>4 unmatched transactions</strong> · KES 76,500</span>
                    <span className="school-unmatched-row__status">Needs review</span>
                  </div>
                </div>
              </article>

              <article className="school-panel">
                <div className="school-panel__inner">
                  <div className="school-panel__header">
                    <div>
                      <p className="school-eyebrow">Examinations · Latest published</p>
                      <h2 className="school-panel__heading">Academic snapshot</h2>
                    </div>
                    <GraduationCap aria-hidden="true" color="var(--bronze)" size={19} strokeWidth={1.6} />
                  </div>
                  <div className="school-assessment">
                    <div>
                      <div className="school-assessment__name">Form 3 · End-of-term assessment</div>
                      <div className="school-assessment__detail">
                        432 of 458 students have published results
                      </div>
                    </div>
                    <div className="school-assessment__score">
                      63.8%
                      <small>Cohort mean</small>
                    </div>
                  </div>
                  <p className="school-panel__caption">
                    Coverage is shown so the average is read in context.
                  </p>
                </div>
              </article>
            </section>

            <div className="school-bottom-note">
              <span className="school-bottom-note__label">Preview only</span>
              <span>Figures are illustrative; no live student, attendance, finance, or exam records are connected.</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}