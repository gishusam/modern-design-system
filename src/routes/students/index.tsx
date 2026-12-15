import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpDown,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Layers,
  Pencil,
  QrCode,
  RotateCcw,
  Search,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { SchoolSidebar } from "@/components/school-sidebar";
import { ClassAssignmentDialog } from "@/components/students/class-assignment-dialog";
import { StudentFormDialog } from "@/components/students/student-form-dialog";
import { StudentIdDialog } from "@/components/students/student-id-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FORM_LEVELS,
  RESIDENCY_TYPES,
  STREAM_NAMES,
  STUDENT_STATUSES,
  getFullName,
  getInitials,
  type FormLevel,
  type ResidencyType,
  type StreamName,
  type Student,
  type StudentStatus,
} from "@/data/students";
import { useStudents } from "@/lib/students-store";

type SortKey = "admission" | "name" | "class";

export const Route = createFileRoute("/students/")({
  head: () => ({
    meta: [
      { title: "Student directory | ElimuOps" },
      {
        name: "description",
        content:
          "Searchable Kenyan school student directory with class placements, registration, and QR-enabled IDs.",
      },
      { property: "og:title", content: "Student directory | ElimuOps" },
      {
        property: "og:description",
        content:
          "Searchable Kenyan school student directory with class placements, registration, and QR-enabled IDs.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StudentsDirectoryPage,
});

export function StudentsDirectoryPage() {
  const { students, hasCustomChanges, resetDemoStudents } = useStudents();

  const [searchQuery, setSearchQuery] = useState("");
  const [formFilter, setFormFilter] = useState<"all" | FormLevel>("all");
  const [streamFilter, setStreamFilter] = useState<"all" | StreamName>("all");
  const [residencyFilter, setResidencyFilter] = useState<"all" | ResidencyType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | StudentStatus>("all");
  const [sortBy, setSortBy] = useState<SortKey>("admission");
  const [pageSize, setPageSize] = useState(8);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [idDialogStudent, setIdDialogStudent] = useState<Student | null>(null);
  const [assignTargets, setAssignTargets] = useState<Student[]>([]);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = students.filter((student) => {
      if (formFilter !== "all" && student.form !== formFilter) return false;
      if (streamFilter !== "all" && student.stream !== streamFilter) return false;
      if (residencyFilter !== "all" && student.residency !== residencyFilter) return false;
      if (statusFilter !== "all" && student.status !== statusFilter) return false;

      if (!query) return true;

      const haystack = [
        getFullName(student),
        student.admissionNumber,
        student.upiNumber,
        student.guardianName,
        student.guardianPhone,
        student.county,
        `${student.form} ${student.stream}`,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });

    const sorted = [...matched];
    sorted.sort((a, b) => {
      if (sortBy === "name") {
        return getFullName(a).localeCompare(getFullName(b));
      }
      if (sortBy === "class") {
        const classCmp = `${a.form} ${a.stream}`.localeCompare(`${b.form} ${b.stream}`);
        return classCmp !== 0 ? classCmp : a.admissionNumber.localeCompare(b.admissionNumber);
      }
      return a.admissionNumber.localeCompare(b.admissionNumber);
    });

    return sorted;
  }, [formFilter, residencyFilter, searchQuery, sortBy, statusFilter, streamFilter, students]);

  // Reset to page 1 when filter criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, formFilter, streamFilter, residencyFilter, statusFilter, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + pageSize);

  const summary = useMemo(() => {
    let active = 0;
    let boarders = 0;
    let dayScholars = 0;
    const byForm: Record<FormLevel, number> = {
      "Form 1": 0,
      "Form 2": 0,
      "Form 3": 0,
      "Form 4": 0,
    };

    for (const student of students) {
      if (student.status === "Active") active++;
      if (student.residency === "Boarder") boarders++;
      else dayScholars++;
      byForm[student.form]++;
    }

    return {
      total: students.length,
      active,
      boarders,
      dayScholars,
      byForm,
    };
  }, [students]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    formFilter !== "all" ||
    streamFilter !== "all" ||
    residencyFilter !== "all" ||
    statusFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setFormFilter("all");
    setStreamFilter("all");
    setResidencyFilter("all");
    setStatusFilter("all");
  };

  const pageIds = paginatedStudents.map((s) => s.id);
  const allOnPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

  const toggleSelectPage = (checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    } else {
      const pageSet = new Set(pageIds);
      setSelectedIds((prev) => prev.filter((id) => !pageSet.has(id)));
    }
  };

  const toggleSelectRow = (id: string, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((item) => item !== id),
    );
  };

  const selectedStudents = useMemo(
    () => students.filter((student) => selectedIds.includes(student.id)),
    [selectedIds, students],
  );

  const openNewRegistration = () => {
    setEditingStudent(null);
    setFormDialogOpen(true);
  };

  const openEditStudent = (student: Student) => {
    setEditingStudent(student);
    setFormDialogOpen(true);
  };

  const openAssignDialog = (targets: Student[]) => {
    setAssignTargets(targets);
    setAssignDialogOpen(true);
  };

  const handleResetDemo = () => {
    resetDemoStudents();
    setSelectedIds([]);
    toast.success("Restored default synthetic Kenyan school roster.");
  };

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
              <span className="school-breadcrumb__current">Students</span>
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
                <p className="school-eyebrow">Operations · Student Registry</p>
                <h1 className="school-page-title">Student directory</h1>
                <p className="school-page-subtitle">
                  Searchable student register, class and stream assignments, unique admission
                  numbers, and QR-enabled student IDs.
                </p>
              </div>
              <div className="students-heading-actions">
                {hasCustomChanges && (
                  <Button
                    className="rounded-sm"
                    onClick={handleResetDemo}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <RotateCcw size={14} />
                    Reset demo
                  </Button>
                )}
                <Button
                  className="rounded-sm"
                  onClick={openNewRegistration}
                  size="sm"
                  type="button"
                >
                  <UserPlus size={14} />
                  Register student
                </Button>
              </div>
            </div>

            <div className="school-demo-notice" role="note">
              <span aria-hidden="true" className="school-demo-chip__dot" />
              <span>
                <strong>Illustrative demo data.</strong> All Kenyan student names, admission
                numbers, NEMIS references, and guardian contacts are synthetic examples stored in
                your browser session.
              </span>
            </div>

            <section aria-labelledby="students-summary-heading">
              <div className="school-section-label">
                <span id="students-summary-heading">Enrollment summary</span>
                <span className="school-section-label__detail">
                  Demo School · sample cohort register
                </span>
              </div>
              <div className="school-metrics students-metrics">
                <div className="school-metric">
                  <div className="school-metric__label">Registered students</div>
                  <div className="school-metric__value">{summary.total}</div>
                  <div className="school-metric__detail">
                    <strong>{summary.active}</strong> active · {summary.total - summary.active}{" "}
                    leave / transferred
                  </div>
                </div>
                <div className="school-metric">
                  <div className="school-metric__label">Residency split</div>
                  <div className="school-metric__value">
                    {summary.boarders} <span>boarders</span>
                  </div>
                  <div className="school-metric__detail">
                    <strong>{summary.dayScholars}</strong> day scholars across 4 houses
                  </div>
                </div>
                <div className="school-metric">
                  <div className="school-metric__label">Class streams</div>
                  <div className="school-metric__value">16</div>
                  <div className="school-metric__detail">Forms 1–4 · North, South, East, West</div>
                </div>
                <div className="school-metric">
                  <div className="school-metric__label">QR ID readiness</div>
                  <div className="school-metric__value">100%</div>
                  <div className="school-metric__detail">Unique admission codes verified</div>
                </div>
              </div>
            </section>

            <section aria-label="Filter by form level" className="students-form-strip">
              {FORM_LEVELS.map((level) => {
                const isSelected = formFilter === level;
                return (
                  <button
                    aria-pressed={isSelected}
                    className={`students-form-pill ${isSelected ? "is-active" : ""}`}
                    key={level}
                    onClick={() => setFormFilter(isSelected ? "all" : level)}
                    type="button"
                  >
                    <div>
                      <span className="students-form-pill__label">{level}</span>
                      <span className="students-form-pill__meta">4 streams</span>
                    </div>
                    <span className="students-form-pill__count">{summary.byForm[level]}</span>
                  </button>
                );
              })}
            </section>

            <section className="school-panel" aria-labelledby="directory-table-heading">
              <div className="school-panel__inner">
                <div className="school-panel__header">
                  <div>
                    <p className="school-eyebrow">Directory · Term II 2026</p>
                    <h2 className="school-panel__heading" id="directory-table-heading">
                      Student register
                    </h2>
                    <p className="school-panel__caption">
                      Select a student to open their full profile, update class placement, or issue
                      a QR-enabled ID card.
                    </p>
                  </div>
                  <div className="school-panel__value">
                    {filteredStudents.length} {filteredStudents.length === 1 ? "record" : "records"}
                    <small>
                      {hasActiveFilters ? `Filtered from ${students.length}` : "All cohorts"}
                    </small>
                  </div>
                </div>

                <div className="students-toolbar">
                  <div className="students-search-wrap">
                    <Search aria-hidden="true" className="students-search-icon" size={14} />
                    <Input
                      aria-label="Search students"
                      className="h-9 rounded-sm bg-background pl-8 text-xs"
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search name, admission no., UPI, guardian, or county..."
                      value={searchQuery}
                    />
                  </div>

                  <div className="students-filters">
                    <Select
                      onValueChange={(val) => setFormFilter(val as "all" | FormLevel)}
                      value={formFilter}
                    >
                      <SelectTrigger
                        aria-label="Filter by form"
                        className="h-9 w-[124px] rounded-sm bg-background text-xs"
                      >
                        <SelectValue placeholder="All forms" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All forms</SelectItem>
                        {FORM_LEVELS.map((level) => (
                          <SelectItem key={level} value={level}>
                            {level}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select
                      onValueChange={(val) => setStreamFilter(val as "all" | StreamName)}
                      value={streamFilter}
                    >
                      <SelectTrigger
                        aria-label="Filter by stream"
                        className="h-9 w-[132px] rounded-sm bg-background text-xs"
                      >
                        <SelectValue placeholder="All streams" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All streams</SelectItem>
                        {STREAM_NAMES.map((stream) => (
                          <SelectItem key={stream} value={stream}>
                            {stream} stream
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select
                      onValueChange={(val) => setResidencyFilter(val as "all" | ResidencyType)}
                      value={residencyFilter}
                    >
                      <SelectTrigger
                        aria-label="Filter by residency"
                        className="h-9 w-[132px] rounded-sm bg-background text-xs"
                      >
                        <SelectValue placeholder="All residency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All residency</SelectItem>
                        {RESIDENCY_TYPES.map((res) => (
                          <SelectItem key={res} value={res}>
                            {res}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select
                      onValueChange={(val) => setStatusFilter(val as "all" | StudentStatus)}
                      value={statusFilter}
                    >
                      <SelectTrigger
                        aria-label="Filter by status"
                        className="h-9 w-[128px] rounded-sm bg-background text-xs"
                      >
                        <SelectValue placeholder="All statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All statuses</SelectItem>
                        {STUDENT_STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select onValueChange={(val) => setSortBy(val as SortKey)} value={sortBy}>
                      <SelectTrigger
                        aria-label="Sort students"
                        className="h-9 w-[142px] rounded-sm bg-background text-xs"
                      >
                        <ArrowUpDown className="mr-1 text-muted-foreground" size={12} />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admission">Sort: Admission no.</SelectItem>
                        <SelectItem value="name">Sort: Name (A–Z)</SelectItem>
                        <SelectItem value="class">Sort: Class &amp; stream</SelectItem>
                      </SelectContent>
                    </Select>

                    {hasActiveFilters && (
                      <Button
                        className="h-9 rounded-sm px-2.5 text-xs"
                        onClick={clearFilters}
                        size="sm"
                        type="button"
                        variant="ghost"
                      >
                        <X size={13} />
                        Clear
                      </Button>
                    )}
                  </div>
                </div>

                {selectedStudents.length > 0 && (
                  <div
                    className="students-bulk-bar"
                    role="region"
                    aria-label="Bulk selection actions"
                  >
                    <span>
                      <strong>{selectedStudents.length}</strong>{" "}
                      {selectedStudents.length === 1 ? "student" : "students"} selected
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        className="h-8 rounded-sm text-xs"
                        onClick={() => openAssignDialog(selectedStudents)}
                        size="sm"
                        type="button"
                      >
                        <Layers size={13} />
                        Assign class &amp; stream
                      </Button>
                      <Button
                        className="h-8 rounded-sm text-xs"
                        onClick={() => setSelectedIds([])}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        Clear selection
                      </Button>
                    </div>
                  </div>
                )}

                {paginatedStudents.length === 0 ? (
                  <div className="students-empty-state">
                    <UsersRound aria-hidden="true" className="text-muted-foreground" size={24} />
                    <h3>No matching students</h3>
                    <p>
                      Try clearing your search or adjusting the form, stream, residency, or status
                      filters.
                    </p>
                    <div className="flex gap-2">
                      {hasActiveFilters && (
                        <Button onClick={clearFilters} size="sm" type="button" variant="outline">
                          Clear filters
                        </Button>
                      )}
                      <Button onClick={openNewRegistration} size="sm" type="button">
                        <UserPlus size={14} />
                        Register student
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="students-table-wrap">
                    <table className="school-table students-table">
                      <thead>
                        <tr>
                          <th className="w-9" scope="col">
                            <Checkbox
                              aria-label="Select all students on current page"
                              checked={allOnPageSelected}
                              onCheckedChange={(checked) => toggleSelectPage(Boolean(checked))}
                            />
                          </th>
                          <th scope="col">Admission no.</th>
                          <th scope="col">Student</th>
                          <th scope="col">Class &amp; stream</th>
                          <th scope="col">Residency</th>
                          <th scope="col">Primary guardian</th>
                          <th scope="col">Status</th>
                          <th scope="col">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedStudents.map((student) => {
                          const fullName = getFullName(student);
                          const isChecked = selectedIds.includes(student.id);
                          return (
                            <tr key={student.id}>
                              <td>
                                <Checkbox
                                  aria-label={`Select ${fullName}`}
                                  checked={isChecked}
                                  onCheckedChange={(checked) =>
                                    toggleSelectRow(student.id, Boolean(checked))
                                  }
                                />
                              </td>
                              <td>
                                <Link
                                  className="students-adm-link"
                                  params={{ studentId: student.id }}
                                  to="/students/$studentId"
                                >
                                  {student.admissionNumber}
                                </Link>
                                <div className="students-subtext">{student.upiNumber}</div>
                              </td>
                              <td>
                                <div className="students-name-cell">
                                  <span aria-hidden="true" className="students-avatar">
                                    {getInitials(student)}
                                  </span>
                                  <div>
                                    <Link
                                      className="students-name-link"
                                      params={{ studentId: student.id }}
                                      to="/students/$studentId"
                                    >
                                      {fullName}
                                    </Link>
                                    <div className="students-subtext">
                                      {student.gender} · {student.county} County
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <span className="font-medium text-foreground">
                                  {student.form} · {student.stream}
                                </span>
                                <div className="students-subtext">{student.house} House</div>
                              </td>
                              <td className="is-muted">{student.residency}</td>
                              <td>
                                <div>{student.guardianName}</div>
                                <div className="students-subtext">{student.guardianPhone}</div>
                              </td>
                              <td>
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
                                  {student.status}
                                </Badge>
                              </td>
                              <td>
                                <div className="students-row-actions">
                                  <Button
                                    asChild
                                    className="h-7 px-2 text-[11px]"
                                    size="sm"
                                    variant="ghost"
                                  >
                                    <Link
                                      params={{ studentId: student.id }}
                                      to="/students/$studentId"
                                    >
                                      Profile
                                    </Link>
                                  </Button>
                                  <Button
                                    aria-label={`Edit ${fullName}`}
                                    className="h-7 px-2 text-[11px]"
                                    onClick={() => openEditStudent(student)}
                                    size="sm"
                                    type="button"
                                    variant="ghost"
                                  >
                                    <Pencil size={12} />
                                    Edit
                                  </Button>
                                  <Button
                                    aria-label={`Assign class for ${fullName}`}
                                    className="h-7 px-2 text-[11px]"
                                    onClick={() => openAssignDialog([student])}
                                    size="sm"
                                    type="button"
                                    variant="ghost"
                                  >
                                    <GraduationCap size={12} />
                                    Class
                                  </Button>
                                  <Button
                                    aria-label={`Open QR ID card for ${fullName}`}
                                    className="h-7 px-2 text-[11px]"
                                    onClick={() => setIdDialogStudent(student)}
                                    size="sm"
                                    type="button"
                                    variant="outline"
                                  >
                                    <QrCode size={12} />
                                    QR ID
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="students-pagination">
                  <div className="students-pagination__info">
                    <span>
                      Showing{" "}
                      <strong>
                        {filteredStudents.length === 0 ? 0 : startIndex + 1}–
                        {Math.min(startIndex + pageSize, filteredStudents.length)}
                      </strong>{" "}
                      of <strong>{filteredStudents.length}</strong> students
                    </span>
                    <div className="flex items-center gap-2">
                      <span>Rows:</span>
                      <Select
                        onValueChange={(v) => setPageSize(Number.parseInt(v, 10))}
                        value={String(pageSize)}
                      >
                        <SelectTrigger
                          aria-label="Rows per page"
                          className="h-7 w-[68px] rounded-sm bg-background text-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="8">8</SelectItem>
                          <SelectItem value="12">12</SelectItem>
                          <SelectItem value="20">20</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="students-pagination__controls">
                    <Button
                      className="h-8 rounded-sm px-2.5 text-xs"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      size="sm"
                      type="button"
                      variant="outline"
                    >
                      <ChevronLeft size={13} />
                      Previous
                    </Button>

                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                        <button
                          aria-current={pageNum === safePage ? "page" : undefined}
                          className={`students-page-btn ${pageNum === safePage ? "is-current" : ""}`}
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          type="button"
                        >
                          {pageNum}
                        </button>
                      ))}
                    </div>

                    <Button
                      className="h-8 rounded-sm px-2.5 text-xs"
                      disabled={safePage >= totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      size="sm"
                      type="button"
                      variant="outline"
                    >
                      Next
                      <ChevronRight size={13} />
                    </Button>
                  </div>
                </div>
              </div>
            </section>

            <div className="school-bottom-note">
              <span className="school-bottom-note__label">Demo register</span>
              <span>
                Student records are illustrative Kenyan secondary school samples maintained locally
                for workflow verification.
              </span>
            </div>
          </div>
        </main>
      </div>

      <StudentFormDialog
        onOpenChange={setFormDialogOpen}
        open={formDialogOpen}
        student={editingStudent}
      />

      <ClassAssignmentDialog
        onAssigned={() => setSelectedIds([])}
        onOpenChange={setAssignDialogOpen}
        open={assignDialogOpen}
        targetStudents={assignTargets}
      />

      <StudentIdDialog
        onOpenChange={(open) => {
          if (!open) setIdDialogStudent(null);
        }}
        open={Boolean(idDialogStudent)}
        student={idDialogStudent}
      />
    </div>
  );
}
