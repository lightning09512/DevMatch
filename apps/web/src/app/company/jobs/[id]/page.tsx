'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ApplicationStatus, type MatchResult } from '@repo/shared';
import { useAuth } from '@/components/auth-provider';
import { ApiError, apiFetch } from '@/lib/api';
import type { ApplicationDto } from '@/lib/types';

interface CandidateRecommendation {
  student: {
    id: string;
    major: string;
    academicYear: number;
    gpa: number | null;
    githubUrl: string | null;
    user: { fullName: string; email: string };
    skills: Array<{ skillId: string; level: number; skill: { name: string } }>;
  };
  match: MatchResult;
}

export default function CompanyJobDetailPage() {
  const params = useParams<{ id: string }>();
  const { token, isLoading: authLoading } = useAuth();
  const [tab, setTab] = useState<'recommended' | 'applications'>('recommended');
  const [candidates, setCandidates] = useState<CandidateRecommendation[]>([]);
  const [applications, setApplications] = useState<ApplicationDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !token || !params.id) return;
    setLoading(true);
    Promise.all([
      apiFetch<CandidateRecommendation[]>(
        `/jobs/${params.id}/recommended-candidates`,
        { token },
      ),
      apiFetch<ApplicationDto[]>(`/applications/job/${params.id}`, { token }),
    ])
      .then(([recs, apps]) => {
        setCandidates(recs);
        setApplications(apps);
      })
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : 'Không tải được danh sách ứng viên'),
      )
      .finally(() => setLoading(false));
  }, [authLoading, token, params.id]);

  async function updateAppStatus(appId: string, status: ApplicationStatus) {
    if (!token) return;
    try {
      await apiFetch(`/applications/${appId}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status } : a)),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Cập nhật trạng thái thất bại');
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-5">
      <Link
        href="/company/jobs"
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại danh sách tin tuyển dụng
      </Link>

      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setTab('recommended')}
          className={`rounded-md px-3 py-1.5 text-sm font-medium ${
            tab === 'recommended'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Ứng viên gợi ý ({candidates.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('applications')}
          className={`rounded-md px-3 py-1.5 text-sm font-medium ${
            tab === 'applications'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Hồ sơ đã nộp ({applications.length})
        </button>
      </div>

      {error && (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-lg border border-slate-200 bg-white" />
      ) : tab === 'recommended' ? (
        <div className="grid gap-3">
          {candidates.map(({ student, match }) => (
            <div
              key={student.id}
              className="rounded-lg border border-slate-200 bg-white p-5"
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {student.user.fullName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {student.major} · Năm {student.academicYear} · {student.user.email}
                  </p>
                </div>
                <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 font-mono text-sm font-semibold text-blue-700">
                  {match.totalScore}% Tương thích
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {student.skills.map((s) => (
                  <span
                    key={s.skillId}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700"
                  >
                    {s.skill.name}
                  </span>
                ))}
              </div>

              {match.missingMustHave.length > 0 && (
                <p className="mt-2 text-xs text-rose-600">
                  Còn thiếu bắt buộc:{' '}
                  {match.missingMustHave.map((m) => m.skillName).join(', ')}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-3">
          {applications.map((app) => (
            <div
              key={app.id}
              className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {app.studentProfile?.user.fullName}
                </h3>
                <p className="text-xs text-slate-500">
                  {app.studentProfile?.major} · Độ phù hợp lúc nộp:{' '}
                  <span className="font-mono font-semibold text-slate-800">
                    {app.matchScoreSnapshot ?? 0}%
                  </span>
                </p>
                {app.coverNote && (
                  <p className="mt-2 text-sm text-slate-700">{app.coverNote}</p>
                )}
              </div>
              <select
                value={app.status}
                onChange={(e) =>
                  void updateAppStatus(app.id, e.target.value as ApplicationStatus)
                }
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
              >
                <option value={ApplicationStatus.SUBMITTED}>Đã nộp</option>
                <option value={ApplicationStatus.REVIEWING}>Đang xem xét</option>
                <option value={ApplicationStatus.INTERVIEW}>Mời phỏng vấn</option>
                <option value={ApplicationStatus.ACCEPTED}>Nhận thực tập</option>
                <option value={ApplicationStatus.REJECTED}>Từ chối</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
