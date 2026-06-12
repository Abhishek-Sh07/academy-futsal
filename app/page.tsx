"use client";

import {
  BarChart3,
  CalendarDays,
  Check,
  ClipboardCheck,
  CreditCard,
  IndianRupee,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  X,
  UserRound,
  UsersRound
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

type Tab = "students" | "attendance" | "fees" | "reports";
type FeeStatus = "Paid" | "Pending" | "Partial";
type AttendanceStatus = "Present" | "Absent" | "Late";

type Student = {
  id: number;
  name: string;
  phone: string;
  batch: string;
  fee: number;
  paid: number;
  feeStatus: FeeStatus;
  attendance: AttendanceStatus;
  isActive: boolean;
};

type NewStudent = Pick<Student, "name" | "phone" | "batch" | "fee">;

type StudentRow = {
  id: number;
  name: string;
  phone: string;
  batch: string;
  fee: number;
  paid: number;
  fee_status: FeeStatus;
  attendance: AttendanceStatus;
  is_active?: boolean;
};

type AttendanceReportRow = {
  id: number;
  student_id: number;
  student_name: string;
  batch: string;
  attendance_date: string;
  status: AttendanceStatus;
};

type PaymentReportRow = {
  id: number;
  student_id: number;
  student_name: string;
  batch: string;
  amount: number;
  payment_date: string;
};

const initialStudents: Student[] = [
  {
    id: 1,
    name: "Aarav Shrestha",
    phone: "9841001122",
    batch: "Junior",
    fee: 4500,
    paid: 0,
    feeStatus: "Pending",
    attendance: "Present",
    isActive: true
  },
  {
    id: 2,
    name: "Nima Lama",
    phone: "9851022210",
    batch: "Senior",
    fee: 5500,
    paid: 5500,
    feeStatus: "Paid",
    attendance: "Present",
    isActive: true
  },
  {
    id: 3,
    name: "Rehan Karki",
    phone: "9803318899",
    batch: "Weekend",
    fee: 3500,
    paid: 2000,
    feeStatus: "Partial",
    attendance: "Late",
    isActive: true
  },
  {
    id: 4,
    name: "Prisha Gurung",
    phone: "9860134567",
    batch: "Evening",
    fee: 5000,
    paid: 5000,
    feeStatus: "Paid",
    attendance: "Present",
    isActive: true
  },
  {
    id: 5,
    name: "Kabir Basnet",
    phone: "9841447766",
    batch: "Morning",
    fee: 5000,
    paid: 0,
    feeStatus: "Pending",
    attendance: "Absent",
    isActive: true
  }
];

const navItems: { id: Tab; label: string; icon: typeof UsersRound }[] = [
  { id: "students", label: "Students", icon: UsersRound },
  { id: "attendance", label: "Attendance", icon: ClipboardCheck },
  { id: "fees", label: "Fees", icon: CreditCard },
  { id: "reports", label: "Reports", icon: BarChart3 }
];

function money(value: number) {
  return `Rs. ${value.toLocaleString("en-IN")}`;
}

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function todayString() {
  return formatLocalDate(new Date());
}

function currentMonthValue() {
  return todayString().slice(0, 7);
}

function monthStartString(monthValue = currentMonthValue()) {
  return `${monthValue}-01`;
}

function nextMonthStartString(monthValue: string) {
  const [year, month] = monthValue.split("-").map(Number);
  return formatLocalDate(new Date(year, month, 1));
}

function monthLabel(monthValue: string) {
  const [year, month] = monthValue.split("-").map(Number);
  return new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric"
  }).format(new Date(year, month - 1, 1));
}

function defaultDateForMonth(monthValue: string) {
  return monthValue === currentMonthValue() ? todayString() : monthStartString(monthValue);
}

function defaultAttendanceForStudents(students: Student[], selectedDate: string) {
  return Object.fromEntries(
    students.map((student) => [
      student.id,
      selectedDate === todayString() ? student.attendance : "Present"
    ])
  ) as Record<number, AttendanceStatus>;
}

function csvEscape(value: string | number) {
  const text = String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

function fromDbStudent(row: StudentRow): Student {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    batch: row.batch,
    fee: Number(row.fee),
    paid: Number(row.paid),
    feeStatus: row.fee_status,
    attendance: row.attendance,
    isActive: row.is_active ?? true
  };
}

