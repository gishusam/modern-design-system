import { useEffect, useState, type FormEvent } from "react";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";

import {
  FORM_LEVELS,
  GUARDIAN_RELATIONSHIPS,
  HOUSES,
  KENYAN_COUNTIES,
  RESIDENCY_TYPES,
  STREAM_NAMES,
  STUDENT_STATUSES,
  generateNextAdmissionNumber,
  generateNextUpiNumber,
  getFullName,
  isAdmissionNumberUnique,
  normalizeAdmissionNumber,
  type FormLevel,
  type GuardianRelationship,
  type HouseName,
  type ResidencyType,
  type StreamName,
  type Student,
  type StudentFormValues,
  type StudentStatus,
  type StudentValidationErrors,
} from "@/data/students";
import { studentToFormValues, useStudents } from "@/lib/students-store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

function createDefaultFormValues(students: readonly Student[]): StudentFormValues {
  return {
    admissionNumber: generateNextAdmissionNumber(students, 2026),
    upiNumber: generateNextUpiNumber(students),
    firstName: "",
    middleName: "",
    lastName: "",
    gender: "Female",
    dateOfBirth: "2011-05-15",
    admissionDate: new Date().toISOString().slice(0, 10),
    form: "Form 1",
    stream: "North",
    residency: "Boarder",
    house: "Kilimanjaro",
    status: "Active",
    county: "Kiambu",
    subCounty: "",
    kcpeScore: "",
    guardianName: "",
    guardianRelationship: "Mother",
    guardianPhone: "",
    guardianEmail: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    medicalNotes: "",
  };
}

