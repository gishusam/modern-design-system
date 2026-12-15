import {
  BookOpenCheck,
  ChartNoAxesCombined,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  LayoutDashboard,
  ScanLine,
  Settings2,
  UsersRound,
  WalletCards,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

type ActiveSection = "overview" | "students" | "finance";

export function SchoolSidebar({ activeSection }: { activeSection: ActiveSection }) {
  const isOverview = activeSection === "overview";
  const isStudents = activeSection === "students";
  const isFinance = activeSection === "finance";

  return (
    <aside className="school-sidebar" aria-label="School workspace navigation">
      <div className="school-wordmark">
        <span className="school-wordmark__name">ElimuOps</span>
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
          <Link
            aria-current={isOverview ? "page" : undefined}
            className={`school-nav-link ${isOverview ? "is-current" : ""}`}
            to="/"
          >
            <span className="school-nav-link__icon">
              <LayoutDashboard aria-hidden="true" size={16} strokeWidth={1.7} />
            </span>
            <span>Overview</span>
          </Link>
          <Link
            aria-current={isStudents ? "page" : undefined}
            className={`school-nav-link ${isStudents ? "is-current" : ""}`}
            to="/students"
          >
            <span className="school-nav-link__icon">
              <UsersRound aria-hidden="true" size={16} strokeWidth={1.7} />
            </span>
            <span>Students</span>
          </Link>
          <PreviewLink icon={ScanLine} label="Attendance" />
          <PreviewLink icon={BookOpenCheck} label="Teachers" />
          <Link
            aria-current={isFinance ? "page" : undefined}
            className={`school-nav-link ${isFinance ? "is-current" : ""}`}
            to="/finance"
          >
            <span className="school-nav-link__icon">
              <WalletCards aria-hidden="true" size={16} strokeWidth={1.7} />
            </span>
            <span>Finance</span>
          </Link>
          <PreviewLink icon={ChartNoAxesCombined} label="Examinations" />
        </div>

        <div className="school-nav__group">
          <span className="sidebar-section-label">Administration</span>
          <PreviewLink icon={ClipboardList} label="Staff & access" />
          <PreviewLink icon={Settings2} label="School settings" />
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
  );
}

function PreviewLink({ icon: Icon, label }: { icon: typeof UsersRound; label: string }) {
  return (
    <button
      aria-label={`${label}, preview only`}
      className="school-nav-link is-preview"
      disabled
      title="Module navigation is not active in this preview"
      type="button"
    >
      <span className="school-nav-link__icon">
        <Icon aria-hidden="true" size={16} strokeWidth={1.7} />
      </span>
      <span>{label}</span>
      <span className="school-nav-link__status">Preview</span>
    </button>
  );
}
