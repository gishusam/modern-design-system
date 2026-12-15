import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  INITIAL_STUDENTS,
  generateNextUpiNumber,
  normalizeAdmissionNumber,
  validateStudentForm,
  type FormLevel,
  type StreamName,
  type Student,
  type StudentFormValues,
  type StudentValidationErrors,
} from "@/data/students";

const STORAGE_KEY = "elimuops.demo.students.v1";

type MutationResult =
  { ok: true; student: Student } | { ok: false; errors: StudentValidationErrors };

interface StudentsContextValue {
  students: Student[];
  hasCustomChanges: boolean;
  getStudent: (idOrAdmission: string) => Student | undefined;
  registerStudent: (values: StudentFormValues) => MutationResult;
  updateStudent: (studentId: string, values: StudentFormValues) => MutationResult;
  assignClassAndStream: (
    studentIds: string[],
    form: FormLevel,
    stream: StreamName,
    note?: string,
  ) => number;
  reissueStudentId: (studentId: string) => Student | undefined;
  resetDemoStudents: () => void;
}

const StudentsContext = createContext<StudentsContextValue | null>(null);

function formatTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildStudentFromForm(
  values: StudentFormValues,
  existingStudents: readonly Student[],
  previous?: Student,
): Student {
  const today = formatTodayIso();
  const normalizedAdm = normalizeAdmissionNumber(values.admissionNumber);
  const normalizedUpi =
    values.upiNumber.trim() || previous?.upiNumber || generateNextUpiNumber(existingStudents);
  const parsedKcpe = values.kcpeScore.trim() ? Number.parseInt(values.kcpeScore.trim(), 10) : null;

  const baseHistory = previous?.assignmentHistory ?? [
    {
      id: `hist-${Date.now()}-init`,
      term: "Term II · 2026",
      form: values.form,
      stream: values.stream,
      effectiveDate: values.admissionDate || today,
      note: "Initial student registration",
    },
  ];

  const classChanged =
    previous !== undefined && (previous.form !== values.form || previous.stream !== values.stream);

  const assignmentHistory = classChanged
    ? [
        ...baseHistory,
        {
          id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          term: "Term II · 2026",
          form: values.form,
          stream: values.stream,
          effectiveDate: today,
          note: `Reassigned from ${previous.form} ${previous.stream}`,
        },
      ]
    : baseHistory;

  return {
    id: previous?.id ?? `stu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    admissionNumber: normalizedAdm,
    upiNumber: normalizedUpi,
    firstName: values.firstName.trim(),
    middleName: values.middleName.trim(),
    lastName: values.lastName.trim(),
    gender: values.gender,
    dateOfBirth: values.dateOfBirth.trim(),
    admissionDate: values.admissionDate.trim(),
    form: values.form,
    stream: values.stream,
    residency: values.residency,
    house: values.house,
    status: values.status,
    county: values.county.trim(),
    subCounty: values.subCounty.trim() || "Central",
    kcpeScore: Number.isFinite(parsedKcpe) ? parsedKcpe : null,
    guardianName: values.guardianName.trim(),
    guardianRelationship: values.guardianRelationship,
    guardianPhone: values.guardianPhone.trim(),
    guardianEmail: values.guardianEmail.trim(),
    emergencyContactName: values.emergencyContactName.trim() || values.guardianName.trim(),
    emergencyContactPhone: values.emergencyContactPhone.trim() || values.guardianPhone.trim(),
    medicalNotes: values.medicalNotes.trim() || "None reported",
    idIssuedAt: previous?.idIssuedAt ?? today,
    assignmentHistory,
  };
}

export function StudentsProvider({
  children,
  initialStudents = INITIAL_STUDENTS,
}: {
  children: ReactNode;
  initialStudents?: Student[];
}) {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [hasCustomChanges, setHasCustomChanges] = useState(false);

  // Hydrate client-side edits after mount to keep SSR and initial hydration identical.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.length > 0) {
        setStudents(parsed as Student[]);
        setHasCustomChanges(true);
      }
    } catch {
      // Ignore malformed storage and keep seed data
    }
  }, []);

  const persistStudents = useCallback((next: Student[]) => {
    setStudents(next);
    setHasCustomChanges(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, []);

  const getStudent = useCallback(
    (idOrAdmission: string) => {
      const target = idOrAdmission.trim();
      const normalized = normalizeAdmissionNumber(target);
      return students.find(
        (student) =>
          student.id === target || normalizeAdmissionNumber(student.admissionNumber) === normalized,
      );
    },
    [students],
  );

  const registerStudent = useCallback(
    (values: StudentFormValues): MutationResult => {
      const errors = validateStudentForm(values, students);
      if (Object.keys(errors).length > 0) {
        return { ok: false, errors };
      }
      const created = buildStudentFromForm(values, students);
      persistStudents([created, ...students]);
      return { ok: true, student: created };
    },
    [persistStudents, students],
  );

  const updateStudent = useCallback(
    (studentId: string, values: StudentFormValues): MutationResult => {
      const previous = students.find((s) => s.id === studentId);
      if (!previous) {
        return { ok: false, errors: { admissionNumber: "Student record was not found." } };
      }
      const errors = validateStudentForm(values, students, studentId);
      if (Object.keys(errors).length > 0) {
        return { ok: false, errors };
      }
      const updated = buildStudentFromForm(values, students, previous);
      persistStudents(students.map((item) => (item.id === studentId ? updated : item)));
      return { ok: true, student: updated };
    },
    [persistStudents, students],
  );

  const assignClassAndStream = useCallback(
    (studentIds: string[], form: FormLevel, stream: StreamName, note?: string): number => {
      if (studentIds.length === 0) return 0;
      const targetIds = new Set(studentIds);
      const today = formatTodayIso();
      let updatedCount = 0;

      const next = students.map((student) => {
        if (!targetIds.has(student.id)) return student;
        if (student.form === form && student.stream === stream) return student;
        updatedCount++;
        return {
          ...student,
          form,
          stream,
          assignmentHistory: [
            ...student.assignmentHistory,
            {
              id: `hist-${Date.now()}-${student.id}`,
              term: "Term II · 2026",
              form,
              stream,
              effectiveDate: today,
              note:
                note?.trim() ||
                `Assigned to ${form} ${stream} (from ${student.form} ${student.stream})`,
            },
          ],
        };
      });

      if (updatedCount > 0) {
        persistStudents(next);
      }
      return updatedCount;
    },
    [persistStudents, students],
  );

  const reissueStudentId = useCallback(
    (studentId: string): Student | undefined => {
      const today = formatTodayIso();
      let updatedStudent: Student | undefined;
      const next = students.map((student) => {
        if (student.id !== studentId) return student;
        updatedStudent = { ...student, idIssuedAt: today };
        return updatedStudent;
      });
      if (updatedStudent) {
        persistStudents(next);
      }
      return updatedStudent;
    },
    [persistStudents, students],
  );

  const resetDemoStudents = useCallback(() => {
    setStudents(INITIAL_STUDENTS);
    setHasCustomChanges(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const value = useMemo<StudentsContextValue>(
    () => ({
      students,
      hasCustomChanges,
      getStudent,
      registerStudent,
      updateStudent,
      assignClassAndStream,
      reissueStudentId,
      resetDemoStudents,
    }),
    [
      assignClassAndStream,
      getStudent,
      hasCustomChanges,
      registerStudent,
      reissueStudentId,
      resetDemoStudents,
      students,
      updateStudent,
    ],
  );

  return <StudentsContext.Provider value={value}>{children}</StudentsContext.Provider>;
}

export function useStudents(): StudentsContextValue {
  const ctx = useContext(StudentsContext);
  if (!ctx) {
    throw new Error("useStudents must be used inside a StudentsProvider.");
  }
  return ctx;
}

export function studentToFormValues(student: Student): StudentFormValues {
  return {
    admissionNumber: student.admissionNumber,
    upiNumber: student.upiNumber,
    firstName: student.firstName,
    middleName: student.middleName,
    lastName: student.lastName,
    gender: student.gender,
    dateOfBirth: student.dateOfBirth,
    admissionDate: student.admissionDate,
    form: student.form,
    stream: student.stream,
    residency: student.residency,
    house: student.house,
    status: student.status,
    county: student.county,
    subCounty: student.subCounty,
    kcpeScore: student.kcpeScore !== null ? String(student.kcpeScore) : "",
    guardianName: student.guardianName,
    guardianRelationship: student.guardianRelationship,
    guardianPhone: student.guardianPhone,
    guardianEmail: student.guardianEmail,
    emergencyContactName: student.emergencyContactName,
    emergencyContactPhone: student.emergencyContactPhone,
    medicalNotes: student.medicalNotes,
  };
}
