export const FORM_LEVELS = ["Form 1", "Form 2", "Form 3", "Form 4"] as const;
export const STREAM_NAMES = ["North", "South", "East", "West"] as const;
export const STUDENT_STATUSES = ["Active", "On leave", "Transferred"] as const;
export const RESIDENCY_TYPES = ["Boarder", "Day scholar"] as const;
export const HOUSES = ["Kilimanjaro", "Tana", "Mara", "Tsavo"] as const;
export const GUARDIAN_RELATIONSHIPS = ["Mother", "Father", "Guardian", "Aunt", "Uncle"] as const;

export type FormLevel = (typeof FORM_LEVELS)[number];
export type StreamName = (typeof STREAM_NAMES)[number];
export type StudentStatus = (typeof STUDENT_STATUSES)[number];
export type ResidencyType = (typeof RESIDENCY_TYPES)[number];
export type HouseName = (typeof HOUSES)[number];
export type GuardianRelationship = (typeof GUARDIAN_RELATIONSHIPS)[number];

export interface ClassAssignmentRecord {
  id: string;
  term: string;
  form: FormLevel;
  stream: StreamName;
  effectiveDate: string;
  note: string;
}

export interface Student {
  id: string;
  admissionNumber: string;
  upiNumber: string;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: "Female" | "Male";
  dateOfBirth: string;
  admissionDate: string;
  form: FormLevel;
  stream: StreamName;
  residency: ResidencyType;
  house: HouseName;
  status: StudentStatus;
  county: string;
  subCounty: string;
  kcpeScore: number | null;
  guardianName: string;
  guardianRelationship: GuardianRelationship;
  guardianPhone: string;
  guardianEmail: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  medicalNotes: string;
  idIssuedAt: string;
  assignmentHistory: ClassAssignmentRecord[];
}

export const KENYAN_COUNTIES = [
  "Bungoma",
  "Kajiado",
  "Kakamega",
  "Kericho",
  "Kiambu",
  "Kilifi",
  "Kisumu",
  "Machakos",
  "Meru",
  "Mombasa",
  "Murang'a",
  "Nairobi",
  "Nakuru",
  "Nyeri",
  "Trans Nzoia",
  "Uasin Gishu",
] as const;

export const CLASS_TEACHERS: Record<`${FormLevel} ${StreamName}`, string> = {
  "Form 1 North": "Mr. Peter Kariuki",
  "Form 1 South": "Ms. Grace Achieng",
  "Form 1 East": "Mrs. Beatrice Wanjiru",
  "Form 1 West": "Mr. Samuel Kiprop",
  "Form 2 North": "Ms. Esther Muthoni",
  "Form 2 South": "Mr. David Omondi",
  "Form 2 East": "Mr. Joseph Mutua",
  "Form 2 West": "Mrs. Miriam Chebet",
  "Form 3 North": "Mr. Daniel Njoroge",
  "Form 3 South": "Ms. Halima Hassan",
  "Form 3 East": "Mr. Collins Barasa",
  "Form 3 West": "Mrs. Lydia Nyambura",
  "Form 4 North": "Mr. Francis Kiptoo",
  "Form 4 South": "Mrs. Tabitha Mwikali",
  "Form 4 East": "Mr. Kennedy Otieno",
  "Form 4 West": "Ms. Catherine Moraa",
};

export function getFullName(
  student: Pick<Student, "firstName" | "middleName" | "lastName">,
): string {
  return [student.firstName, student.middleName, student.lastName]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" ");
}

export function getInitials(student: Pick<Student, "firstName" | "lastName">): string {
  const first = student.firstName.trim().charAt(0).toUpperCase();
  const last = student.lastName.trim().charAt(0).toUpperCase();
  return `${first}${last}` || "ST";
}

export function getClassTeacher(form: FormLevel, stream: StreamName): string {
  return CLASS_TEACHERS[`${form} ${stream}`];
}

export function buildStudentQrPayload(student: Student): string {
  return [
    "ELIMUOPS",
    "DEMO",
    student.admissionNumber,
    `${student.form} ${student.stream}`,
    student.residency === "Boarder" ? "BRD" : "DAY",
    student.status.toUpperCase(),
  ].join("|");
}

export function normalizeAdmissionNumber(value: string): string {
  return value.trim().toUpperCase();
}

export function isAdmissionNumberUnique(
  admissionNumber: string,
  students: readonly Student[],
  excludeStudentId?: string,
): boolean {
  const normalized = normalizeAdmissionNumber(admissionNumber);
  if (!normalized) return false;
  return !students.some(
    (student) =>
      student.id !== excludeStudentId &&
      normalizeAdmissionNumber(student.admissionNumber) === normalized,
  );
}