function reportSetupMessage(errorMessage: string) {
  if (errorMessage.includes("schema cache") || errorMessage.includes("payment_records") || errorMessage.includes("attendance_records")) {
    return "Reports need the latest Supabase SQL. Run supabase/schema.sql in Supabase SQL Editor, then refresh.";
  }

  return errorMessage;
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [activeTab, setActiveTab] = useState<Tab>("students");
  const [query, setQuery] = useState("");
  const [studentRecords, setStudentRecords] = useState<Student[]>(initialStudents);
  const [attendance, setAttendance] = useState<Record<number, AttendanceStatus>>(
    Object.fromEntries(initialStudents.map((student) => [student.id, student.attendance]))
  );
  const [paymentStudentId, setPaymentStudentId] = useState<number | null>(null);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [isSaving, setIsSaving] = useState(false);
  const [dataSource, setDataSource] = useState<"supabase" | "local">(
    isSupabaseConfigured ? "supabase" : "local"
  );
  const [selectedAttendanceDate, setSelectedAttendanceDate] = useState(todayString());
  const [attendanceDateHasRecords, setAttendanceDateHasRecords] = useState(true);
  const [selectedFeeMonth, setSelectedFeeMonth] = useState(currentMonthValue());
  const [selectedReportMonth, setSelectedReportMonth] = useState(currentMonthValue());
  const [attendanceReports, setAttendanceReports] = useState<AttendanceReportRow[]>([]);
  const [paymentReports, setPaymentReports] = useState<PaymentReportRow[]>([]);
  const [feePaymentReports, setFeePaymentReports] = useState<PaymentReportRow[]>([]);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function loadStudents() {
      if (!supabase) {
        setDataSource("local");
        setIsLoading(false);
        return;
      }

      if (!user) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      const { data, error } = await supabase
        .from("academy_students")
        .select("*")
        .order("id", { ascending: false });

      if (error) {
        setNotice(`Supabase error: ${error.message}`);
        setDataSource("local");
        setIsLoading(false);
        return;
      }

      const loadedStudents = (data ?? []).map((row) => fromDbStudent(row as StudentRow));
      if (loadedStudents.length > 0) {
        setStudentRecords(loadedStudents);
        setAttendance(
          Object.fromEntries(
            loadedStudents.map((student) => [student.id, student.attendance])
          )
        );
      }
      setDataSource("supabase");
      setIsLoading(false);
    }

    loadStudents();
  }, [user]);

  useEffect(() => {
    async function loadAttendanceForDate() {
      if (!supabase || !user || studentRecords.length === 0) return;

      const { data, error } = await supabase
        .from("attendance_records")
        .select("*")
        .eq("attendance_date", selectedAttendanceDate);

      if (error) {
        setNotice(reportSetupMessage(error.message));
        return;
      }

      if (!data || data.length === 0) {
        setAttendance(defaultAttendanceForStudents(studentRecords, selectedAttendanceDate));
        setAttendanceDateHasRecords(false);
        return;
      }

      const savedAttendance = Object.fromEntries(
        (data as AttendanceReportRow[]).map((record) => [record.student_id, record.status])
      );
      setAttendance(
        Object.fromEntries(
          studentRecords.map((student) => [
            student.id,
            savedAttendance[student.id] ?? student.attendance
          ])
        )
      );
      setAttendanceDateHasRecords(true);
    }

    loadAttendanceForDate();
  }, [selectedAttendanceDate, studentRecords, user]);

  useEffect(() => {
    async function loadFeePayments() {
      if (!supabase || !user) return;

      const monthStart = monthStartString(selectedFeeMonth);
      const nextMonthStart = nextMonthStartString(selectedFeeMonth);
      const { data, error } = await supabase
        .from("payment_records")
        .select("*")
        .gte("payment_date", monthStart)
        .lt("payment_date", nextMonthStart)
        .order("payment_date", { ascending: false });

      if (error) {
        setNotice(reportSetupMessage(error.message));
        return;
      }

      setFeePaymentReports(
        (data ?? []).map((row) => ({
          ...(row as PaymentReportRow),
          amount: Number((row as PaymentReportRow).amount)
        }))
      );
    }

    loadFeePayments();
  }, [selectedFeeMonth, user]);

  useEffect(() => {
    async function loadReports() {
      if (!supabase || !user) return;

      const monthStart = monthStartString(selectedReportMonth);
      const nextMonthStart = nextMonthStartString(selectedReportMonth);
      const [attendanceResult, paymentResult] = await Promise.all([
        supabase
          .from("attendance_records")
          .select("*")
          .gte("attendance_date", monthStart)
          .lt("attendance_date", nextMonthStart)
          .order("attendance_date", { ascending: false }),
        supabase
          .from("payment_records")
          .select("*")
          .gte("payment_date", monthStart)
          .lt("payment_date", nextMonthStart)
          .order("payment_date", { ascending: false })
      ]);

      if (attendanceResult.error) {
        setNotice(reportSetupMessage(attendanceResult.error.message));
      } else {
        setAttendanceReports((attendanceResult.data ?? []) as AttendanceReportRow[]);
      }

      if (paymentResult.error) {
        setNotice(reportSetupMessage(paymentResult.error.message));
      } else {
        setPaymentReports(
          (paymentResult.data ?? []).map((row) => ({
            ...(row as PaymentReportRow),
            amount: Number((row as PaymentReportRow).amount)
          }))
        );
      }
    }

    loadReports();
  }, [selectedReportMonth, user]);

  const filteredStudents = useMemo(() => {
    return studentRecords.filter((student) => {
      const text = `${student.name} ${student.phone} ${student.batch} ${
        student.isActive ? "active" : "inactive"
      }`.toLowerCase();
      return text.includes(query.toLowerCase());
    });
  }, [query, studentRecords]);

  const activeStudents = studentRecords.filter((student) => student.isActive);
  const totalStudents = activeStudents.length;
  const presentToday = activeStudents.filter((student) => attendance[student.id] === "Present").length;
  const totalExpected = activeStudents.reduce((sum, student) => sum + student.fee, 0);
  const totalCollected = activeStudents.reduce((sum, student) => sum + student.paid, 0);
  const pendingAmount = totalExpected - totalCollected;
  const selectedPaymentStudent =
    paymentStudentId === null
      ? null
      : studentRecords.find((student) => student.id === paymentStudentId) ?? null;

  function openPayment(studentId?: number) {
    const targetStudent =
      typeof studentId === "number"
        ? studentRecords.find((student) => student.id === studentId)
        : studentRecords.find((student) => student.isActive && student.paid < student.fee);

    if (targetStudent) {
      setPaymentStudentId(targetStudent.id);
    } else {
      setNotice("All students are already paid for June.");
    }
  }

  async function savePayment(studentId: number, amount: number, paymentDate: string) {
    const targetStudent = studentRecords.find((student) => student.id === studentId);
    if (!targetStudent) return;

    const nextPaid = Math.min(targetStudent.fee, Math.max(0, targetStudent.paid + amount));
    const nextStatus: FeeStatus =
      nextPaid >= targetStudent.fee ? "Paid" : nextPaid > 0 ? "Partial" : "Pending";

    if (supabase) {
      setIsSaving(true);
      const { error } = await supabase
        .from("academy_students")
        .update({ paid: nextPaid, fee_status: nextStatus })
        .eq("id", studentId);

      if (error) {
        setIsSaving(false);
        setNotice(`Payment not saved: ${error.message}`);
        return;
      }

      const paymentResult = await supabase
        .from("payment_records")
        .insert({
          student_id: targetStudent.id,
          student_name: targetStudent.name,
          batch: targetStudent.batch,
          amount,
          payment_date: paymentDate
        })
        .select("*")
        .single();
      setIsSaving(false);

      if (paymentResult.error) {
        setNotice(`Payment saved. ${reportSetupMessage(paymentResult.error.message)}`);
      } else if (paymentResult.data) {
        const savedPayment = {
          ...(paymentResult.data as PaymentReportRow),
          amount: Number((paymentResult.data as PaymentReportRow).amount)
        };

        if (paymentDate.startsWith(selectedFeeMonth)) {
          setFeePaymentReports((currentReports) => [savedPayment, ...currentReports]);
        }

        if (paymentDate.startsWith(selectedReportMonth)) {
          setPaymentReports((currentReports) => [savedPayment, ...currentReports]);
        }
      }
    }

    setStudentRecords((currentStudents) =>
      currentStudents.map((student) => {
        if (student.id !== studentId) return student;

        return {
          ...student,
          paid: nextPaid,
          feeStatus: nextStatus
        };
      })
    );
    setPaymentStudentId(null);
    setNotice("Payment saved.");
  }

  async function addStudent(student: NewStudent) {
    if (supabase) {
      setIsSaving(true);
      const { data, error } = await supabase
        .from("academy_students")
        .insert({
          name: student.name,
          phone: student.phone,
          batch: student.batch,
          fee: student.fee,
          paid: 0,
          fee_status: "Pending",
          attendance: "Present",
          is_active: true
        })
        .select("*")
        .single();
      setIsSaving(false);

      if (error) {
        setNotice(`Student not saved: ${error.message}`);
        return;
      }

      const nextStudent = fromDbStudent(data as StudentRow);
      setStudentRecords((currentStudents) => [nextStudent, ...currentStudents]);
      setAttendance((currentAttendance) => ({
        ...currentAttendance,
        [nextStudent.id]: "Present"
      }));
      setQuery("");
      setShowAddStudent(false);
      setNotice(`${nextStudent.name} added successfully.`);
      return;
    }

    const nextId = Math.max(...studentRecords.map((record) => record.id), 0) + 1;
    const nextStudent: Student = {
      ...student,
      id: nextId,
      paid: 0,
      feeStatus: "Pending",
      attendance: "Present",
      isActive: true
    };

    setStudentRecords((currentStudents) => [nextStudent, ...currentStudents]);
    setAttendance((currentAttendance) => ({
      ...currentAttendance,
      [nextId]: "Present"
    }));
    setQuery("");
    setShowAddStudent(false);
    setNotice(`${nextStudent.name} added successfully.`);
  }

  async function setStudentActive(studentId: number, isActive: boolean) {
    const targetStudent = studentRecords.find((student) => student.id === studentId);
    if (!targetStudent) return;

    if (!window.confirm(`${isActive ? "Activate" : "Deactivate"} ${targetStudent.name}?`)) {
      return;
    }

    if (supabase) {
      setIsSaving(true);
      const { error } = await supabase
        .from("academy_students")
        .update({ is_active: isActive })
        .eq("id", studentId);
      setIsSaving(false);

      if (error) {
        setNotice(`Status not saved: ${error.message}`);
        return;
      }
    }

    setStudentRecords((currentStudents) =>
      currentStudents.map((student) =>
        student.id === studentId ? { ...student, isActive } : student
      )
    );
    setNotice(`${targetStudent.name} ${isActive ? "activated" : "deactivated"}.`);
  }

  async function removeStudent(studentId: number) {
    const targetStudent = studentRecords.find((student) => student.id === studentId);
    if (!targetStudent) return;

    if (!window.confirm(`Remove ${targetStudent.name}? This cannot be undone.`)) {
      return;
    }

    if (supabase) {
      setIsSaving(true);
      const { error } = await supabase
        .from("academy_students")
        .delete()
        .eq("id", studentId);
      setIsSaving(false);

      if (error) {
        setNotice(`Student not removed: ${error.message}`);
        return;
      }
    }

    setStudentRecords((currentStudents) =>
      currentStudents.filter((student) => student.id !== studentId)
    );
    setAttendance((currentAttendance) => {
      const nextAttendance = { ...currentAttendance };
      delete nextAttendance[studentId];
      return nextAttendance;
    });
    setNotice(`${targetStudent.name} removed.`);
  }

  async function saveAttendance() {
    const updates = activeStudents.map((student) => ({
      id: student.id,
      attendance: attendance[student.id] ?? student.attendance
    }));

    if (supabase) {
      const client = supabase;
      if (selectedAttendanceDate === todayString()) {
        setIsSaving(true);
        const results = await Promise.all(
          updates.map((update) =>
            client
              .from("academy_students")
              .update({ attendance: update.attendance })
              .eq("id", update.id)
          )
        );
        setIsSaving(false);

        const failedUpdate = results.find((result) => result.error);
        if (failedUpdate?.error) {
          setNotice(`Attendance not saved: ${failedUpdate.error.message}`);
          return;
        }
      }

      const reportRows = activeStudents.map((student) => ({
        student_id: student.id,
        student_name: student.name,
        batch: student.batch,
        attendance_date: selectedAttendanceDate,
        status: attendance[student.id] ?? student.attendance
      }));

      const reportResult = await client
        .from("attendance_records")
        .upsert(reportRows, { onConflict: "student_id,attendance_date" })
        .select("*");
      setIsSaving(false);

      if (reportResult.error) {
        setNotice(`Attendance saved. ${reportSetupMessage(reportResult.error.message)}`);
      } else {
        setAttendanceDateHasRecords(true);
        const savedRows = (reportResult.data ?? []) as AttendanceReportRow[];
        if (selectedAttendanceDate.startsWith(selectedReportMonth)) {
          setAttendanceReports((currentReports) => {
            const replaced = currentReports.filter(
              (report) => report.attendance_date !== selectedAttendanceDate
            );
            return [...savedRows, ...replaced];
          });
        }
      }
    }

    if (selectedAttendanceDate === todayString()) {
      setStudentRecords((currentStudents) =>
        currentStudents.map((student) => ({
          ...student,
          attendance: attendance[student.id] ?? student.attendance
        }))
      );
    }
    setNotice("Attendance saved.");
  }

  async function signIn(email: string, password: string) {
    if (!supabase) {
      setUser({
        id: "local-admin",
        app_metadata: {},
        user_metadata: {},
        aud: "authenticated",
        created_at: new Date().toISOString(),
        email
      } as User);
      return;
    }

    setIsSaving(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setIsSaving(false);

    if (error) {
      setNotice(`Login failed: ${error.message}`);
    }
  }

  async function signOut() {
    if (supabase) {
      await supabase.auth.signOut();
    }

    setUser(null);
    setStudentRecords(initialStudents);
    setAttendance(
      Object.fromEntries(initialStudents.map((student) => [student.id, student.attendance]))
    );
    setPaymentStudentId(null);
    setShowAddStudent(false);
    setNotice("");
  }

  if (authLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <LoginScreen onSignIn={signIn} isSaving={isSaving} notice={notice} />;
  }

  return (
    <main className="min-h-screen bg-[#eef3ee] text-[#162018]">
      <header className="bg-[#285f3c] px-4 pb-8 pt-5 text-white sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <LogoMark />
              <div>
                <p className="text-lg font-black leading-tight">Futsal Academy</p>
                <p className="text-sm text-white/70">Academy admin</p>
              </div>
            </div>
            <button
              onClick={signOut}
              className="rounded-full bg-white/12 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/20"
            >
              Sign out
            </button>
          </div>

          <section className="mt-8">
            <p className="text-sm font-semibold text-white/70">Welcome back</p>
            <h1 className="mt-1 text-3xl font-black tracking-normal sm:text-4xl">
              Manage students, attendance, and fees.
            </h1>
            {user.email && (
              <p className="mt-2 text-sm font-semibold text-white/65">{user.email}</p>
            )}
          </section>
        </div>
      </header>

      <section className="mx-auto -mt-6 max-w-6xl px-4 pb-24 sm:px-6">
        <div className="mb-3 rounded-2xl bg-white/90 px-4 py-3 text-sm font-black text-[#285f3c] shadow-[0_12px_40px_rgba(24,48,31,0.08)]">
          {dataSource === "supabase"
            ? "Connected to Supabase"
            : "Using local demo data until Supabase env vars are added"}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <SummaryCard label="Students" value={String(totalStudents)} helper="Total enrolled" icon={UsersRound} />
          <SummaryCard label="Present today" value={`${presentToday}/${totalStudents}`} helper="Attendance marked" icon={ClipboardCheck} />
          <SummaryCard label="Pending fees" value={money(pendingAmount)} helper={`${money(totalCollected)} collected`} icon={IndianRupee} />
        </div>

        <div className="mt-5 rounded-3xl bg-white p-3 shadow-[0_18px_60px_rgba(24,48,31,0.10)]">
          <nav className="grid grid-cols-4 gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl px-3 text-sm font-black transition ${
                  activeTab === item.id
                    ? "bg-[#285f3c] text-white"
                    : "bg-[#f4f7f4] text-[#66736a] hover:text-[#285f3c]"
                }`}
              >
                <item.icon size={18} />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-5">
          {activeTab === "students" && (
            <StudentsTab
              query={query}
              setQuery={setQuery}
              students={filteredStudents}
              onAddStudent={() => setShowAddStudent(true)}
              onSetStudentActive={setStudentActive}
              onRemoveStudent={removeStudent}
              isLoading={isLoading}
              isSaving={isSaving}
            />
          )}
          {activeTab === "attendance" && (
            <AttendanceTab
              attendance={attendance}
              setAttendance={setAttendance}
              selectedDate={selectedAttendanceDate}
              setSelectedDate={setSelectedAttendanceDate}
              hasSavedRecords={attendanceDateHasRecords}
              students={activeStudents}
              onSaveAttendance={saveAttendance}
              isSaving={isSaving}
            />
          )}
          {activeTab === "fees" && (
            <FeesTab
              students={activeStudents}
              selectedMonth={selectedFeeMonth}
              setSelectedMonth={setSelectedFeeMonth}
              paymentReports={feePaymentReports}
              onOpenPayment={openPayment}
            />
          )}
          {activeTab === "reports" && (
            <ReportsTab
              students={activeStudents}
              selectedMonth={selectedReportMonth}
              setSelectedMonth={setSelectedReportMonth}
              attendanceReports={attendanceReports}
              paymentReports={paymentReports}
            />
          )}
        </div>
      </section>

      {selectedPaymentStudent && (
        <PaymentModal
          student={selectedPaymentStudent}
          selectedMonth={selectedFeeMonth}
          onClose={() => setPaymentStudentId(null)}
          onSave={savePayment}
          isSaving={isSaving}
        />
      )}

      {showAddStudent && (
        <AddStudentModal
          onClose={() => setShowAddStudent(false)}
          onSave={addStudent}
          isSaving={isSaving}
        />
      )}

      {notice && (
        <NoticeToast message={notice} onClose={() => setNotice("")} />
      )}
    </main>
  );
}

function LoadingScreen() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#285f3c] px-4 py-10 text-white">
      <div className="text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-[1.5rem] bg-white shadow-[0_22px_70px_rgba(0,0,0,0.22)]">
          <LogoMark dark />
        </div>
        <p className="mt-5 text-xl font-black">Loading Futsal Academy...</p>
      </div>
    </main>
  );
}

function LoginScreen({
  onSignIn,
  isSaving,
  notice
}: {
  onSignIn: (email: string, password: string) => void;
  isSaving: boolean;
  notice: string;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <main className="grid min-h-screen place-items-center bg-[#285f3c] px-4 py-10 text-white">
      <section className="w-full max-w-md text-center">
        <div className="mx-auto grid h-28 w-28 place-items-center rounded-[2rem] bg-white shadow-[0_22px_70px_rgba(0,0,0,0.22)]">
          <LogoMark dark />
        </div>
        <h1 className="mt-7 text-4xl font-black tracking-normal">Futsal Academy</h1>
        <p className="mt-2 text-white/70">Simple academy management for admins</p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSignIn(email, password);
          }}
          className="mt-10 rounded-[1.75rem] bg-white p-6 text-left text-[#162018] shadow-[0_24px_80px_rgba(0,0,0,0.18)]"
        >
          <h2 className="text-2xl font-black">Sign in to your account</h2>
          <label className="mt-6 block">
            <span className="text-sm font-black">Email or Phone Number</span>
            <div className="mt-2 flex h-14 items-center gap-3 rounded-2xl border border-[#dfe5dd] bg-[#f6f7f4] px-4">
              <UserRound size={18} className="text-[#7b887f]" />
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full bg-transparent text-sm font-semibold outline-none placeholder:text-[#98a39a]"
                placeholder="you@gmail.com or 98XXXXXXXX"
              />
            </div>
          </label>
          <label className="mt-5 block">
            <span className="text-sm font-black">Password</span>
            <div className="mt-2 flex h-14 items-center gap-3 rounded-2xl border border-[#dfe5dd] bg-[#f6f7f4] px-4">
              <Lock size={18} className="text-[#7b887f]" />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full bg-transparent text-sm font-semibold outline-none placeholder:text-[#98a39a]"
                placeholder="••••••••"
              />
            </div>
          </label>
          {notice && (
            <p className="mt-4 rounded-2xl bg-[#ffe7e7] px-4 py-3 text-sm font-black text-[#b42323]">
              {notice}
            </p>
          )}
          <button
            disabled={isSaving || !email || !password}
            className="mt-6 h-14 w-full rounded-2xl bg-[#285f3c] text-base font-black text-white transition hover:bg-[#214f32] disabled:cursor-not-allowed disabled:bg-[#dfe5dd] disabled:text-[#7b887f]"
          >
            {isSaving ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <p className="mt-8 text-sm text-white/55">Admin access only</p>
      </section>
    </main>
  );
}

function StudentsTab({
  query,
  setQuery,
  students,
  onAddStudent,
  onSetStudentActive,
  onRemoveStudent,
  isLoading,
  isSaving
}: {
  query: string;
  setQuery: (value: string) => void;
  students: Student[];
  onAddStudent: () => void;
  onSetStudentActive: (studentId: number, isActive: boolean) => void;
  onRemoveStudent: (studentId: number) => void;
  isLoading: boolean;
  isSaving: boolean;
}) {
  return (
    <section className="rounded-[1.75rem] bg-white p-4 shadow-[0_18px_60px_rgba(24,48,31,0.10)] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[#77837a]">Student list</p>
          <h2 className="text-2xl font-black tracking-normal">Students</h2>
        </div>
        <button
          onClick={onAddStudent}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#285f3c] px-4 text-sm font-black text-white"
        >
          <Plus size={18} />
          Add Student
        </button>
      </div>

      <label className="mt-5 flex h-13 items-center gap-3 rounded-2xl border border-[#dfe5dd] bg-[#f7f9f6] px-4 py-4">
        <Search size={18} className="text-[#7b887f]" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full bg-transparent text-sm font-semibold outline-none placeholder:text-[#98a39a]"
          placeholder="Search student, phone, or batch"
        />
      </label>

      <div className="mt-5 space-y-3">
        {isLoading ? (
          <EmptyState title="Loading students" text="Fetching academy records from Supabase." />
        ) : students.length > 0 ? (
          students.map((student) => (
            <StudentRow
              key={student.id}
              student={student}
              onSetStudentActive={onSetStudentActive}
              onRemoveStudent={onRemoveStudent}
              isSaving={isSaving}
            />
          ))
        ) : (
          <EmptyState title="No students found" text="Try another name, phone number, or batch." />
        )}
      </div>
    </section>
  );
}

function AddStudentModal({
  onClose,
  onSave,
  isSaving
}: {
  onClose: () => void;
  onSave: (student: NewStudent) => void;
  isSaving: boolean;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [batch, setBatch] = useState("Junior");
  const [fee, setFee] = useState("4500");

  const feeValue = Number(fee);
  const canSave = name.trim().length > 1 && phone.trim().length >= 7 && Number.isFinite(feeValue) && feeValue > 0;

  function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave) return;

    onSave({
      name: name.trim(),
      phone: phone.trim(),
      batch,
      fee: feeValue
    });
  }

  return (
    <div className="fixed inset-0 z-30 grid place-items-center overflow-y-auto bg-[#162018]/55 px-4 py-6 backdrop-blur-sm">
      <form
        onSubmit={submitForm}
        className="w-full max-w-md rounded-[1.75rem] bg-white p-5 text-[#162018] shadow-[0_24px_80px_rgba(0,0,0,0.24)]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-[#77837a]">New student</p>
            <h2 className="mt-1 text-2xl font-black tracking-normal">Add Student</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-full bg-[#f4f7f4] text-[#66736a]"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <FormField label="Student name">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-13 w-full rounded-2xl border border-[#dfe5dd] bg-[#f6f7f4] px-4 py-4 text-sm font-black outline-none focus:border-[#285f3c]"
              placeholder="Enter full name"
              autoFocus
            />
          </FormField>

          <FormField label="Phone number">
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              inputMode="tel"
              className="h-13 w-full rounded-2xl border border-[#dfe5dd] bg-[#f6f7f4] px-4 py-4 text-sm font-black outline-none focus:border-[#285f3c]"
              placeholder="98XXXXXXXX"
            />
          </FormField>

          <FormField label="Batch">
            <select
              value={batch}
              onChange={(event) => setBatch(event.target.value)}
              className="h-13 w-full rounded-2xl border border-[#dfe5dd] bg-[#f6f7f4] px-4 py-4 text-sm font-black outline-none focus:border-[#285f3c]"
            >
              <option>Junior</option>
              <option>Senior</option>
              <option>Morning</option>
              <option>Evening</option>
              <option>Weekend</option>
            </select>
          </FormField>

          <FormField label="Monthly fee">
            <input
              value={fee}
              onChange={(event) => setFee(event.target.value)}
              inputMode="numeric"
              className="h-13 w-full rounded-2xl border border-[#dfe5dd] bg-[#f6f7f4] px-4 py-4 text-sm font-black outline-none focus:border-[#285f3c]"
              placeholder="4500"
            />
          </FormField>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-2xl bg-[#f4f7f4] text-sm font-black text-[#66736a]"
          >
            Cancel
          </button>
          <button
            disabled={!canSave || isSaving}
            className="h-12 rounded-2xl bg-[#285f3c] text-sm font-black text-white disabled:cursor-not-allowed disabled:bg-[#dfe5dd] disabled:text-[#7b887f]"
          >
            {isSaving ? "Saving..." : "Save Student"}
          </button>
        </div>
      </form>
    </div>
  );
}

function FormField({
  label,
  children
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-black">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}

function AttendanceTab({
  attendance,
  setAttendance,
  selectedDate,
  setSelectedDate,
  hasSavedRecords,
  students,
  onSaveAttendance,
  isSaving
}: {
  attendance: Record<number, AttendanceStatus>;
  setAttendance: (value: Record<number, AttendanceStatus>) => void;
  selectedDate: string;
  setSelectedDate: (value: string) => void;
  hasSavedRecords: boolean;
  students: Student[];
  onSaveAttendance: () => void;
  isSaving: boolean;
}) {
  return (
    <section className="rounded-[1.75rem] bg-white p-4 shadow-[0_18px_60px_rgba(24,48,31,0.10)] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[#77837a]">{selectedDate}</p>
          <h2 className="text-2xl font-black tracking-normal">Attendance</h2>
          <p className="mt-1 text-sm font-semibold text-[#77837a]">
            {hasSavedRecords ? "Saved attendance loaded" : "No saved attendance for this date yet"}
          </p>
        </div>
        <div className="grid gap-3 sm:flex sm:items-center">
          <label className="flex h-12 items-center gap-3 rounded-2xl border border-[#dfe5dd] bg-[#f7f9f6] px-4">
            <CalendarDays size={18} className="text-[#285f3c]" />
            <input
              type="date"
              value={selectedDate}
              max={todayString()}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="bg-transparent text-sm font-black text-[#162018] outline-none"
              title="Select attendance date"
            />
          </label>
          <button
            onClick={onSaveAttendance}
            disabled={isSaving}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#285f3c] px-4 text-sm font-black text-white"
          >
            <Check size={18} />
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {students.length > 0 ? (
          students.map((student) => (
            <article
              key={student.id}
              className="rounded-2xl border border-[#e5ebe3] bg-[#fbfcfa] p-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-black">{student.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-[#77837a]">{student.batch} Batch</p>
                </div>
                <CalendarDays size={20} className="text-[#285f3c]" />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {(["Present", "Absent", "Late"] as AttendanceStatus[]).map((status) => (
                  <button
                    key={status}
                    onClick={() => setAttendance({ ...attendance, [student.id]: status })}
                    className={`h-11 rounded-xl text-sm font-black transition ${
                      attendance[student.id] === status
                        ? "bg-[#285f3c] text-white"
                        : "bg-white text-[#66736a] ring-1 ring-[#e5ebe3]"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </article>
          ))
        ) : (
          <EmptyState title="No students yet" text="Add a student first to mark attendance." />
        )}
      </div>
    </section>
  );
}

