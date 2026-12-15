import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { StudentIdCard } from "@/components/students/student-id-card";
import {
  INITIAL_STUDENTS,
  buildStudentQrPayload,
  generateNextAdmissionNumber,
  isAdmissionNumberUnique,
  validateStudentForm,
} from "@/data/students";
import { StudentsProvider, studentToFormValues } from "@/lib/students-store";
import { StudentProfileView } from "@/routes/students/$studentId";
import { StudentsDirectoryPage } from "@/routes/students/index";

function renderStudentRoute(initialPath: string) {
  const queryClient = new QueryClient();
  const rootRoute = createRootRoute({
    component: () => (
      <StudentsProvider>
        <Outlet />
      </StudentsProvider>
    ),
  });

  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: () => <div>Overview</div>,
  });

  const financeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/finance",
    component: () => <div>Finance</div>,
  });

  const studentsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/students/",
    component: StudentsDirectoryPage,
  });

  const studentProfileRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/students/$studentId",
    component: function ProfileWrapper() {
      const { studentId } = studentProfileRoute.useParams();
      return <StudentProfileView studentId={studentId} />;
    },
  });

  const testRouteTree = rootRoute.addChildren([
    indexRoute,
    financeRoute,
    studentsRoute,
    studentProfileRoute,
  ]);

  const router = createRouter({
    routeTree: testRouteTree,
    history: createMemoryHistory({ initialEntries: [initialPath] }),
    context: { queryClient },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe("Student Management domain validation", () => {
  it("contains synthetic Kenyan student records with unique admission numbers", () => {
    const normalized = INITIAL_STUDENTS.map((s) => s.admissionNumber.toUpperCase());
    expect(new Set(normalized).size).toBe(INITIAL_STUDENTS.length);
    expect(INITIAL_STUDENTS.length).toBe(28);
  });

  it("enforces unique admission numbers and Kenyan guardian phone format", () => {
    const existing = INITIAL_STUDENTS[0]!;
    expect(isAdmissionNumberUnique(existing.admissionNumber.toLowerCase(), INITIAL_STUDENTS)).toBe(
      false,
    );
    expect(isAdmissionNumberUnique(existing.admissionNumber, INITIAL_STUDENTS, existing.id)).toBe(
      true,
    );

    const nextAdm = generateNextAdmissionNumber(INITIAL_STUDENTS, 2026);
    expect(nextAdm).toBe("ADM-2026-0108");
    expect(isAdmissionNumberUnique(nextAdm, INITIAL_STUDENTS)).toBe(true);

    const badValues = {
      ...studentToFormValues(existing),
      admissionNumber: INITIAL_STUDENTS[1]!.admissionNumber,
      guardianPhone: "12345",
    };
    const errors = validateStudentForm(badValues, INITIAL_STUDENTS, existing.id);
    expect(errors.admissionNumber).toContain("already assigned");
    expect(errors.guardianPhone).toContain("Kenyan mobile number");
  });
});

describe("Student Management UI workflows", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders searchable, filterable, paginated student directory", async () => {
    renderStudentRoute("/students");

    await screen.findByRole("heading", { name: "Student directory" });
    // Page 1 sorted by admission number ascending shows 2023/2024 cohorts
    expect(screen.getByText(/Esther Njambi Wambui/)).toBeInTheDocument();
    expect(screen.getByText(/Showing/i).textContent).toContain("1–8 of 28");

    // Pagination to page 4 shows late 2026 cohort (25-28 of 28)
    fireEvent.click(screen.getByRole("button", { name: "4" }));
    expect(screen.getByText(/Showing/i).textContent).toContain("25–28 of 28");
    expect(screen.getByText(/Kiprop Emmanuel Tanui/)).toBeInTheDocument();

    // Search narrows down results and resets pagination to page 1
    const searchInput = screen.getByLabelText("Search students");
    fireEvent.change(searchInput, { target: { value: "ADM-2024-0303" } });
    await waitFor(() => {
      expect(screen.getByText(/Salma Swaleh Omar/)).toBeInTheDocument();
      expect(screen.queryByText(/Esther Njambi Wambui/)).not.toBeInTheDocument();
    });

    // Clear search and filter by Form 1 quick-filter button
    fireEvent.change(searchInput, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: /Form 1/i }));
    await waitFor(() => {
      expect(screen.getByText(/Wanjiku Grace Mwangi/)).toBeInTheDocument();
      expect(screen.queryByText(/Esther Njambi Wambui/)).not.toBeInTheDocument();
    });
  });

  it("registers a new student while blocking duplicate admission numbers", async () => {
    renderStudentRoute("/students");
    await screen.findByRole("heading", { name: "Student directory" });

    fireEvent.click(screen.getByRole("button", { name: /Register student/i }));

    const dialog = await screen.findByRole("dialog");
    const admInput = within(dialog).getByLabelText(/Admission number/i);
    fireEvent.change(admInput, { target: { value: "ADM-2026-0101" } });
    fireEvent.change(within(dialog).getByLabelText(/First name/i), { target: { value: "Kendi" } });
    fireEvent.change(within(dialog).getByLabelText(/Surname/i), { target: { value: "Mutegi" } });
    fireEvent.change(within(dialog).getByLabelText(/Primary guardian full name/i), {
      target: { value: "Charity Mutegi" },
    });
    fireEvent.change(within(dialog).getByLabelText(/Guardian mobile/i), {
      target: { value: "+254 700 888 999" },
    });

    fireEvent.click(within(dialog).getByRole("button", { name: "Register student" }));
    expect(
      await within(dialog).findByText(/ADM-2026-0101 is already assigned/i),
    ).toBeInTheDocument();

    // Fix admission number to unique value and submit
    fireEvent.change(admInput, { target: { value: "ADM-2026-0999" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Register student" }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText("Search students"), {
      target: { value: "ADM-2026-0999" },
    });
    expect(await screen.findByText(/Kendi Mutegi/)).toBeInTheDocument();
  });

  it("assigns class and stream from directory", async () => {
    renderStudentRoute("/students");
    await screen.findByRole("heading", { name: "Student directory" });

    fireEvent.click(screen.getByRole("button", { name: "Assign class for Esther Njambi Wambui" }));

    const dialog = await screen.findByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText(/Placement note/i), {
      target: { value: "Term II stream transfer test" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: /Confirm placement/i }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("renders individual student profile and QR-enabled student ID card", async () => {
    renderStudentRoute("/students/stu-001");

    await screen.findByRole("heading", { name: "Wanjiku Grace Mwangi" });
    expect(screen.getByText(/Margaret Njeri Mwangi/)).toBeInTheDocument();
    expect(screen.getByText(/Initial Form 1 admission placement/)).toBeInTheDocument();

    const expectedPayload = buildStudentQrPayload(INITIAL_STUDENTS[0]!);
    expect(screen.getByText(expectedPayload)).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /QR verification code for ADM-2026-0101/i }),
    ).toBeInTheDocument();

    // Toggle embedded ID card to back side
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText(/Emergency & Verification/i)).toBeInTheDocument();
  });

  it("renders standalone QR StudentIdCard front and back", () => {
    const student = INITIAL_STUDENTS[2]!;
    const { rerender } = render(<StudentIdCard side="front" student={student} />);
    expect(screen.getByText(student.admissionNumber)).toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAttribute("data-qr-version");

    rerender(<StudentIdCard side="back" student={student} />);
    expect(screen.getByText(/\+254 700 101 105/)).toBeInTheDocument();
  });
});
