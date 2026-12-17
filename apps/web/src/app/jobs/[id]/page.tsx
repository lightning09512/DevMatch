'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import {
  SkillRequirementType,
  UserRole,
  type MatchResult,
} from '@repo/shared';
import { useAuth } from '@/components/auth-provider';
import { ApiError, apiFetch } from '@/lib/api';
import { LEVEL_LABELS, type JobDto } from '@/lib/types';

export default function JobDetailPage() {
  const params = useParams<{ id: string }>();
  const { user, token, isLoading: authLoading } = useAuth();
  const [job, setJob] = useState<JobDto | null>(null);
  const [match, setMatch] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState<string | null>(null);
  const [applyError, setApplyError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !params.id) return;
    let cancelled = false;

    async function loadDetail() {
      setLoading(true);
      setError(null);

      try {
        if (user?.role === UserRole.STUDENT && token) {
          try {
            const res = await apiFetch<{ job: JobDto; match: MatchResult }>(
              `/students/me/jobs/${params.id}/match`,
              { token },
            );
            if (!cancelled) {
              setJob(res.job);
              setMatch(res.match);
            }
            return;
          } catch (err) {
            if (!(err instanceof ApiError && err.status === 404)) {
              throw err;
            }
          }
        }

        const publicJob = await apiFetch<JobDto>(`/jobs/${params.id}`);
        if (!cancelled) {
          setJob(publicJob);
          setMatch(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Không tải được thông tin vị trí');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadDetail();
    return () => {
      cancelled = true;
    };
  }, [authLoading, params.id, user, token]);

  async function handleApply(e: FormEvent) {
    e.preventDefault();
    if (!token || !job) return;
    setApplying(true);
    setApplyError(null);
    setApplySuccess(null);

    try {
      await apiFetch('/applications', {
        method: 'POST',
        token,
        body: JSON.stringify({
          jobId: job.id,
          coverNote: coverNote.trim() || undefined,
        }),
      });
      setApplySuccess('Đã nộp hồ sơ ứng tuyển thành công.');
      setCoverNote('');
    } catch (err) {
      setApplyError(err instanceof ApiError ? err.message : 'Không thể nộp hồ sơ');
    } finally {
      setApplying(false);
    }
  }

  if (loading) {
    return (
      <div className="h-64 animate-pulse rounded-lg border border-slate-200 bg-white" />
    );
  }

  if (error || !job) {
    return (
      <div className="space-y-3">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách
        </Link>
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error ?? 'Không tìm thấy tin tuyển dụng'}
        </div>
      </div>
    );
  }

  const mustHaveList = job.skills.filter(
    (s) => s.requirementType === SkillRequirementType.MUST_HAVE,
  );
  const niceToHaveList = job.skills.filter(
    (s) => s.requirementType === SkillRequirementType.NICE_TO_HAVE,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-5">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" />
        Quay lại danh sách việc làm
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Cột trái: Mô tả & Yêu cầu kỹ năng */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {job.roleCategory}
              </span>
              <span className="rounded bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {job.jobType}
              </span>
              <span className="rounded bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {job.workMode}
              </span>
            </div>
            <h1 className="mt-3 text-xl font-semibold text-slate-900">{job.title}</h1>
            <Link
              href={`/companies/${job.companyProfile.id}`}
              className="mt-1 inline-block text-sm font-medium text-slate-700 hover:text-[#ED1B2F] hover:underline"
            >
              {job.companyProfile.companyName}
            </Link>
            <p className="mt-1 text-xs text-slate-500">
              {job.location}
              {job.allowanceText ? ` · ${job.allowanceText}` : ''}
            </p>

            <div className="mt-5 border-t border-slate-200 pt-5">
              <h2 className="text-sm font-semibold text-slate-900">Mô tả công việc</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {job.description}
              </p>
            </div>

            <div className="mt-5 border-t border-slate-200 pt-5 space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Kỹ năng bắt buộc ({mustHaveList.length})
                </h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {mustHaveList.map((s) => (
                    <span
                      key={s.skillId}
                      className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                    >
                      {s.skill.name} · {LEVEL_LABELS[s.minLevel] ?? `Mức ${s.minLevel}`}
                    </span>
                  ))}
                </div>
              </div>

              {niceToHaveList.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Kỹ năng ưu tiên ({niceToHaveList.length})
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {niceToHaveList.map((s) => (
                      <span
                        key={s.skillId}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600"
                      >
                        {s.skill.name} · {LEVEL_LABELS[s.minLevel] ?? `Mức ${s.minLevel}`}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Cột phải: Phân tích khớp kỹ năng & Ứng tuyển */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Phân tích mức độ phù hợp
            </h2>

            {match ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-baseline justify-between rounded-md border border-slate-200 bg-slate-50 p-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Điểm tương thích
                    </p>
                    <p className="mt-1 font-mono text-3xl font-semibold text-slate-900">
                      {match.totalScore}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Đáp ứng bắt buộc</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-800">
                      {match.mustHaveCoverage}%
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Chi tiết từng kỹ năng
                  </p>
                  {match.details.map((item) => (
                    <div
                      key={item.skillId}
                      className="flex items-start justify-between gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm"
                    >
                      <div className="flex items-start gap-2">
                        {item.category === 'EXACT' && (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                        {(item.category === 'LEVEL_PARTIAL' ||
                          item.category === 'TAXONOMY_PARTIAL') && (
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        )}
                        {item.category === 'MISSING' && (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                        )}
                        <div>
                          <p className="font-medium text-slate-900">
                            {item.skillName}
                            <span className="ml-1.5 text-xs font-normal text-slate-500">
                              ({item.requirementType === SkillRequirementType.MUST_HAVE ? 'Bắt buộc' : 'Ưu tiên'})
                            </span>
                          </p>
                          <p className="text-xs text-slate-600">
                            {item.category === 'EXACT' && 'Đạt yêu cầu'}
                            {item.category === 'LEVEL_PARTIAL' &&
                              `Bạn ở mức ${LEVEL_LABELS[item.studentLevel ?? 1]}, yêu cầu ${LEVEL_LABELS[item.requiredLevel]}`}
                            {item.category === 'TAXONOMY_PARTIAL' &&
                              `Khớp gián tiếp qua ${item.matchedViaSkillName}`}
                            {item.category === 'MISSING' &&
                              `Cần bổ sung (${LEVEL_LABELS[item.requiredLevel]})`}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-slate-500">
                        {item.earnedWeight}/{item.maxWeight}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                {user?.role === UserRole.STUDENT ? (
                  <>
                    Hãy{' '}
                    <Link href="/student/profile" className="font-medium text-blue-600 hover:underline">
                      cập nhật hồ sơ kỹ năng
                    </Link>{' '}
                    để xem điểm tương thích và kỹ năng còn thiếu cho vị trí này.
                  </>
                ) : (
                  <>
                    <Link href="/login" className="font-medium text-blue-600 hover:underline">
                      Đăng nhập tài khoản sinh viên
                    </Link>{' '}
                    để hệ thống phân tích độ phù hợp kỹ năng của bạn.
                  </>
                )}
              </div>
            )}
          </div>

          {user?.role === UserRole.STUDENT && (
            <div className="rounded-lg border border-slate-200 bg-white p-6">
              <h2 className="text-base font-semibold text-slate-900">Ứng tuyển vị trí này</h2>
              {applySuccess && (
                <div className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                  {applySuccess}
                </div>
              )}
              {applyError && (
                <div className="mt-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {applyError}
                </div>
              )}
              <form onSubmit={handleApply} className="mt-3 space-y-3">
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Lời nhắn ngắn gửi nhà tuyển dụng (tùy chọn)..."
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={applying}
                  className="w-full rounded-md bg-[#ED1B2F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#C81627] disabled:opacity-60"
                >
                  {applying ? 'Đang gửi hồ sơ...' : 'Nộp đơn ứng tuyển'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
