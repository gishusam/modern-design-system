import { useMemo, useState } from "react";
import { CheckCircle2, Download, Printer, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import {
  buildStudentQrPayload,
  getClassTeacher,
  getFullName,
  getInitials,
  type Student,
} from "@/data/students";
import { buildQrSvgPath, generateQrMatrix, generateQrSvgString } from "@/lib/qr-code";
import { useStudents } from "@/lib/students-store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function QrCodeGraphic({
  payload,
  size = 112,
  label,
}: {
  payload: string;
  size?: number;
  label?: string;
}) {
  const qr = useMemo(() => {
    const matrix = generateQrMatrix(payload);
    return {
      version: matrix.version,
      viewSize: matrix.size + 6,
      path: buildQrSvgPath(matrix.modules),
    };
  }, [payload]);

  return (
    <svg
      aria-label={label ?? `QR code for ${payload}`}
      className="student-qr-svg"
      data-qr-version={qr.version}
      height={size}
      role="img"
      shapeRendering="crispEdges"
      viewBox={`0 0 ${qr.viewSize} ${qr.viewSize}`}
      width={size}
    >
      <rect fill="#FFFFFF" height={qr.viewSize} width={qr.viewSize} x={0} y={0} />
      <path d={qr.path} fill="#182635" transform="translate(3,3)" />
    </svg>
  );
}

export function StudentIdCard({
  student,
  side = "front",
}: {
  student: Student;
  side?: "front" | "back";
}) {
  const fullName = getFullName(student);
  const initials = getInitials(student);
  const payload = buildStudentQrPayload(student);
  const classTeacher = getClassTeacher(student.form, student.stream);

  if (side === "back") {
    return (
      <article
        className="student-id-card student-id-card--back"
        aria-label={`Back of ID card for ${fullName}`}
      >
        <div className="student-id-card__header">
          <div>
            <span className="student-id-card__brand">ElimuOps</span>
            <span className="student-id-card__school">Demo School · Kenya</span>
          </div>
          <span className="student-id-card__term">Emergency &amp; Verification</span>
        </div>

        <div className="student-id-card__back-grid">
          <div>
            <span className="student-id-card__field-label">Primary guardian</span>
            <strong className="student-id-card__field-value">{student.guardianName}</strong>
            <span className="student-id-card__field-sub">
              {student.guardianRelationship} · {student.guardianPhone}
            </span>
          </div>
          <div>
            <span className="student-id-card__field-label">Emergency contact</span>
            <strong className="student-id-card__field-value">{student.emergencyContactName}</strong>
            <span className="student-id-card__field-sub">{student.emergencyContactPhone}</span>
          </div>
          <div>
            <span className="student-id-card__field-label">Class teacher</span>
            <strong className="student-id-card__field-value">{classTeacher}</strong>
            <span className="student-id-card__field-sub">
              {student.form} {student.stream} · {student.house} House
            </span>
          </div>
          <div>
            <span className="student-id-card__field-label">Medical / clinic note</span>
            <strong className="student-id-card__field-value">{student.medicalNotes}</strong>
          </div>
        </div>

        <div className="student-id-card__back-footer">
          <span>
            This synthetic card is for gate and library verification inside the ElimuOps demo
            workspace.
          </span>
          <code>{student.upiNumber}</code>
        </div>
      </article>
    );
  }

  return (
    <article className="student-id-card" aria-label={`Student ID card for ${fullName}`}>
      <div className="student-id-card__header">
        <div>
          <span className="student-id-card__brand">ElimuOps</span>
          <span className="student-id-card__school">Demo School · Student Identity</span>
        </div>
        <span className="student-id-card__term">Term II · 2026</span>
      </div>

      <div className="student-id-card__body">
        <div className="student-id-card__identity">
          <div className="student-id-card__avatar-row">
            <span aria-hidden="true" className="student-id-card__monogram">
              {initials}
            </span>
            <div>
              <div className="student-id-card__adm">{student.admissionNumber}</div>
              <h3 className="student-id-card__name">{fullName}</h3>
            </div>
          </div>

          <dl className="student-id-card__meta">
            <div>
              <dt>Class</dt>
              <dd>
                {student.form} · {student.stream}
              </dd>
            </div>
            <div>
              <dt>Residency</dt>
              <dd>{student.residency}</dd>
            </div>
            <div>
              <dt>House</dt>
              <dd>{student.house}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{student.status}</dd>
            </div>
          </dl>
        </div>

        <div className="student-id-card__qr-wrap">
          <QrCodeGraphic
            label={`QR verification code for ${student.admissionNumber}`}
            payload={payload}
            size={108}
          />
          <span className="student-id-card__qr-caption">Scan at gate</span>
        </div>
      </div>

      <div className="student-id-card__footer">
        <span>Issued {student.idIssuedAt}</span>
        <span>Demo record · Not official</span>
      </div>
    </article>
  );
}

export function StudentIdDialog({
  student,
  open,
  onOpenChange,
}: {
  student: Student | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { reissueStudentId } = useStudents();
  const [side, setSide] = useState<"front" | "back">("front");

  if (!student) return null;

  const payload = buildStudentQrPayload(student);
  const fullName = getFullName(student);

  const handleDownloadQr = () => {
    const svg = generateQrSvgString(payload);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${student.admissionNumber}-qr.svg`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded QR SVG for ${student.admissionNumber}`);
  };

  const handleReissue = () => {
    const updated = reissueStudentId(student.id);
    if (updated) {
      toast.success(`Reissued ID card for ${fullName} (${updated.idIssuedAt})`);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl border-border bg-card p-6">
        <DialogHeader>
          <p className="school-eyebrow">Identity &amp; Gate Verification</p>
          <DialogTitle className="font-serif text-2xl font-normal tracking-tight text-foreground">
            QR-enabled student ID · {fullName}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Encodes unique admission number, class placement, residency, and current status for gate
            and library scanning.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center justify-between gap-2 border-y border-border py-2.5">
          <div className="inline-flex rounded-sm border border-border bg-muted p-0.5">
            <button
              className={`cursor-pointer rounded-xs px-3 py-1 text-xs font-medium transition-colors ${
                side === "front"
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setSide("front")}
              type="button"
            >
              Front of card
            </button>
            <button
              className={`cursor-pointer rounded-xs px-3 py-1 text-xs font-medium transition-colors ${
                side === "back"
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setSide("back")}
              type="button"
            >
              Back &amp; emergency
            </button>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="text-bronze" size={14} />
            ISO 18004 QR · ECC Level M
          </span>
        </div>

        <div className="student-id-preview-stage">
          <StudentIdCard side={side} student={student} />
        </div>

        <div className="rounded-sm border border-border bg-muted/60 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Encoded QR payload</span>
            <span className="inline-flex items-center gap-1 text-foreground">
              <CheckCircle2 aria-hidden="true" className="text-bronze" size={12} />
              Unique admission verified
            </span>
          </div>
          <code className="mt-1 block break-all text-xs text-foreground">{payload}</code>
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <Button onClick={handleReissue} size="sm" type="button" variant="outline">
            <RefreshCw size={14} />
            Refresh issue date
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleDownloadQr} size="sm" type="button" variant="outline">
              <Download size={14} />
              Download QR SVG
            </Button>
            <Button onClick={handlePrint} size="sm" type="button">
              <Printer size={14} />
              Print ID card
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