export function StudentFormDialog({
  open,
  onOpenChange,
  student,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student?: Student | null;
  onSuccess?: (saved: Student) => void;
}) {
  const { students, registerStudent, updateStudent } = useStudents();
  const isEditing = Boolean(student);

  const [values, setValues] = useState<StudentFormValues>(() =>
    student ? studentToFormValues(student) : createDefaultFormValues(students),
  );
  const [errors, setErrors] = useState<StudentValidationErrors>({});

  useEffect(() => {
    if (!open) return;
    setValues(student ? studentToFormValues(student) : createDefaultFormValues(students));
    setErrors({});
  }, [open, student, students]);

  const setField = <K extends keyof StudentFormValues>(field: K, value: StudentFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const normalizedAdm = normalizeAdmissionNumber(values.admissionNumber);
  const admIsAvailable =
    normalizedAdm.length >= 4 && isAdmissionNumberUnique(normalizedAdm, students, student?.id);

  const handleRegenerateAdmission = () => {
    const yearMatch = /^(\d{4})/.exec(values.admissionDate);
    const year = yearMatch?.[1] ? Number.parseInt(yearMatch[1], 10) : 2026;
    setField("admissionNumber", generateNextAdmissionNumber(students, year));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = student ? updateStudent(student.id, values) : registerStudent(values);

    if (!result.ok) {
      setErrors(result.errors);
      toast.error("Please fix the highlighted fields before saving.");
      return;
    }

    toast.success(
      student
        ? `Updated record for ${getFullName(result.student)}`
        : `Registered ${getFullName(result.student)} (${result.student.admissionNumber})`,
    );
    onOpenChange(false);
    onSuccess?.(result.student);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto border-border bg-card p-6">
        <DialogHeader>
          <p className="school-eyebrow">
            {isEditing ? "Student Record · Edit" : "Admissions · New Registration"}
          </p>
          <DialogTitle className="font-serif text-2xl font-normal tracking-tight text-foreground">
            {isEditing && student ? `Edit ${getFullName(student)}` : "Register new student"}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {isEditing
              ? "Update biographical details, class placement, or guardian contacts. Unique admission numbers are enforced."
              : "Enroll a student into Demo School with a unique admission number, class and stream placement, and guardian contacts."}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-6" noValidate onSubmit={handleSubmit}>
          <section className="space-y-3">
            <div className="border-b border-border pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              1. Admission &amp; Identity
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label className="text-xs font-medium" htmlFor="stu-adm">
                    Admission number *
                  </Label>
                  {normalizedAdm.length >= 4 && (
                    <span
                      className={`text-[10px] font-semibold ${
                        admIsAvailable ? "text-foreground" : "text-destructive"
                      }`}
                    >
                      {admIsAvailable ? "Unique ID available" : "Duplicate ID"}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Input
                    aria-invalid={Boolean(errors.admissionNumber)}
                    className="h-9 rounded-sm bg-background font-mono text-xs uppercase"
                    id="stu-adm"
                    onChange={(e) => setField("admissionNumber", e.target.value)}
                    placeholder="ADM-2026-0108"
                    value={values.admissionNumber}
                  />
                  <Button
                    className="h-9 shrink-0 rounded-sm px-2.5 text-xs"
                    onClick={handleRegenerateAdmission}
                    title="Generate next sequential admission number"
                    type="button"
                    variant="outline"
                  >
                    <Sparkles size={13} />
                    Next ID
                  </Button>
                </div>
                {errors.admissionNumber && (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.admissionNumber}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-upi">
                  NEMIS / UPI reference
                </Label>
                <Input
                  className="h-9 rounded-sm bg-background font-mono text-xs uppercase"
                  id="stu-upi"
                  onChange={(e) => setField("upiNumber", e.target.value)}
                  placeholder="DEMO-UPI-260108"
                  value={values.upiNumber}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-first">
                  First name *
                </Label>
                <Input
                  aria-invalid={Boolean(errors.firstName)}
                  className="h-9 rounded-sm bg-background text-sm"
                  id="stu-first"
                  onChange={(e) => setField("firstName", e.target.value)}
                  placeholder="e.g. Wanjiku"
                  value={values.firstName}
                />
                {errors.firstName && (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.firstName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-middle">
                  Middle name
                </Label>
                <Input
                  className="h-9 rounded-sm bg-background text-sm"
                  id="stu-middle"
                  onChange={(e) => setField("middleName", e.target.value)}
                  placeholder="Optional"
                  value={values.middleName}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-last">
                  Surname *
                </Label>
                <Input
                  aria-invalid={Boolean(errors.lastName)}
                  className="h-9 rounded-sm bg-background text-sm"
                  id="stu-last"
                  onChange={(e) => setField("lastName", e.target.value)}
                  placeholder="e.g. Mwangi"
                  value={values.lastName}
                />
                {errors.lastName && (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.lastName}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-gender">
                  Gender *
                </Label>
                <Select
                  onValueChange={(val) => setField("gender", val as "Female" | "Male")}
                  value={values.gender}
                >
                  <SelectTrigger className="h-9 rounded-sm bg-background text-sm" id="stu-gender">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Male">Male</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-dob">
                  Date of birth *
                </Label>
                <Input
                  aria-invalid={Boolean(errors.dateOfBirth)}
                  className="h-9 rounded-sm bg-background text-sm"
                  id="stu-dob"
                  onChange={(e) => setField("dateOfBirth", e.target.value)}
                  type="date"
                  value={values.dateOfBirth}
                />
                {errors.dateOfBirth && (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.dateOfBirth}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-adm-date">
                  Admission date *
                </Label>
                <Input
                  aria-invalid={Boolean(errors.admissionDate)}
                  className="h-9 rounded-sm bg-background text-sm"
                  id="stu-adm-date"
                  onChange={(e) => setField("admissionDate", e.target.value)}
                  type="date"
                  value={values.admissionDate}
                />
                {errors.admissionDate && (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.admissionDate}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <div className="border-b border-border pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              2. Class, Stream &amp; Residency
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-form">
                  Form / Class *
                </Label>
                <Select
                  onValueChange={(val) => setField("form", val as FormLevel)}
                  value={values.form}
                >
                  <SelectTrigger className="h-9 rounded-sm bg-background text-sm" id="stu-form">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FORM_LEVELS.map((formLevel) => (
                      <SelectItem key={formLevel} value={formLevel}>
                        {formLevel}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-stream">
                  Stream *
                </Label>
                <Select
                  onValueChange={(val) => setField("stream", val as StreamName)}
                  value={values.stream}
                >
                  <SelectTrigger className="h-9 rounded-sm bg-background text-sm" id="stu-stream">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STREAM_NAMES.map((stream) => (
                      <SelectItem key={stream} value={stream}>
                        {stream}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-status">
                  Enrollment status *
                </Label>
                <Select
                  onValueChange={(val) => setField("status", val as StudentStatus)}
                  value={values.status}
                >
                  <SelectTrigger className="h-9 rounded-sm bg-background text-sm" id="stu-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STUDENT_STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-residency">
                  Residency *
                </Label>
                <Select
                  onValueChange={(val) => setField("residency", val as ResidencyType)}
                  value={values.residency}
                >
                  <SelectTrigger
                    className="h-9 rounded-sm bg-background text-sm"
                    id="stu-residency"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RESIDENCY_TYPES.map((residency) => (
                      <SelectItem key={residency} value={residency}>
                        {residency}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-house">
                  House *
                </Label>
                <Select
                  onValueChange={(val) => setField("house", val as HouseName)}
                  value={values.house}
                >
                  <SelectTrigger className="h-9 rounded-sm bg-background text-sm" id="stu-house">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {HOUSES.map((house) => (
                      <SelectItem key={house} value={house}>
                        {house}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-kcpe">
                  KCPE / Entry score (of 500)
                </Label>
                <Input
                  aria-invalid={Boolean(errors.kcpeScore)}
                  className="h-9 rounded-sm bg-background text-sm"
                  id="stu-kcpe"
                  inputMode="numeric"
                  onChange={(e) => setField("kcpeScore", e.target.value)}
                  placeholder="e.g. 385"
                  value={values.kcpeScore}
                />
                {errors.kcpeScore && (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.kcpeScore}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <div className="border-b border-border pb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              3. Home &amp; Guardian Contacts
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-county">
                  Home county *
                </Label>
                <Select onValueChange={(val) => setField("county", val)} value={values.county}>
                  <SelectTrigger className="h-9 rounded-sm bg-background text-sm" id="stu-county">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {KENYAN_COUNTIES.map((county) => (
                      <SelectItem key={county} value={county}>
                        {county}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.county && (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.county}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-subcounty">
                  Sub-county / Town
                </Label>
                <Input
                  className="h-9 rounded-sm bg-background text-sm"
                  id="stu-subcounty"
                  onChange={(e) => setField("subCounty", e.target.value)}
                  placeholder="e.g. Thika West"
                  value={values.subCounty}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-medium" htmlFor="stu-guardian-name">
                  Primary guardian full name *
                </Label>
                <Input
                  aria-invalid={Boolean(errors.guardianName)}
                  className="h-9 rounded-sm bg-background text-sm"
                  id="stu-guardian-name"
                  onChange={(e) => setField("guardianName", e.target.value)}
                  placeholder="e.g. Margaret Njeri Mwangi"
                  value={values.guardianName}
                />
                {errors.guardianName && (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.guardianName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-guardian-rel">
                  Relationship *
                </Label>
                <Select
                  onValueChange={(val) =>
                    setField("guardianRelationship", val as GuardianRelationship)
                  }
                  value={values.guardianRelationship}
                >
                  <SelectTrigger
                    className="h-9 rounded-sm bg-background text-sm"
                    id="stu-guardian-rel"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GUARDIAN_RELATIONSHIPS.map((rel) => (
                      <SelectItem key={rel} value={rel}>
                        {rel}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-guardian-phone">
                  Guardian mobile *
                </Label>
                <Input
                  aria-invalid={Boolean(errors.guardianPhone)}
                  className="h-9 rounded-sm bg-background text-sm"
                  id="stu-guardian-phone"
                  onChange={(e) => setField("guardianPhone", e.target.value)}
                  placeholder="+254 700 100 200"
                  value={values.guardianPhone}
                />
                {errors.guardianPhone && (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.guardianPhone}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-guardian-email">
                  Guardian email
                </Label>
                <Input
                  aria-invalid={Boolean(errors.guardianEmail)}
                  className="h-9 rounded-sm bg-background text-sm"
                  id="stu-guardian-email"
                  onChange={(e) => setField("guardianEmail", e.target.value)}
                  placeholder="guardian@demo.elimuops.ke"
                  type="email"
                  value={values.guardianEmail}
                />
                {errors.guardianEmail && (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.guardianEmail}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-emg-name">
                  Secondary / emergency contact
                </Label>
                <Input
                  className="h-9 rounded-sm bg-background text-sm"
                  id="stu-emg-name"
                  onChange={(e) => setField("emergencyContactName", e.target.value)}
                  placeholder="Defaults to primary guardian"
                  value={values.emergencyContactName}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium" htmlFor="stu-emg-phone">
                  Emergency mobile
                </Label>
                <Input
                  aria-invalid={Boolean(errors.emergencyContactPhone)}
                  className="h-9 rounded-sm bg-background text-sm"
                  id="stu-emg-phone"
                  onChange={(e) => setField("emergencyContactPhone", e.target.value)}
                  placeholder="+254 700 100 201"
                  value={values.emergencyContactPhone}
                />
                {errors.emergencyContactPhone && (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.emergencyContactPhone}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium" htmlFor="stu-medical">
                Medical, clinic, or dietary notes
              </Label>
              <Textarea
                className="min-h-16 rounded-sm bg-background text-sm"
                id="stu-medical"
                onChange={(e) => setField("medicalNotes", e.target.value)}
                placeholder="Allergies, prescriptions, seating accommodations, or dietary requirements"
                value={values.medicalNotes}
              />
            </div>
          </section>

          <DialogFooter className="border-t border-border pt-4">
            <Button onClick={() => onOpenChange(false)} size="sm" type="button" variant="outline">
              Cancel
            </Button>
            <Button size="sm" type="submit">
              {isEditing ? "Save student changes" : "Register student"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