export function generateNextAdmissionNumber(students: readonly Student[], year = 2026): string {
  const prefix = `ADM-${year}-`;
  let maxSeq = 100;
  for (const student of students) {
    const normalized = normalizeAdmissionNumber(student.admissionNumber);
    if (normalized.startsWith(prefix)) {
      const suffix = Number.parseInt(normalized.slice(prefix.length), 10);
      if (Number.isFinite(suffix) && suffix > maxSeq) {
        maxSeq = suffix;
      }
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(4, "0")}`;
}

export function generateNextUpiNumber(students: readonly Student[]): string {
  let maxNum = 260100;
  for (const student of students) {
    const match = /(\d+)$/.exec(student.upiNumber.trim());
    if (match?.[1]) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `DEMO-UPI-${maxNum + 1}`;
}

export interface StudentFormValues {
  admissionNumber: string;
  upiNumber: string;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: "Female" | "Male";
  dateOfBirth: string;
  admissionDate: string;
  form: FormLevel;
  stream: StreamName;
  residency: ResidencyType;
  house: HouseName;
  status: StudentStatus;
  county: string;
  subCounty: string;
  kcpeScore: string;
  guardianName: string;
  guardianRelationship: GuardianRelationship;
  guardianPhone: string;
  guardianEmail: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  medicalNotes: string;
}

export type StudentValidationErrors = Partial<Record<keyof StudentFormValues, string>>;

const KENYAN_PHONE_PATTERN = /^(?:\+254|254|0)[17]\d{8}$/;
const ADMISSION_PATTERN = /^[A-Za-z0-9-]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateStudentForm(
  values: StudentFormValues,
  existingStudents: readonly Student[],
  editingStudentId?: string,
): StudentValidationErrors {
  const errors: StudentValidationErrors = {};
  const adm = normalizeAdmissionNumber(values.admissionNumber);

  if (!adm) {
    errors.admissionNumber = "Admission number is required.";
  } else if (adm.length < 4 || !ADMISSION_PATTERN.test(adm)) {
    errors.admissionNumber = "Use letters, numbers, and hyphens only (at least 4 characters).";
  } else if (!isAdmissionNumberUnique(adm, existingStudents, editingStudentId)) {
    errors.admissionNumber = `Admission number ${adm} is already assigned to another student.`;
  }

  if (!values.firstName.trim()) {
    errors.firstName = "First name is required.";
  }
  if (!values.lastName.trim()) {
    errors.lastName = "Surname is required.";
  }
  if (!values.dateOfBirth.trim()) {
    errors.dateOfBirth = "Date of birth is required.";
  }
  if (!values.admissionDate.trim()) {
    errors.admissionDate = "Admission date is required.";
  }
  if (!values.county.trim()) {
    errors.county = "Home county is required.";
  }
  if (!values.guardianName.trim()) {
    errors.guardianName = "Primary guardian name is required.";
  }

  const normalizedPhone = values.guardianPhone.replace(/[\s-]/g, "");
  if (!normalizedPhone) {
    errors.guardianPhone = "Guardian phone number is required.";
  } else if (!KENYAN_PHONE_PATTERN.test(normalizedPhone)) {
    errors.guardianPhone =
      "Enter a valid Kenyan mobile number (e.g. +254 700 100 200 or 0700 100 200).";
  }

  const trimmedEmail = values.guardianEmail.trim();
  if (trimmedEmail && !EMAIL_PATTERN.test(trimmedEmail)) {
    errors.guardianEmail = "Enter a valid email address or leave blank.";
  }

  if (values.emergencyContactPhone.trim()) {
    const cleanEmergency = values.emergencyContactPhone.replace(/[\s-]/g, "");
    if (!KENYAN_PHONE_PATTERN.test(cleanEmergency)) {
      errors.emergencyContactPhone = "Use a valid Kenyan mobile number (e.g. +254 700 100 200).";
    }
  }

  if (values.kcpeScore.trim()) {
    const score = Number(values.kcpeScore);
    if (!Number.isInteger(score) || score < 0 || score > 500) {
      errors.kcpeScore = "Entry score must be a whole number between 0 and 500.";
    }
  }

  return errors;
}

export const INITIAL_STUDENTS: Student[] = [
  {
    id: "stu-001",
    admissionNumber: "ADM-2026-0101",
    upiNumber: "DEMO-UPI-260101",
    firstName: "Wanjiku",
    middleName: "Grace",
    lastName: "Mwangi",
    gender: "Female",
    dateOfBirth: "2011-04-18",
    admissionDate: "2026-01-12",
    form: "Form 1",
    stream: "North",
    residency: "Boarder",
    house: "Kilimanjaro",
    status: "Active",
    county: "Kiambu",
    subCounty: "Thika West",
    kcpeScore: 394,
    guardianName: "Margaret Njeri Mwangi",
    guardianRelationship: "Mother",
    guardianPhone: "+254 700 101 101",
    guardianEmail: "m.mwangi@demo.elimuops.ke",
    emergencyContactName: "Josephat Mwangi",
    emergencyContactPhone: "+254 700 101 102",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-19",
    assignmentHistory: [
      {
        id: "hist-001-1",
        term: "Term I · 2026",
        form: "Form 1",
        stream: "North",
        effectiveDate: "2026-01-12",
        note: "Initial Form 1 admission placement",
      },
    ],
  },
  {
    id: "stu-002",
    admissionNumber: "ADM-2026-0102",
    upiNumber: "DEMO-UPI-260102",
    firstName: "Brian",
    middleName: "Omondi",
    lastName: "Ochieng",
    gender: "Male",
    dateOfBirth: "2011-07-03",
    admissionDate: "2026-01-12",
    form: "Form 1",
    stream: "South",
    residency: "Day scholar",
    house: "Tana",
    status: "Active",
    county: "Nairobi",
    subCounty: "Lang'ata",
    kcpeScore: 378,
    guardianName: "George Ochieng Otieno",
    guardianRelationship: "Father",
    guardianPhone: "+254 700 101 103",
    guardianEmail: "g.ochieng@demo.elimuops.ke",
    emergencyContactName: "Pamela Achieng",
    emergencyContactPhone: "+254 700 101 104",
    medicalNotes: "Mild seasonal pollen sensitivity",
    idIssuedAt: "2026-01-19",
    assignmentHistory: [
      {
        id: "hist-002-1",
        term: "Term I · 2026",
        form: "Form 1",
        stream: "South",
        effectiveDate: "2026-01-12",
        note: "Initial Form 1 admission placement",
      },
    ],
  },
  {
    id: "stu-003",
    admissionNumber: "ADM-2026-0103",
    upiNumber: "DEMO-UPI-260103",
    firstName: "Amina",
    middleName: "Abdi",
    lastName: "Hassan",
    gender: "Female",
    dateOfBirth: "2011-02-22",
    admissionDate: "2026-01-13",
    form: "Form 1",
    stream: "East",
    residency: "Boarder",
    house: "Mara",
    status: "Active",
    county: "Mombasa",
    subCounty: "Nyali",
    kcpeScore: 406,
    guardianName: "Halima Hassan Omar",
    guardianRelationship: "Mother",
    guardianPhone: "+254 700 101 105",
    guardianEmail: "h.hassan@demo.elimuops.ke",
    emergencyContactName: "Abdi Hassan",
    emergencyContactPhone: "+254 700 101 106",
    medicalNotes: "Halal dietary preference",
    idIssuedAt: "2026-01-20",
    assignmentHistory: [
      {
        id: "hist-003-1",
        term: "Term I · 2026",
        form: "Form 1",
        stream: "East",
        effectiveDate: "2026-01-13",
        note: "Initial Form 1 admission placement",
      },
    ],
  },
  {
    id: "stu-004",
    admissionNumber: "ADM-2026-0104",
    upiNumber: "DEMO-UPI-260104",
    firstName: "Kiprop",
    middleName: "Emmanuel",
    lastName: "Tanui",
    gender: "Male",
    dateOfBirth: "2011-09-11",
    admissionDate: "2026-01-13",
    form: "Form 1",
    stream: "West",
    residency: "Boarder",
    house: "Tsavo",
    status: "Active",
    county: "Uasin Gishu",
    subCounty: "Eldoret East",
    kcpeScore: 389,
    guardianName: "Daniel Kipchumba Tanui",
    guardianRelationship: "Father",
    guardianPhone: "+254 700 101 107",
    guardianEmail: "d.tanui@demo.elimuops.ke",
    emergencyContactName: "Ruth Jepchirchir",
    emergencyContactPhone: "+254 700 101 108",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-20",
    assignmentHistory: [
      {
        id: "hist-004-1",
        term: "Term I · 2026",
        form: "Form 1",
        stream: "West",
        effectiveDate: "2026-01-13",
        note: "Initial Form 1 admission placement",
      },
    ],
  },
  {
    id: "stu-005",
    admissionNumber: "ADM-2026-0105",
    upiNumber: "DEMO-UPI-260105",
    firstName: "Mutheu",
    middleName: "Faith",
    lastName: "Musyoka",
    gender: "Female",
    dateOfBirth: "2011-05-29",
    admissionDate: "2026-01-14",
    form: "Form 1",
    stream: "North",
    residency: "Day scholar",
    house: "Kilimanjaro",
    status: "Active",
    county: "Machakos",
    subCounty: "Kangundo",
    kcpeScore: 367,
    guardianName: "Esther Mumbua Musyoka",
    guardianRelationship: "Mother",
    guardianPhone: "+254 700 101 109",
    guardianEmail: "e.musyoka@demo.elimuops.ke",
    emergencyContactName: "Patrick Musyoka",
    emergencyContactPhone: "+254 700 101 110",
    medicalNotes: "Wears prescription spectacles",
    idIssuedAt: "2026-01-21",
    assignmentHistory: [
      {
        id: "hist-005-1",
        term: "Term I · 2026",
        form: "Form 1",
        stream: "North",
        effectiveDate: "2026-01-14",
        note: "Initial Form 1 admission placement",
      },
    ],
  },
  {
    id: "stu-006",
    admissionNumber: "ADM-2026-0106",
    upiNumber: "DEMO-UPI-260106",
    firstName: "Baraka",
    middleName: "Mwenda",
    lastName: "Juma",
    gender: "Male",
    dateOfBirth: "2011-01-17",
    admissionDate: "2026-01-14",
    form: "Form 1",
    stream: "South",
    residency: "Boarder",
    house: "Tana",
    status: "Active",
    county: "Kilifi",
    subCounty: "Malindi",
    kcpeScore: 372,
    guardianName: "Salim Juma Kazungu",
    guardianRelationship: "Father",
    guardianPhone: "+254 700 101 111",
    guardianEmail: "s.juma@demo.elimuops.ke",
    emergencyContactName: "Fatuma Kadzo",
    emergencyContactPhone: "+254 700 101 112",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-21",
    assignmentHistory: [
      {
        id: "hist-006-1",
        term: "Term I · 2026",
        form: "Form 1",
        stream: "South",
        effectiveDate: "2026-01-14",
        note: "Initial Form 1 admission placement",
      },
    ],
  },
  {
    id: "stu-007",
    admissionNumber: "ADM-2026-0107",
    upiNumber: "DEMO-UPI-260107",
    firstName: "Cherono",
    middleName: "Mercy",
    lastName: "Korir",
    gender: "Female",
    dateOfBirth: "2011-08-06",
    admissionDate: "2026-01-15",
    form: "Form 1",
    stream: "East",
    residency: "Boarder",
    house: "Mara",
    status: "Active",
    county: "Kericho",
    subCounty: "Ainamoi",
    kcpeScore: 401,
    guardianName: "Joyce Chepkemoi Korir",
    guardianRelationship: "Mother",
    guardianPhone: "+254 700 101 113",
    guardianEmail: "j.korir@demo.elimuops.ke",
    emergencyContactName: "Wesley Korir",
    emergencyContactPhone: "+254 700 101 114",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-22",
    assignmentHistory: [
      {
        id: "hist-007-1",
        term: "Term I · 2026",
        form: "Form 1",
        stream: "East",
        effectiveDate: "2026-01-15",
        note: "Initial Form 1 admission placement",
      },
    ],
  },
  {
    id: "stu-008",
    admissionNumber: "ADM-2025-0201",
    upiNumber: "DEMO-UPI-250201",
    firstName: "Kevin",
    middleName: "Odhiambo",
    lastName: "Otieno",
    gender: "Male",
    dateOfBirth: "2010-03-14",
    admissionDate: "2025-01-13",
    form: "Form 2",
    stream: "North",
    residency: "Boarder",
    house: "Tsavo",
    status: "Active",
    county: "Kisumu",
    subCounty: "Kisumu Central",
    kcpeScore: 382,
    guardianName: "Beatrice Atieno Otieno",
    guardianRelationship: "Mother",
    guardianPhone: "+254 700 102 201",
    guardianEmail: "b.otieno@demo.elimuops.ke",
    emergencyContactName: "Maurice Otieno",
    emergencyContactPhone: "+254 700 102 202",
    medicalNotes: "Carries salbutamol inhaler",
    idIssuedAt: "2026-01-16",
    assignmentHistory: [
      {
        id: "hist-008-1",
        term: "Term I · 2025",
        form: "Form 1",
        stream: "North",
        effectiveDate: "2025-01-13",
        note: "Admitted to Form 1 North",
      },
      {
        id: "hist-008-2",
        term: "Term I · 2026",
        form: "Form 2",
        stream: "North",
        effectiveDate: "2026-01-12",
        note: "Annual cohort promotion",
      },
    ],
  },
  {
    id: "stu-009",
    admissionNumber: "ADM-2025-0202",
    upiNumber: "DEMO-UPI-250202",
    firstName: "Njeri",
    middleName: "Wangui",
    lastName: "Kamau",
    gender: "Female",
    dateOfBirth: "2010-06-25",
    admissionDate: "2025-01-13",
    form: "Form 2",
    stream: "South",
    residency: "Day scholar",
    house: "Kilimanjaro",
    status: "Active",
    county: "Nairobi",
    subCounty: "Westlands",
    kcpeScore: 398,
    guardianName: "Stephen Kamau Njoroge",
    guardianRelationship: "Father",
    guardianPhone: "+254 700 102 203",
    guardianEmail: "s.kamau@demo.elimuops.ke",
    emergencyContactName: "Lucy Wambui",
    emergencyContactPhone: "+254 700 102 204",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-16",
    assignmentHistory: [
      {
        id: "hist-009-1",
        term: "Term I · 2025",
        form: "Form 1",
        stream: "South",
        effectiveDate: "2025-01-13",
        note: "Admitted to Form 1 South",
      },
      {
        id: "hist-009-2",
        term: "Term I · 2026",
        form: "Form 2",
        stream: "South",
        effectiveDate: "2026-01-12",
        note: "Annual cohort promotion",
      },
    ],
  },
  {
    id: "stu-010",
    admissionNumber: "ADM-2025-0203",
    upiNumber: "DEMO-UPI-250203",
    firstName: "Abdullahi",
    middleName: "Farah",
    lastName: "Mohamed",
    gender: "Male",
    dateOfBirth: "2010-11-09",
    admissionDate: "2025-01-14",
    form: "Form 2",
    stream: "East",
    residency: "Boarder",
    house: "Tana",
    status: "Active",
    county: "Nairobi",
    subCounty: "Kamukunji",
    kcpeScore: 374,
    guardianName: "Farah Mohamed Ali",
    guardianRelationship: "Father",
    guardianPhone: "+254 700 102 205",
    guardianEmail: "f.mohamed@demo.elimuops.ke",
    emergencyContactName: "Asha Ibrahim",
    emergencyContactPhone: "+254 700 102 206",
    medicalNotes: "Halal dietary preference",
    idIssuedAt: "2026-01-16",
    assignmentHistory: [
      {
        id: "hist-010-1",
        term: "Term I · 2025",
        form: "Form 1",
        stream: "East",
        effectiveDate: "2025-01-14",
        note: "Admitted to Form 1 East",
      },
      {
        id: "hist-010-2",
        term: "Term I · 2026",
        form: "Form 2",
        stream: "East",
        effectiveDate: "2026-01-12",
        note: "Annual cohort promotion",
      },
    ],
  },
  {
    id: "stu-011",
    admissionNumber: "ADM-2025-0204",
    upiNumber: "DEMO-UPI-250204",
    firstName: "Zawadi",
    middleName: "Nduku",
    lastName: "Mwikali",
    gender: "Female",
    dateOfBirth: "2010-04-30",
    admissionDate: "2025-01-14",
    form: "Form 2",
    stream: "West",
    residency: "Boarder",
    house: "Mara",
    status: "Active",
    county: "Machakos",
    subCounty: "Mavoko",
    kcpeScore: 411,
    guardianName: "Agnes Ndinda Mutuku",
    guardianRelationship: "Mother",
    guardianPhone: "+254 700 102 207",
    guardianEmail: "a.mutuku@demo.elimuops.ke",
    emergencyContactName: "Simon Mutuku",
    emergencyContactPhone: "+254 700 102 208",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-17",
    assignmentHistory: [
      {
        id: "hist-011-1",
        term: "Term I · 2025",
        form: "Form 1",
        stream: "West",
        effectiveDate: "2025-01-14",
        note: "Admitted to Form 1 West",
      },
      {
        id: "hist-011-2",
        term: "Term I · 2026",
        form: "Form 2",
        stream: "West",
        effectiveDate: "2026-01-12",
        note: "Annual cohort promotion",
      },
    ],
  },
  {
    id: "stu-012",
    admissionNumber: "ADM-2025-0205",
    upiNumber: "DEMO-UPI-250205",
    firstName: "Dennis",
    middleName: "Kibet",
    lastName: "Kipchoge",
    gender: "Male",
    dateOfBirth: "2010-08-19",
    admissionDate: "2025-01-15",
    form: "Form 2",
    stream: "North",
    residency: "Boarder",
    house: "Tsavo",
    status: "On leave",
    county: "Nakuru",
    subCounty: "Naivasha",
    kcpeScore: 365,
    guardianName: "Paul Kipchoge Ruto",
    guardianRelationship: "Father",
    guardianPhone: "+254 700 102 209",
    guardianEmail: "p.kipchoge@demo.elimuops.ke",
    emergencyContactName: "Nancy Chepkoech",
    emergencyContactPhone: "+254 700 102 210",
    medicalNotes: "Approved medical leave — recovering from ankle sprain",
    idIssuedAt: "2026-01-17",
    assignmentHistory: [
      {
        id: "hist-012-1",
        term: "Term I · 2025",
        form: "Form 1",
        stream: "North",
        effectiveDate: "2025-01-15",
        note: "Admitted to Form 1 North",
      },
      {
        id: "hist-012-2",
        term: "Term I · 2026",
        form: "Form 2",
        stream: "North",
        effectiveDate: "2026-01-12",
        note: "Annual cohort promotion",
      },
    ],
  },
  {
    id: "stu-013",
    admissionNumber: "ADM-2025-0206",
    upiNumber: "DEMO-UPI-250206",
    firstName: "Faith",
    middleName: "Chelangat",
    lastName: "Chebet",
    gender: "Female",
    dateOfBirth: "2010-01-28",
    admissionDate: "2025-01-16",
    form: "Form 2",
    stream: "East",
    residency: "Day scholar",
    house: "Kilimanjaro",
    status: "Active",
    county: "Kericho",
    subCounty: "Belgut",
    kcpeScore: 387,
    guardianName: "Grace Chebet Langat",
    guardianRelationship: "Aunt",
    guardianPhone: "+254 700 102 211",
    guardianEmail: "g.langat@demo.elimuops.ke",
    emergencyContactName: "Gilbert Langat",
    emergencyContactPhone: "+254 700 102 212",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-17",
    assignmentHistory: [
      {
        id: "hist-013-1",
        term: "Term I · 2025",
        form: "Form 1",
        stream: "West",
        effectiveDate: "2025-01-16",
        note: "Admitted to Form 1 West",
      },
      {
        id: "hist-013-2",
        term: "Term I · 2026",
        form: "Form 2",
        stream: "East",
        effectiveDate: "2026-01-12",
        note: "Stream balanced during Form 2 promotion",
      },
    ],
  },
  {
    id: "stu-014",
    admissionNumber: "ADM-2025-0207",
    upiNumber: "DEMO-UPI-250207",
    firstName: "Collins",
    middleName: "Simiyu",
    lastName: "Wafula",
    gender: "Male",
    dateOfBirth: "2010-09-02",
    admissionDate: "2025-01-16",
    form: "Form 2",
    stream: "South",
    residency: "Boarder",
    house: "Tana",
    status: "Active",
    county: "Bungoma",
    subCounty: "Kimilili",
    kcpeScore: 371,
    guardianName: "Moses Wafula Wekesa",
    guardianRelationship: "Father",
    guardianPhone: "+254 700 102 213",
    guardianEmail: "m.wafula@demo.elimuops.ke",
    emergencyContactName: "Rose Nasimiyu",
    emergencyContactPhone: "+254 700 102 214",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-18",
    assignmentHistory: [
      {
        id: "hist-014-1",
        term: "Term I · 2025",
        form: "Form 1",
        stream: "South",
        effectiveDate: "2025-01-16",
        note: "Admitted to Form 1 South",
      },
      {
        id: "hist-014-2",
        term: "Term I · 2026",
        form: "Form 2",
        stream: "South",
        effectiveDate: "2026-01-12",
        note: "Annual cohort promotion",
      },
    ],
  },
  {
    id: "stu-015",
    admissionNumber: "ADM-2024-0301",
    upiNumber: "DEMO-UPI-240301",
    firstName: "Mercy",
    middleName: "Adhiambo",
    lastName: "Akinyi",
    gender: "Female",
    dateOfBirth: "2009-02-14",
    admissionDate: "2024-01-15",
    form: "Form 3",
    stream: "North",
    residency: "Boarder",
    house: "Mara",
    status: "Active",
    county: "Kisumu",
    subCounty: "Nyando",
    kcpeScore: 403,
    guardianName: "Evelyne Anyango Akinyi",
    guardianRelationship: "Mother",
    guardianPhone: "+254 700 103 301",
    guardianEmail: "e.akinyi@demo.elimuops.ke",
    emergencyContactName: "Jared Ouko",
    emergencyContactPhone: "+254 700 103 302",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-15",
    assignmentHistory: [
      {
        id: "hist-015-1",
        term: "Term I · 2024",
        form: "Form 1",
        stream: "North",
        effectiveDate: "2024-01-15",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-015-2",
        term: "Term I · 2025",
        form: "Form 2",
        stream: "North",
        effectiveDate: "2025-01-13",
        note: "Promoted to Form 2 North",
      },
      {
        id: "hist-015-3",
        term: "Term I · 2026",
        form: "Form 3",
        stream: "North",
        effectiveDate: "2026-01-12",
        note: "Promoted to Form 3 North (Sciences)",
      },
    ],
  },
  {
    id: "stu-016",
    admissionNumber: "ADM-2024-0302",
    upiNumber: "DEMO-UPI-240302",
    firstName: "Victor",
    middleName: "Karanja",
    lastName: "Njoroge",
    gender: "Male",
    dateOfBirth: "2009-05-21",
    admissionDate: "2024-01-15",
    form: "Form 3",
    stream: "South",
    residency: "Day scholar",
    house: "Tsavo",
    status: "Active",
    county: "Kiambu",
    subCounty: "Kikuyu",
    kcpeScore: 391,
    guardianName: "John Njoroge Karanja",
    guardianRelationship: "Father",
    guardianPhone: "+254 700 103 303",
    guardianEmail: "j.njoroge@demo.elimuops.ke",
    emergencyContactName: "Hannah Wairimu",
    emergencyContactPhone: "+254 700 103 304",
    medicalNotes: "Requires front-row seating (mild myopia)",
    idIssuedAt: "2026-01-15",
    assignmentHistory: [
      {
        id: "hist-016-1",
        term: "Term I · 2024",
        form: "Form 1",
        stream: "South",
        effectiveDate: "2024-01-15",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-016-2",
        term: "Term I · 2026",
        form: "Form 3",
        stream: "South",
        effectiveDate: "2026-01-12",
        note: "Promoted to Form 3 South",
      },
    ],
  },
  {
    id: "stu-017",
    admissionNumber: "ADM-2024-0303",
    upiNumber: "DEMO-UPI-240303",
    firstName: "Salma",
    middleName: "Swaleh",
    lastName: "Omar",
    gender: "Female",
    dateOfBirth: "2009-10-08",
    admissionDate: "2024-01-16",
    form: "Form 3",
    stream: "East",
    residency: "Boarder",
    house: "Kilimanjaro",
    status: "Active",
    county: "Mombasa",
    subCounty: "Mvita",
    kcpeScore: 386,
    guardianName: "Zainab Omar Bakari",
    guardianRelationship: "Mother",
    guardianPhone: "+254 700 103 305",
    guardianEmail: "z.omar@demo.elimuops.ke",
    emergencyContactName: "Swaleh Omar",
    emergencyContactPhone: "+254 700 103 306",
    medicalNotes: "Halal dietary preference",
    idIssuedAt: "2026-01-15",
    assignmentHistory: [
      {
        id: "hist-017-1",
        term: "Term I · 2024",
        form: "Form 1",
        stream: "East",
        effectiveDate: "2024-01-16",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-017-2",
        term: "Term I · 2026",
        form: "Form 3",
        stream: "East",
        effectiveDate: "2026-01-12",
        note: "Promoted to Form 3 East",
      },
    ],
  },
  {
    id: "stu-018",
    admissionNumber: "ADM-2024-0304",
    upiNumber: "DEMO-UPI-240304",
    firstName: "Emmanuel",
    middleName: "Kipruto",
    lastName: "Kiptoo",
    gender: "Male",
    dateOfBirth: "2009-07-12",
    admissionDate: "2024-01-16",
    form: "Form 3",
    stream: "West",
    residency: "Boarder",
    house: "Tana",
    status: "Active",
    county: "Uasin Gishu",
    subCounty: "Kapseret",
    kcpeScore: 415,
    guardianName: "Benjamin Kiptoo Kosgei",
    guardianRelationship: "Father",
    guardianPhone: "+254 700 103 307",
    guardianEmail: "b.kiptoo@demo.elimuops.ke",
    emergencyContactName: "Dorcas Jemutai",
    emergencyContactPhone: "+254 700 103 308",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-15",
    assignmentHistory: [
      {
        id: "hist-018-1",
        term: "Term I · 2024",
        form: "Form 1",
        stream: "West",
        effectiveDate: "2024-01-16",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-018-2",
        term: "Term I · 2026",
        form: "Form 3",
        stream: "West",
        effectiveDate: "2026-01-12",
        note: "Promoted to Form 3 West",
      },
    ],
  },
  {
    id: "stu-019",
    admissionNumber: "ADM-2024-0305",
    upiNumber: "DEMO-UPI-240305",
    firstName: "Beatrice",
    middleName: "Wangeci",
    lastName: "Nyambura",
    gender: "Female",
    dateOfBirth: "2009-03-04",
    admissionDate: "2024-01-17",
    form: "Form 3",
    stream: "North",
    residency: "Day scholar",
    house: "Mara",
    status: "Active",
    county: "Nyeri",
    subCounty: "Tetu",
    kcpeScore: 377,
    guardianName: "Grace Nyambura Githinji",
    guardianRelationship: "Mother",
    guardianPhone: "+254 700 103 309",
    guardianEmail: "g.nyambura@demo.elimuops.ke",
    emergencyContactName: "Charles Githinji",
    emergencyContactPhone: "+254 700 103 310",
    medicalNotes: "Peanut allergy — documented in clinic register",
    idIssuedAt: "2026-01-15",
    assignmentHistory: [
      {
        id: "hist-019-1",
        term: "Term I · 2024",
        form: "Form 1",
        stream: "North",
        effectiveDate: "2024-01-17",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-019-2",
        term: "Term I · 2026",
        form: "Form 3",
        stream: "North",
        effectiveDate: "2026-01-12",
        note: "Promoted to Form 3 North",
      },
    ],
  },
  {
    id: "stu-020",
    admissionNumber: "ADM-2024-0306",
    upiNumber: "DEMO-UPI-240306",
    firstName: "Trevor",
    middleName: "Mwenda",
    lastName: "Gitonga",
    gender: "Male",
    dateOfBirth: "2009-12-01",
    admissionDate: "2024-01-17",
    form: "Form 3",
    stream: "East",
    residency: "Boarder",
    house: "Tsavo",
    status: "Transferred",
    county: "Meru",
    subCounty: "Imenti North",
    kcpeScore: 358,
    guardianName: "Patrick Gitonga Muriithi",
    guardianRelationship: "Father",
    guardianPhone: "+254 700 103 311",
    guardianEmail: "p.gitonga@demo.elimuops.ke",
    emergencyContactName: "Caroline Kendi",
    emergencyContactPhone: "+254 700 103 312",
    medicalNotes: "Clearance issued Term II 2026",
    idIssuedAt: "2026-01-15",
    assignmentHistory: [
      {
        id: "hist-020-1",
        term: "Term I · 2024",
        form: "Form 1",
        stream: "East",
        effectiveDate: "2024-01-17",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-020-2",
        term: "Term I · 2026",
        form: "Form 3",
        stream: "East",
        effectiveDate: "2026-01-12",
        note: "Transferred out mid-Term II 2026",
      },
    ],
  },
  {
    id: "stu-021",
    admissionNumber: "ADM-2024-0307",
    upiNumber: "DEMO-UPI-240307",
    firstName: "Purity",
    middleName: "Naliaka",
    lastName: "Nekesa",
    gender: "Female",
    dateOfBirth: "2009-08-27",
    admissionDate: "2024-01-18",
    form: "Form 3",
    stream: "West",
    residency: "Boarder",
    house: "Kilimanjaro",
    status: "Active",
    county: "Kakamega",
    subCounty: "Lurambi",
    kcpeScore: 392,
    guardianName: "Florence Nekesa Wanyama",
    guardianRelationship: "Mother",
    guardianPhone: "+254 700 103 313",
    guardianEmail: "f.nekesa@demo.elimuops.ke",
    emergencyContactName: "Isaac Wanyama",
    emergencyContactPhone: "+254 700 103 314",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-15",
    assignmentHistory: [
      {
        id: "hist-021-1",
        term: "Term I · 2024",
        form: "Form 1",
        stream: "West",
        effectiveDate: "2024-01-18",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-021-2",
        term: "Term I · 2026",
        form: "Form 3",
        stream: "West",
        effectiveDate: "2026-01-12",
        note: "Promoted to Form 3 West",
      },
    ],
  },
  {
    id: "stu-022",
    admissionNumber: "ADM-2023-0401",
    upiNumber: "DEMO-UPI-230401",
    firstName: "Esther",
    middleName: "Njambi",
    lastName: "Wambui",
    gender: "Female",
    dateOfBirth: "2008-03-19",
    admissionDate: "2023-02-06",
    form: "Form 4",
    stream: "North",
    residency: "Boarder",
    house: "Tana",
    status: "Active",
    county: "Murang'a",
    subCounty: "Kandara",
    kcpeScore: 418,
    guardianName: "Mary Wambui Mwangi",
    guardianRelationship: "Mother",
    guardianPhone: "+254 700 104 401",
    guardianEmail: "m.wambui@demo.elimuops.ke",
    emergencyContactName: "James Mwangi",
    emergencyContactPhone: "+254 700 104 402",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-14",
    assignmentHistory: [
      {
        id: "hist-022-1",
        term: "Term I · 2023",
        form: "Form 1",
        stream: "North",
        effectiveDate: "2023-02-06",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-022-2",
        term: "Term I · 2026",
        form: "Form 4",
        stream: "North",
        effectiveDate: "2026-01-12",
        note: "Promoted to Form 4 candidate class",
      },
    ],
  },
  {
    id: "stu-023",
    admissionNumber: "ADM-2023-0402",
    upiNumber: "DEMO-UPI-230402",
    firstName: "Samuel",
    middleName: "Kipkoech",
    lastName: "Kiprono",
    gender: "Male",
    dateOfBirth: "2008-06-11",
    admissionDate: "2023-02-06",
    form: "Form 4",
    stream: "South",
    residency: "Boarder",
    house: "Mara",
    status: "Active",
    county: "Nakuru",
    subCounty: "Molo",
    kcpeScore: 404,
    guardianName: "Richard Kiprono Bett",
    guardianRelationship: "Father",
    guardianPhone: "+254 700 104 403",
    guardianEmail: "r.kiprono@demo.elimuops.ke",
    emergencyContactName: "Chepkurui Bett",
    emergencyContactPhone: "+254 700 104 404",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-14",
    assignmentHistory: [
      {
        id: "hist-023-1",
        term: "Term I · 2023",
        form: "Form 1",
        stream: "South",
        effectiveDate: "2023-02-06",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-023-2",
        term: "Term I · 2026",
        form: "Form 4",
        stream: "South",
        effectiveDate: "2026-01-12",
        note: "Promoted to Form 4 candidate class",
      },
    ],
  },
  {
    id: "stu-024",
    admissionNumber: "ADM-2023-0403",
    upiNumber: "DEMO-UPI-230403",
    firstName: "Halima",
    middleName: "Noor",
    lastName: "Abdi",
    gender: "Female",
    dateOfBirth: "2008-09-23",
    admissionDate: "2023-02-07",
    form: "Form 4",
    stream: "East",
    residency: "Day scholar",
    house: "Tsavo",
    status: "Active",
    county: "Nairobi",
    subCounty: "Eastleigh",
    kcpeScore: 396,
    guardianName: "Abdi Noor Ibrahim",
    guardianRelationship: "Father",
    guardianPhone: "+254 700 104 405",
    guardianEmail: "a.abdi@demo.elimuops.ke",
    emergencyContactName: "Fadumo Hassan",
    emergencyContactPhone: "+254 700 104 406",
    medicalNotes: "Halal dietary preference",
    idIssuedAt: "2026-01-14",
    assignmentHistory: [
      {
        id: "hist-024-1",
        term: "Term I · 2023",
        form: "Form 1",
        stream: "East",
        effectiveDate: "2023-02-07",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-024-2",
        term: "Term I · 2026",
        form: "Form 4",
        stream: "East",
        effectiveDate: "2026-01-12",
        note: "Promoted to Form 4 candidate class",
      },
    ],
  },
  {
    id: "stu-025",
    admissionNumber: "ADM-2023-0404",
    upiNumber: "DEMO-UPI-230404",
    firstName: "Ian",
    middleName: "Kyalo",
    lastName: "Mutuku",
    gender: "Male",
    dateOfBirth: "2008-04-05",
    admissionDate: "2023-02-07",
    form: "Form 4",
    stream: "West",
    residency: "Boarder",
    house: "Kilimanjaro",
    status: "Active",
    county: "Kajiado",
    subCounty: "Kitengela",
    kcpeScore: 389,
    guardianName: "Nicholas Mutuku Ndeto",
    guardianRelationship: "Father",
    guardianPhone: "+254 700 104 407",
    guardianEmail: "n.mutuku@demo.elimuops.ke",
    emergencyContactName: "Christine Mutheu",
    emergencyContactPhone: "+254 700 104 408",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-14",
    assignmentHistory: [
      {
        id: "hist-025-1",
        term: "Term I · 2023",
        form: "Form 1",
        stream: "West",
        effectiveDate: "2023-02-07",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-025-2",
        term: "Term I · 2026",
        form: "Form 4",
        stream: "West",
        effectiveDate: "2026-01-12",
        note: "Promoted to Form 4 candidate class",
      },
    ],
  },
  {
    id: "stu-026",
    admissionNumber: "ADM-2023-0405",
    upiNumber: "DEMO-UPI-230405",
    firstName: "Lydia",
    middleName: "Kemunto",
    lastName: "Moraa",
    gender: "Female",
    dateOfBirth: "2008-11-16",
    admissionDate: "2023-02-08",
    form: "Form 4",
    stream: "North",
    residency: "Boarder",
    house: "Tana",
    status: "Active",
    county: "Trans Nzoia",
    subCounty: "Kiminini",
    kcpeScore: 412,
    guardianName: "Eunice Moraa Onsongo",
    guardianRelationship: "Mother",
    guardianPhone: "+254 700 104 409",
    guardianEmail: "e.moraa@demo.elimuops.ke",
    emergencyContactName: "Peter Onsongo",
    emergencyContactPhone: "+254 700 104 410",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-14",
    assignmentHistory: [
      {
        id: "hist-026-1",
        term: "Term I · 2023",
        form: "Form 1",
        stream: "North",
        effectiveDate: "2023-02-08",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-026-2",
        term: "Term I · 2026",
        form: "Form 4",
        stream: "North",
        effectiveDate: "2026-01-12",
        note: "Promoted to Form 4 candidate class",
      },
    ],
  },
  {
    id: "stu-027",
    admissionNumber: "ADM-2023-0406",
    upiNumber: "DEMO-UPI-230406",
    firstName: "Peter",
    middleName: "Maina",
    lastName: "Macharia",
    gender: "Male",
    dateOfBirth: "2008-01-30",
    admissionDate: "2023-02-08",
    form: "Form 4",
    stream: "South",
    residency: "Day scholar",
    house: "Mara",
    status: "Active",
    county: "Nyeri",
    subCounty: "Kieni East",
    kcpeScore: 379,
    guardianName: "Francis Macharia Maina",
    guardianRelationship: "Uncle",
    guardianPhone: "+254 700 104 411",
    guardianEmail: "f.macharia@demo.elimuops.ke",
    emergencyContactName: "Tabitha Nyawira",
    emergencyContactPhone: "+254 700 104 412",
    medicalNotes: "None reported",
    idIssuedAt: "2026-01-14",
    assignmentHistory: [
      {
        id: "hist-027-1",
        term: "Term I · 2023",
        form: "Form 1",
        stream: "South",
        effectiveDate: "2023-02-08",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-027-2",
        term: "Term I · 2026",
        form: "Form 4",
        stream: "South",
        effectiveDate: "2026-01-12",
        note: "Promoted to Form 4 candidate class",
      },
    ],
  },
  {
    id: "stu-028",
    admissionNumber: "ADM-2023-0407",
    upiNumber: "DEMO-UPI-230407",
    firstName: "Sharon",
    middleName: "Jepchirchir",
    lastName: "Chepkoech",
    gender: "Female",
    dateOfBirth: "2008-08-10",
    admissionDate: "2023-02-09",
    form: "Form 4",
    stream: "East",
    residency: "Boarder",
    house: "Tsavo",
    status: "On leave",
    county: "Uasin Gishu",
    subCounty: "Soy",
    kcpeScore: 400,
    guardianName: "Esther Chepkoech Sang",
    guardianRelationship: "Mother",
    guardianPhone: "+254 700 104 413",
    guardianEmail: "e.chepkoech@demo.elimuops.ke",
    emergencyContactName: "David Sang",
    emergencyContactPhone: "+254 700 104 414",
    medicalNotes: "Family bereavement leave — expected back Monday",
    idIssuedAt: "2026-01-14",
    assignmentHistory: [
      {
        id: "hist-028-1",
        term: "Term I · 2023",
        form: "Form 1",
        stream: "East",
        effectiveDate: "2023-02-09",
        note: "Initial Form 1 admission",
      },
      {
        id: "hist-028-2",
        term: "Term I · 2026",
        form: "Form 4",
        stream: "East",
        effectiveDate: "2026-01-12",
        note: "Promoted to Form 4 candidate class",
      },
    ],
  },
];
