'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { ApiError, apiFetch } from '@/lib/api';
import type { ApplicationDto, JobDto } from '@/lib/types';

const STATUS_LABELS: Record<string, { label: string; style: string }> = {
  SUBMITTED: { label: 'Đã nộp', style: 'border-slate-200 bg-slate-50 text-slate-700' },
  REVIEWING: { label: 'Đang xem xét', style: 'border-blue-200 bg-blue-50 text-blue-700' },
  INTERVIEW: { label: 'Mời phỏng vấn', style: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
  ACCEPTED: { label: 'Đã nhận', style: 'border-emerald-300 bg-emerald-100 text-emerald-800' },
  REJECTED: { label: 'Từ chối', style: 'border-rose-200 bg-rose-50 text-rose-700' },
};

interface SavedJobRow {
  jobId: string;
  createdAt: string;
  job: JobDto;
}

export default function StudentApplicationsPage() {
  const { token, isLoading: authLoading } = useAuth();
  const [tab, setTab] = useState<'applied' | 'saved'>('applied');
  const [applications, setApplications] = useState<ApplicationDto[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedJobRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !token) return;
    setLoading(true);
    Promise.all([
      apiFetch<ApplicationDto[]>('/applications/mine', { token }),
      apiFetch<SavedJobRow[]>('/students/me/saved-jobs', { token }),
    ])
      .then(([apps, saved]) => {
        setApplications(apps);
        setSavedJobs(saved);
      })
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : 'Không tải được dữ liệu'),
      )
      .finally(() => setLoading(false));
  }, [authLoading, token]);

  async function removeSavedJob(jobId: string) {
    if (!token) return;
    try {
      await apiFetch(`/students/me/saved-jobs/${jobId}`, {
        method: 'DELETE',
        token,
      });
      setSavedJobs((prev) => prev.filter((item) => item.jobId !== jobId));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không thể bỏ lưu việc làm');
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#121212]">Việc làm của tôi</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Theo dõi các vị trí thực tập đã ứng tuyển và danh sách việc làm đã lưu.
        </p>
      </div>

      <div className="flex gap-2 border-b border-neutral-200 pb-2">
        <button
          type="button"
          onClick={() => setTab('applied')}
          className={`rounded-md px-3.5 py-1.5 text-sm font-medium ${
            tab === 'applied'
              ? 'bg-[#ED1B2F] text-white'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Đã ứng tuyển ({applications.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('saved')}
          className={`rounded-md px-3.5 py-1.5 text-sm font-medium ${
            tab === 'saved'
              ? 'bg-[#ED1B2F] text-white'
              : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Việc đã lưu ({savedJobs.length})
        </button>
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-lg border border-neutral-200 bg-white" />
      ) : error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : tab === 'applied' ? (
        applications.length === 0 ? (
          <div className="rounded-lg border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-500">
            Bạn chưa ứng tuyển vào vị trí nào.{' '}
            <Link href="/" className="font-medium text-[#ED1B2F] hover:underline">
              Khám phá việc làm ngay
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold uppercase text-neutral-500">
                <tr>
                  <th className="px-4 py-3">Vị trí</th>
                  <th className="px-4 py-3">Doanh nghiệp</th>
                  <th className="px-4 py-3">Độ phù hợp lúc nộp</th>
                  <th className="px-4 py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {applications.map((app) => {
                  const badge = STATUS_LABELS[app.status] ?? {
                    label: app.status,
                    style: 'border-slate-200 bg-slate-50 text-slate-700',
                  };
                  return (
                    <tr key={app.id} className="hover:bg-neutral-50">
                      <td className="px-4 py-3 font-medium text-[#121212]">
                        <Link href={`/jobs/${app.jobId}`} className="hover:text-[#ED1B2F]">
                          {app.job?.title ?? app.jobId}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-neutral-700">
                        {app.job?.companyProfile.companyName}
                      </td>
                      <td className="px-4 py-3 font-mono text-neutral-800">
                        {app.matchScoreSnapshot !== null
                          ? `${app.matchScoreSnapshot}%`
                          : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded border px-2 py-0.5 text-xs font-medium ${badge.style}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      ) : savedJobs.length === 0 ? (
        <div className="rounded-lg border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-500">
          Bạn chưa lưu công việc nào. Hãy bấm biểu tượng trái tim trên tin tuyển dụng để lưu lại.
        </div>
      ) : (
        <div className="grid gap-3">
          {savedJobs.map(({ job }) => (
            <div
              key={job.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-neutral-200 bg-white p-4"
            >
              <div>
                <Link
                  href={`/jobs/${job.id}`}
                  className="text-base font-semibold text-[#121212] hover:text-[#ED1B2F]"
                >
                  {job.title}
                </Link>
                <p className="mt-0.5 text-xs text-neutral-500">
                  {job.companyProfile.companyName} · {job.location} · {job.workMode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void removeSavedJob(job.id)}
                className="inline-flex items-center gap-1 rounded border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-600 hover:border-rose-200 hover:bg-rose-50 hover:text-[#ED1B2F]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Bỏ lưu</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
