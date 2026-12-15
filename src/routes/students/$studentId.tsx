import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  GraduationCap,
  HeartPulse,
  MapPin,
  Pencil,
  Phone,
  QrCode,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

import { SchoolSidebar } from "@/components/school-sidebar";
import { ClassAssignmentDialog } from "@/components/students/class-assignment-dialog";
import { StudentFormDialog } from "@/components/students/student-form-dialog";
import { StudentIdCard, StudentIdDialog } from "@/components/students/student-id-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buildStudentQrPayload, getClassTeacher, getFullName, getInitials } from "@/data/students";
import { useStudents } from "@/lib/students-store";

export const Route = createFileRoute("/students/$studentId")({
  head: () => ({
    meta: [
      { title: "Student profile | ElimuOps" },
      {
        name: "description",
        content: "Individual student profile, class assignment history, and QR-enabled ID card.",
      },
    ],
  }),
  component: StudentProfilePage,
});

function StudentProfilePage() {
  const { studentId } = Route.useParams();
  return <StudentProfileView studentId={studentId} />;
}

export function StudentProfileView({ studentId }: { studentId: string }) {
  const { getStudent } = useStudents();
  const student = getStudent(studentId);

  const [editOpen, setEditOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [idDialogOpen, setIdDialogOpen] = useState(false);
  const [cardSide, setCardSide] = useState<"front" | "back">("front");

  if (!student) {
    return (
      <div className="school-app">
        <div className="school-frame">
          <SchoolSidebar activeSection="students" />
          <main className="school-main">
            <header className="school-topbar">
              <div className="school-breadcrumb" aria-label="Breadcrumb">
                <Link className="school-breadcrumb__link" to="/">
                  Principal workspace
                </Link>
                <ChevronRight aria-hidden="true" size={13} />
                <Link className="school-breadcrumb__link" to="/students">
                  Students
                </Link>
                <ChevronRight aria-hidden="true" size={13} />
                <span className="school-breadcrumb__current">Record not found</span>
              </div>
            </header>
            <div className="school-content">
              <section className="school-panel">
                <div className="school-panel__inner space-y-4">
                  <p className="school-eyebrow">Student Registry</p>
                  <h1 className="school-panel__heading">Student record not found</h1>
                  <p className="text-xs text-muted-foreground">
                    No student matching <strong>{studentId}</strong> exists in the current register.
                  </p>
                  <Button asChild className="rounded-sm" size="sm">
                    <Link to="/students">
                      <ArrowLeft size={14} />
                      Return to student directory
                    </Link>
                  </Button>
                </div>
              </section>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const fullName = getFullName(student);
  const initials = getInitials(student);
  const classTeacher = getClassTeacher(student.form, student.stream);
  const qrPayload = buildStudentQrPayload(student);

  return (
    <div className="school-app">
      <div className="school-frame">
        <SchoolSidebar activeSection="students" />

        <main className="school-main">
          <header className="school-topbar">
            <div className="school-breadcrumb" aria-label="Breadcrumb">
              <Link className="school-breadcrumb__link" to="/">
                Principal workspace
              </Link>
              <ChevronRight aria-hidden="true" size={13} />
              <Link className="school-breadcrumb__link" to="/students">
                Students
              </Link>
              <ChevronRight aria-hidden="true" size={13} />
              <span className="school-breadcrumb__current">{fullName}</span>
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
            <div className="mb-4">
              <Link className="students-back-link" to="/students">
                <ArrowLeft aria-hidden="true" size={13} />
                Back to student directory
              </Link>
            </div>

            <div className="school-page-heading">
              <div className="flex items-start gap-4">
                <span aria-hidden="true" className="student-profile-monogram">
                  {initials}
                </span>
                <div>
                  <p className="school-eyebrow">
                    {student.admissionNumber} · {student.form} {student.stream}
                  </p>
                  <h1 className="school-page-title">{fullName}</h1>
                  <p className="school-page-subtitle">
                    {student.residency} · {student.house} House · {student.county} County · Class
                    teacher: {classTeacher}
                  </p>
                </div>
              </div>

              <div className="students-heading-actions">
                <Button
                  className="rounded-sm"
                  onClick={() => setAssignOpen(true)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <GraduationCap size={14} />
                  Assign class &amp; stream
                </Button>
                <Button
                  className="rounded-sm"
                  onClick={() => setEditOpen(true)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <Pencil size={14} />
                  Edit record
                </Button>
                <Button
                  className="rounded-sm"
                  onClick={() => setIdDialogOpen(true)}
                  size="sm"
                  type="button"
                >
                  <QrCode size={14} />
                  QR ID card
                </Button>
              </div>
            </div>

            <div className="school-demo-notice" role="note">
              <span aria-hidden="true" className="school-demo-chip__dot" />
              <span>
                <strong>Illustrative demo profile.</strong> Details, NEMIS UPI, and guardian phone
                numbers belong to a synthetic Kenyan student record.
              </span>
            </div>

            <section aria-labelledby="profile-overview-heading">
              <div className="school-section-label">
                <span id="profile-overview-heading">Academic standing</span>
                <span className="school-section-label__detail">
                  Admitted {student.admissionDate}
                </span>
              </div>
              <div className="school-metrics">
                <div className="school-metric">
                  <div className="school-metric__label">Unique admission no.</div>
                  <div className="school-metric__value font-mono text-2xl">
                    {student.admissionNumber}
                  </div>
                  <div className="school-metric__detail">NEMIS ref: {student.upiNumber}</div>
                </div>
                <div className="school-metric">
                  <div className="school-metric__label">Current class &amp; stream</div>
                  <div className="school-metric__value">
                    {student.form} · {student.stream}
                  </div>
                  <div className="school-metric__detail">
                    <strong>{student.residency}</strong> · {student.house} House
                  </div>
                </div>
                <div className="school-metric">
                  <div className="school-metric__label">Enrollment status</div>
                  <div className="school-metric__value flex items-center gap-3">
                    <span>{student.status}</span>
                    <Badge
                      className={`students-status-badge ${
                        student.status === "Active"
                          ? "is-active"
                          : student.status === "On leave"
                            ? "is-leave"
                            : "is-transferred"
                      }`}
                      variant="outline"
                    >
                      Verified
                    </Badge>
                  </div>
                  <div className="school-metric__detail">ID card issued {student.idIssuedAt}</div>
                </div>
              </div>
            </section>

            <section className="school-dashboard-grid" aria-label="Student details and QR ID">
              <div className="space-y-4">
                <article className="school-panel">
                  <div className="school-panel__inner">
                    <div className="school-panel__header">
                      <div>
                        <p className="school-eyebrow">Profile · Personal &amp; Entry</p>
                        <h2 className="school-panel__heading">Biographical details</h2>
                      </div>
                      <UserCheck
                        aria-hidden="true"
                        color="var(--bronze)"
                        size={18}
                        strokeWidth={1.6}
                      />
                    </div>

                    <dl className="student-detail-grid">
                      <div className="student-detail-item">
                        <dt>Full name</dt>
                        <dd>{fullName}</dd>
                      </div>
                      <div className="student-detail-item">
                        <dt>Gender</dt>
                        <dd>{student.gender}</dd>
                      </div>
                      <div className="student-detail-item">
                        <dt>Date of birth</dt>
                        <dd>{student.dateOfBirth}</dd>
                      </div>
                      <div className="student-detail-item">
                        <dt>Admission date</dt>
                        <dd>{student.admissionDate}</dd>
                      </div>
                      <div className="student-detail-item">
                        <dt>Home county &amp; sub-county</dt>
                        <dd className="inline-flex items-center gap-1.5">
                          <MapPin aria-hidden="true" className="text-muted-foreground" size={12} />
                          {student.county}, {student.subCounty}
                        </dd>
                      </div>
                      <div className="student-detail-item">
                        <dt>KCPE / Entry score</dt>
                        <dd>
                          {student.kcpeScore !== null
                            ? `${student.kcpeScore} / 500`
                            : "Not recorded"}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </article>

                <article className="school-panel">
                  <div className="school-panel__inner">
                    <div className="school-panel__header">
                      <div>
                        <p className="school-eyebrow">Contacts · Care &amp; Clinic</p>
                        <h2 className="school-panel__heading">Guardian &amp; medical notes</h2>
                      </div>
                      <Phone aria-hidden="true" color="var(--bronze)" size={18} strokeWidth={1.6} />
                    </div>

                    <dl className="student-detail-grid">
                      <div className="student-detail-item">
                        <dt>Primary guardian</dt>
                        <dd>
                          {student.guardianName} ({student.guardianRelationship})
                        </dd>
                      </div>
                      <div className="student-detail-item">
                        <dt>Guardian mobile</dt>
                        <dd>{student.guardianPhone}</dd>
                      </div>
                      <div className="student-detail-item">
                        <dt>Guardian email</dt>
                        <dd>{student.guardianEmail || "Not supplied"}</dd>
                      </div>
                      <div className="student-detail-item">
                        <dt>Emergency contact</dt>
                        <dd>
                          {student.emergencyContactName} · {student.emergencyContactPhone}
                        </dd>
                      </div>
                    </dl>

                    <div className="school-caution mt-4">
                      <HeartPulse aria-hidden="true" size={14} strokeWidth={1.8} />
                      <span>
                        <strong>Clinic / dietary note:</strong> {student.medicalNotes}
                      </span>
                    </div>
                  </div>
                </article>

                <article className="school-panel">
                  <div className="school-panel__inner">
                    <div className="school-panel__header">
                      <div>
                        <p className="school-eyebrow">Placements · Audit Trail</p>
                        <h2 className="school-panel__heading">Class &amp; stream history</h2>
                        <p className="school-panel__caption">
                          Every cohort promotion and stream transfer is tracked against this record.
                        </p>
                      </div>
                      <Button
                        className="h-8 rounded-sm text-xs"
                        onClick={() => setAssignOpen(true)}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        Reassign
                      </Button>
                    </div>

                    <table className="school-table">
                      <thead>
                        <tr>
                          <th scope="col">Term</th>
                          <th scope="col">Placement</th>
                          <th scope="col">Effective</th>
                          <th scope="col">Note</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...student.assignmentHistory].reverse().map((entry) => (
                          <tr key={entry.id}>
                            <td>{entry.term}</td>
                            <td className="font-medium">
                              {entry.form} · {entry.stream}
                            </td>
                            <td className="is-muted">{entry.effectiveDate}</td>
                            <td className="is-muted">{entry.note}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>
              </div>

              <div className="space-y-4">
                <article className="school-panel">
                  <div className="school-panel__inner">
                    <div className="school-panel__header">
                      <div>
                        <p className="school-eyebrow">Gate &amp; Library · QR ID</p>
                        <h2 className="school-panel__heading">Student ID card</h2>
                        <p className="school-panel__caption">
                          Unique QR code bound to {student.admissionNumber}.
                        </p>
                      </div>
                      <ShieldCheck
                        aria-hidden="true"
                        color="var(--bronze)"
                        size={18}
                        strokeWidth={1.6}
                      />
                    </div>

                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="inline-flex rounded-sm border border-border bg-muted p-0.5">
                        <button
                          className={`cursor-pointer rounded-xs px-2.5 py-1 text-[11px] font-medium ${
                            cardSide === "front"
                              ? "bg-card text-foreground shadow-2xs"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                          onClick={() => setCardSide("front")}
                          type="button"
                        >
                          Front
                        </button>
                        <button
                          className={`cursor-pointer rounded-xs px-2.5 py-1 text-[11px] font-medium ${
                            cardSide === "back"
                              ? "bg-card text-foreground shadow-2xs"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                          onClick={() => setCardSide("back")}
                          type="button"
                        >
                          Back
                        </button>
                      </div>
                      <Button
                        className="h-7 rounded-sm text-xs"
                        onClick={() => setIdDialogOpen(true)}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        Print / Export
                      </Button>
                    </div>

                    <StudentIdCard side={cardSide} student={student} />

                    <div className="mt-4 rounded-sm border border-border bg-muted/60 px-3 py-2">
                      <div className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                        Encoded QR payload
                      </div>
                      <code className="mt-1 block break-all text-[11px] text-foreground">
                        {qrPayload}
                      </code>
                    </div>
                  </div>
                </article>
              </div>
            </section>

            <div className="school-bottom-note">
              <span className="school-bottom-note__label">Demo profile</span>
              <span>
                Changes made here update your local browser session across the student directory and
                QR ID card.
              </span>
            </div>
          </div>
        </main>
      </div>

      <StudentFormDialog onOpenChange={setEditOpen} open={editOpen} student={student} />

      <ClassAssignmentDialog
        onOpenChange={setAssignOpen}
        open={assignOpen}
        targetStudents={[student]}
      />

      <StudentIdDialog onOpenChange={setIdDialogOpen} open={idDialogOpen} student={student} />
    </div>
  );
}