function FeesTab({
  students,
  selectedMonth,
  setSelectedMonth,
  paymentReports,
  onOpenPayment
}: {
  students: Student[];
  selectedMonth: string;
  setSelectedMonth: (value: string) => void;
  paymentReports: PaymentReportRow[];
  onOpenPayment: (studentId?: number) => void;
}) {
  const selectedMonthLabel = monthLabel(selectedMonth);
  const monthlyCollected = paymentReports.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0
  );

  return (
    <section className="rounded-[1.75rem] bg-white p-4 shadow-[0_18px_60px_rgba(24,48,31,0.10)] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[#77837a]">{selectedMonthLabel}</p>
          <h2 className="text-2xl font-black tracking-normal">Fee Tracking</h2>
        </div>
        <div className="grid gap-3 sm:flex sm:items-center">
          <label className="flex h-12 items-center gap-3 rounded-2xl border border-[#dfe5dd] bg-[#f7f9f6] px-4">
            <CalendarDays size={18} className="text-[#285f3c]" />
            <input
              type="month"
              value={selectedMonth}
              max={currentMonthValue()}
              onChange={(event) => setSelectedMonth(event.target.value)}
              className="bg-transparent text-sm font-black text-[#162018] outline-none"
              title="Select payment month"
            />
          </label>
          <button
            onClick={() => onOpenPayment()}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#285f3c] px-4 text-sm font-black text-white"
          >
            <CreditCard size={18} />
            Mark Payment
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <ReportCard label="Collected this month" value={money(monthlyCollected)} />
        <ReportCard label="Payment records" value={String(paymentReports.length)} helper={selectedMonthLabel} />
      </div>

      <div className="mt-5 space-y-3">
        {students.length > 0 ? (
          students.map((student) => {
          const due = student.fee - student.paid;
          return (
            <article
              key={student.id}
              className="rounded-2xl border border-[#e5ebe3] bg-[#fbfcfa] p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-black">{student.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-[#77837a]">{student.batch} Batch</p>
                </div>
                <StatusBadge status={student.feeStatus} />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <FeeBox label="Fee" value={money(student.fee)} />
                <FeeBox label="Paid" value={money(student.paid)} />
                <FeeBox label="Due" value={money(due)} strong={due > 0} />
              </div>
              <button
                onClick={() => onOpenPayment(student.id)}
                disabled={due <= 0}
                className="mt-4 h-11 w-full rounded-xl bg-[#285f3c] text-sm font-black text-white transition hover:bg-[#214f32] disabled:cursor-not-allowed disabled:bg-[#dfe5dd] disabled:text-[#7b887f]"
              >
                {due > 0 ? "Pay Now" : "Paid"}
              </button>
            </article>
          );
        })
        ) : (
          <EmptyState title="No fee records" text="Add a student to create a monthly fee record." />
        )}
      </div>

      <div className="mt-5 rounded-2xl border border-[#e5ebe3] bg-[#fbfcfa] p-4">
        <h3 className="text-lg font-black">Payments in {selectedMonthLabel}</h3>
        <div className="mt-4 space-y-2">
          {paymentReports.length > 0 ? (
            paymentReports.slice(0, 8).map((payment) => (
              <ReportRow
                key={payment.id}
                title={payment.student_name}
                detail={`${payment.batch} · ${payment.payment_date}`}
                value={money(payment.amount)}
              />
            ))
          ) : (
            <EmptyState
              title="No payments for this month"
              text="Choose another month or mark a payment for this month."
            />
          )}
        </div>
      </div>
    </section>
  );
}

function ReportsTab({
  students,
  selectedMonth,
  setSelectedMonth,
  attendanceReports,
  paymentReports
}: {
  students: Student[];
  selectedMonth: string;
  setSelectedMonth: (value: string) => void;
  attendanceReports: AttendanceReportRow[];
  paymentReports: PaymentReportRow[];
}) {
  const monthStart = monthStartString(selectedMonth);
  const selectedMonthLabel = monthLabel(selectedMonth);
  const monthAttendance = attendanceReports;
  const monthlyPayments = paymentReports;

  const monthPresent = monthAttendance.filter((report) => report.status === "Present").length;
  const monthLate = monthAttendance.filter((report) => report.status === "Late").length;
  const monthAbsent = monthAttendance.filter((report) => report.status === "Absent").length;
  const totalExpected = students.reduce((sum, student) => sum + student.fee, 0);
  const totalPaid = students.reduce((sum, student) => sum + student.paid, 0);
  const totalDue = totalExpected - totalPaid;
  const paidStudents = students.filter((student) => student.feeStatus === "Paid").length;
  const pendingStudents = students.filter((student) => student.feeStatus !== "Paid").length;
  const monthlyHistoryCollected = monthlyPayments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0
  );

  function downloadFeeCsv() {
    const rows = [
      ["Month", selectedMonthLabel],
      [],
      ["Student", "Batch", "Monthly Fee", "Current Paid", "Current Due", "Status"],
      ...students.map((student) => [
        student.name,
        student.batch,
        student.fee,
        student.paid,
        student.fee - student.paid,
        student.feeStatus
      ]),
      [],
      ["Payment History"],
      ["Student", "Batch", "Amount", "Date"],
      ...monthlyPayments.map((payment) => [
        payment.student_name,
        payment.batch,
        payment.amount,
        payment.payment_date
      ])
    ];
    const csv = rows.map((row) => row.map(csvEscape).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `futsal-report-${selectedMonth}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="rounded-[1.75rem] bg-white p-4 shadow-[0_18px_60px_rgba(24,48,31,0.10)] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[#77837a]">{selectedMonthLabel}</p>
          <h2 className="text-2xl font-black tracking-normal">Reports</h2>
        </div>
        <div className="grid gap-3 sm:flex sm:items-center">
          <label className="flex h-12 items-center gap-3 rounded-2xl border border-[#dfe5dd] bg-[#f7f9f6] px-4">
            <CalendarDays size={18} className="text-[#285f3c]" />
            <input
              type="month"
              value={selectedMonth}
              max={currentMonthValue()}
              onChange={(event) => setSelectedMonth(event.target.value)}
              className="bg-transparent text-sm font-black text-[#162018] outline-none"
              title="Select report month"
            />
          </label>
          <button
            onClick={downloadFeeCsv}
            className="inline-flex h-12 items-center justify-center rounded-2xl bg-[#285f3c] px-4 text-sm font-black text-white"
          >
            Download CSV
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <ReportCard label="Expected fees" value={money(totalExpected)} />
        <ReportCard label="Collected" value={money(totalPaid)} helper={`${money(monthlyHistoryCollected)} recorded in ${selectedMonthLabel}`} />
        <ReportCard label="Pending" value={money(totalDue)} helper={`${pendingStudents} pending, ${paidStudents} paid`} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#e5ebe3] bg-[#fbfcfa] p-4">
          <h3 className="text-lg font-black">Attendance report</h3>
          <p className="mt-1 text-sm font-semibold text-[#77837a]">{selectedMonthLabel}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <FeeBox label="Present" value={String(monthPresent)} />
            <FeeBox label="Late" value={String(monthLate)} />
            <FeeBox label="Absent" value={String(monthAbsent)} strong={monthAbsent > 0} />
          </div>
          <div className="mt-4 space-y-2">
            {monthAttendance.length > 0 ? (
              monthAttendance.slice(0, 8).map((report) => (
                <ReportRow
                  key={`${report.student_id}-${report.attendance_date}`}
                  title={report.student_name}
                  detail={`${report.batch} · ${report.attendance_date}`}
                  value={report.status}
                />
              ))
            ) : (
              <EmptyState
                title="No attendance for this month"
                text="Choose another month or save attendance to create records."
              />
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#e5ebe3] bg-[#fbfcfa] p-4">
          <h3 className="text-lg font-black">Monthly fee report</h3>
          <p className="mt-1 text-sm font-semibold text-[#77837a]">From {monthStart}</p>
          <div className="mt-4 space-y-2">
            {students.map((student) => (
              <ReportRow
                key={student.id}
                title={student.name}
                detail={`${student.batch} · Due ${money(student.fee - student.paid)}`}
                value={student.feeStatus}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-[#e5ebe3] bg-[#fbfcfa] p-4">
        <h3 className="text-lg font-black">Recent payments</h3>
        <div className="mt-4 space-y-2">
          {monthlyPayments.length > 0 ? (
            monthlyPayments.slice(0, 8).map((payment) => (
              <ReportRow
                key={payment.id}
                title={payment.student_name}
                detail={`${payment.batch} · ${payment.payment_date}`}
                value={money(payment.amount)}
              />
            ))
          ) : (
            <EmptyState
              title="No payment history yet"
              text="Mark a payment to create a payment record."
            />
          )}
        </div>
      </div>
    </section>
  );
}

function ReportCard({
  label,
  value,
  helper
}: {
  label: string;
  value: string;
  helper?: string;
}) {
  return (
    <article className="rounded-2xl border border-[#e5ebe3] bg-[#fbfcfa] p-4">
      <p className="text-sm font-bold text-[#77837a]">{label}</p>
      <p className="mt-2 text-2xl font-black">{value}</p>
      {helper && <p className="mt-2 text-xs font-bold text-[#77837a]">{helper}</p>}
    </article>
  );
}

function ReportRow({
  title,
  detail,
  value
}: {
  title: string;
  detail: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3 ring-1 ring-[#e5ebe3]">
      <div className="min-w-0">
        <p className="truncate font-black">{title}</p>
        <p className="mt-1 truncate text-sm font-semibold text-[#77837a]">{detail}</p>
      </div>
      <span className="shrink-0 text-sm font-black text-[#285f3c]">{value}</span>
    </div>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[#dfe5dd] bg-[#fbfcfa] p-6 text-center">
      <p className="font-black text-[#162018]">{title}</p>
      <p className="mt-1 text-sm font-semibold text-[#77837a]">{text}</p>
    </div>
  );
}

function PaymentModal({
  student,
  selectedMonth,
  onClose,
  onSave,
  isSaving
}: {
  student: Student;
  selectedMonth: string;
  onClose: () => void;
  onSave: (studentId: number, amount: number, paymentDate: string) => void;
  isSaving: boolean;
}) {
  const due = student.fee - student.paid;
  const [amount, setAmount] = useState(String(due));
  const [paymentDate, setPaymentDate] = useState(defaultDateForMonth(selectedMonth));
  const amountValue = Number(amount);
  const canSave =
    Number.isFinite(amountValue) &&
    amountValue > 0 &&
    paymentDate.startsWith(selectedMonth);

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-[#162018]/55 px-4 backdrop-blur-sm">
      <section className="w-full max-w-md rounded-[1.75rem] bg-white p-5 text-[#162018] shadow-[0_24px_80px_rgba(0,0,0,0.24)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-[#77837a]">Mark payment</p>
            <h2 className="mt-1 text-2xl font-black tracking-normal">{student.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-full bg-[#f4f7f4] text-[#66736a]"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          <FeeBox label="Fee" value={money(student.fee)} />
          <FeeBox label="Paid" value={money(student.paid)} />
          <FeeBox label="Due" value={money(due)} strong={due > 0} />
        </div>

        <label className="mt-5 block">
          <span className="text-sm font-black">Payment amount</span>
          <input
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            inputMode="numeric"
            className="mt-2 h-14 w-full rounded-2xl border border-[#dfe5dd] bg-[#f6f7f4] px-4 text-base font-black outline-none focus:border-[#285f3c]"
          />
        </label>

        <label className="mt-5 block">
          <span className="text-sm font-black">Payment date</span>
          <input
            type="date"
            value={paymentDate}
            min={monthStartString(selectedMonth)}
            max={
              selectedMonth === currentMonthValue()
                ? todayString()
                : formatLocalDate(
                    new Date(
                      Number(selectedMonth.slice(0, 4)),
                      Number(selectedMonth.slice(5, 7)),
                      0
                    )
                  )
            }
            onChange={(event) => setPaymentDate(event.target.value)}
            className="mt-2 h-14 w-full rounded-2xl border border-[#dfe5dd] bg-[#f6f7f4] px-4 text-base font-black outline-none focus:border-[#285f3c]"
          />
        </label>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            onClick={onClose}
            className="h-12 rounded-2xl bg-[#f4f7f4] text-sm font-black text-[#66736a]"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(student.id, amountValue, paymentDate)}
            disabled={!canSave || isSaving}
            className="h-12 rounded-2xl bg-[#285f3c] text-sm font-black text-white disabled:cursor-not-allowed disabled:bg-[#dfe5dd] disabled:text-[#7b887f]"
          >
            {isSaving ? "Saving..." : "Save Payment"}
          </button>
        </div>
      </section>
    </div>
  );
}

function StudentRow({
  student,
  onSetStudentActive,
  onRemoveStudent,
  isSaving
}: {
  student: Student;
  onSetStudentActive: (studentId: number, isActive: boolean) => void;
  onRemoveStudent: (studentId: number) => void;
  isSaving: boolean;
}) {
  return (
    <article
      className={`rounded-2xl border border-[#e5ebe3] p-4 ${
        student.isActive ? "bg-[#fbfcfa]" : "bg-[#f4f7f4]"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-sm font-black text-white ${
              student.isActive ? "bg-[#285f3c]" : "bg-[#8a958e]"
            }`}
          >
            {student.name
              .split(" ")
              .map((part) => part[0])
              .join("")}
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-black">{student.name}</h3>
            <p className="mt-1 truncate text-sm font-semibold text-[#77837a]">
              {student.phone} · {student.batch}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center">
          {!student.isActive && <StatusPill label="Inactive" tone="slate" />}
          <StatusBadge status={student.feeStatus} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
        <button
          onClick={() => onSetStudentActive(student.id, !student.isActive)}
          disabled={isSaving}
          className="h-10 rounded-xl bg-[#edf4ed] px-3 text-sm font-black text-[#285f3c] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {student.isActive ? "Deactivate" : "Activate"}
        </button>
        <button
          onClick={() => onRemoveStudent(student.id)}
          disabled={isSaving}
          className="h-10 rounded-xl bg-[#ffe7e7] px-3 text-sm font-black text-[#b42323] disabled:cursor-not-allowed disabled:opacity-60"
        >
          Remove
        </button>
      </div>
    </article>
  );
}

function SummaryCard({
  label,
  value,
  helper,
  icon: Icon
}: {
  label: string;
  value: string;
  helper: string;
  icon: typeof UsersRound;
}) {
  return (
    <article className="rounded-3xl bg-white p-5 shadow-[0_18px_60px_rgba(24,48,31,0.10)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-[#77837a]">{label}</p>
          <p className="mt-2 text-2xl font-black tracking-normal">{value}</p>
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#edf4ed] text-[#285f3c]">
          <Icon size={20} />
        </div>
      </div>
      <p className="mt-3 text-sm font-semibold text-[#77837a]">{helper}</p>
    </article>
  );
}

function StatusBadge({ status }: { status: FeeStatus }) {
  const className =
    status === "Paid"
      ? "bg-[#e7f6ec] text-[#217a3a]"
      : status === "Partial"
        ? "bg-[#fff5d8] text-[#9a6a00]"
        : "bg-[#ffe7e7] text-[#b42323]";

  return (
    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-black ${className}`}>
      {status}
    </span>
  );
}

function StatusPill({ label, tone }: { label: string; tone: "slate" }) {
  const className = tone === "slate" ? "bg-[#e8ece8] text-[#66736a]" : "";

  return (
    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-black ${className}`}>
      {label}
    </span>
  );
}

function FeeBox({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="rounded-2xl bg-white p-3 ring-1 ring-[#e5ebe3]">
      <p className="text-xs font-black uppercase tracking-[0.08em] text-[#97a19a]">{label}</p>
      <p className={`mt-1 text-sm font-black ${strong ? "text-[#b42323]" : "text-[#162018]"}`}>
        {value}
      </p>
    </div>
  );
}

function LogoMark({ dark = false }: { dark?: boolean }) {
  return (
    <div
      className={`grid h-12 w-12 place-items-center rounded-2xl ${
        dark ? "bg-[#285f3c] text-white" : "bg-white/14 text-white"
      }`}
    >
      <ShieldCheck size={25} />
    </div>
  );
}

function NoticeToast({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div className="fixed bottom-5 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center justify-between gap-3 rounded-2xl bg-[#162018] px-4 py-3 text-sm font-black text-white shadow-[0_18px_50px_rgba(0,0,0,0.24)]">
      <span>{message}</span>
      <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full bg-white/10" title="Dismiss">
        <X size={16} />
      </button>
    </div>
  );
}
