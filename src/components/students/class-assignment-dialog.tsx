import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import {
  FORM_LEVELS,
  STREAM_NAMES,
  getClassTeacher,
  getFullName,
  type FormLevel,
  type StreamName,
  type Student,
} from "@/data/students";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function ClassAssignmentDialog({
  open,
  onOpenChange,
  targetStudents,
  onAssigned,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetStudents: Student[];
  onAssigned?: () => void;
}) {
  const { assignClassAndStream } = useStudents();
  const [form, setForm] = useState<FormLevel>("Form 1");
  const [stream, setStream] = useState<StreamName>("North");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!open || targetStudents.length === 0) return;
    const first = targetStudents[0];
    if (first) {
      setForm(first.form);
      setStream(first.stream);
    }
    setNote("");
  }, [open, targetStudents]);

  if (targetStudents.length === 0) return null;

  const isSingle = targetStudents.length === 1;
  const firstStudent = targetStudents[0]!;
  const classTeacher = getClassTeacher(form, stream);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const updatedCount = assignClassAndStream(
      targetStudents.map((s) => s.id),
      form,
      stream,
      note,
    );

    if (updatedCount === 0) {
      toast.info(
        `Selected ${isSingle ? "student is" : "students are"} already placed in ${form} ${stream}.`,
      );
    } else {
      toast.success(
        `Assigned ${updatedCount} ${updatedCount === 1 ? "student" : "students"} to ${form} ${stream}.`,
      );
    }
    onOpenChange(false);
    onAssigned?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-border bg-card p-6">
        <DialogHeader>
          <p className="school-eyebrow">Academic Placement · Class &amp; Stream</p>
          <DialogTitle className="font-serif text-2xl font-normal tracking-tight text-foreground">
            {isSingle
              ? `Assign class · ${getFullName(firstStudent)}`
              : `Assign ${targetStudents.length} students`}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {isSingle
              ? `Currently placed in ${firstStudent.form} ${firstStudent.stream} (${firstStudent.admissionNumber}). Updates are logged in placement history.`
              : "Move the selected students into a target form and stream. Placement history is recorded automatically."}
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {!isSingle && (
            <div className="max-h-28 overflow-y-auto rounded-sm border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              {targetStudents.map((student) => (
                <div className="flex items-center justify-between py-0.5" key={student.id}>
                  <span className="font-medium text-foreground">{getFullName(student)}</span>
                  <span>
                    {student.admissionNumber} · {student.form} {student.stream}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium" htmlFor="assign-form">
                Target form
              </Label>
              <Select onValueChange={(v) => setForm(v as FormLevel)} value={form}>
                <SelectTrigger className="h-9 rounded-sm bg-background text-sm" id="assign-form">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FORM_LEVELS.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium" htmlFor="assign-stream">
                Target stream
              </Label>
              <Select onValueChange={(v) => setStream(v as StreamName)} value={stream}>
                <SelectTrigger className="h-9 rounded-sm bg-background text-sm" id="assign-stream">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STREAM_NAMES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-sm border border-border bg-muted/40 px-3 py-2 text-xs">
            <span className="text-muted-foreground">
              Class teacher for {form} {stream}:{" "}
            </span>
            <strong className="font-semibold text-foreground">{classTeacher}</strong>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium" htmlFor="assign-note">
              Placement note (optional)
            </Label>
            <Input
              className="h-9 rounded-sm bg-background text-sm"
              id="assign-note"
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Term II stream balancing or science subject track"
              value={note}
            />
          </div>

          <DialogFooter className="border-t border-border pt-4">
            <Button onClick={() => onOpenChange(false)} size="sm" type="button" variant="outline">
              Cancel
            </Button>
            <Button size="sm" type="submit">
              Confirm placement
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
