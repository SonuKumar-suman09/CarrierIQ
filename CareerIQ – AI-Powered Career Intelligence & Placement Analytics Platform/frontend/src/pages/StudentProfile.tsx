import { EmptyState, ErrorState, LoadingCard } from '@/components/AsyncStates';
import { SectionCard } from '@/components/SectionCard';
import { StatCard } from '@/components/StatCard';
import { useStudentProfileQuery } from '@/api/hooks';

type StudentProfileProps = {
  studentId: number | undefined;
};

export function StudentProfile({ studentId }: StudentProfileProps) {
  const studentQuery = useStudentProfileQuery(studentId);

  if (studentQuery.isLoading) {
    return <LoadingCard />;
  }

  if (studentQuery.isError) {
    return <ErrorState title="Student profile unavailable" message="The selected student profile could not be loaded." />;
  }

  const student = studentQuery.data;
  if (!student) {
    return <EmptyState title="No student selected" message="Choose a student to see profile details." />;
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="CGPA" value={student.cgpa.toFixed(2)} delta={student.department ?? 'Unknown department'} tone="accent" />
        <StatCard label="Communication" value={student.communication_score.toFixed(0)} delta="Profile metric" tone="emerald" />
        <StatCard label="Attendance" value={student.attendance.toFixed(0)} delta="Profile metric" tone="ember" />
        <StatCard label="Status" value={student.is_active ? 'Active' : 'Inactive'} delta={student.student_code} tone="cyan" />
      </section>

      <SectionCard title={student.full_name} eyebrow="Student profile">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-slate-200">
            <p className="text-sm uppercase tracking-[0.25em] text-accent-400">Email</p>
            <p className="mt-2 text-white">{student.email}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-slate-200">
            <p className="text-sm uppercase tracking-[0.25em] text-accent-400">Created</p>
            <p className="mt-2 text-white">{new Date(student.created_at).toLocaleDateString()}</p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
