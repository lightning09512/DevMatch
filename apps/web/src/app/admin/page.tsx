'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Download, Play } from 'lucide-react';
import { JobStatus } from '@repo/shared';
import { useAuth } from '@/components/auth-provider';
import { ApiError, apiFetch } from '@/lib/api';
import type { AdminStatsDto, JobDto, SkillGroupDto } from '@/lib/types';

interface AdminCompanyDto {
  id: string;
  companyName: string;
  address: string;
  isVerified: boolean;
  user: { email: string; fullName: string };
  _count: { jobs: number };
}

interface EvaluationRow {
  label: string;
  precisionAt3: number;
  ndcgAt3: number;
  avgLatencyMs: number;
}

export default function AdminDashboardPage() {
  const { token, isLoading: authLoading } = useAuth();
  const [stats, setStats] = useState<AdminStatsDto | null>(null);
  const [groups, setGroups] = useState<SkillGroupDto[]>([]);
  const [companies, setCompanies] = useState<AdminCompanyDto[]>([]);
  const [pendingJobs, setPendingJobs] = useState<JobDto[]>([]);
  const [evalRows, setEvalRows] = useState<EvaluationRow[]>([]);
  const [runningEval, setRunningEval] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add skill form
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [groupId, setGroupId] = useState('');
  const [parentId, setParentId] = useState('');
  const [aliasesText, setAliasesText] = useState('');
  const [saving, setSaving] = useState(false);
  const [companySearch, setCompanySearch] = useState('');
  const [companyVerifyFilter, setCompanyVerifyFilter] = useState<'ALL' | 'VERIFIED' | 'UNVERIFIED'>('ALL');

  async function loadAll(authToken: string) {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, taxonomyRes, companiesRes, pendingRes] = await Promise.all([
        apiFetch<AdminStatsDto>('/admin/stats', { token: authToken }),
        apiFetch<SkillGroupDto[]>('/skills/taxonomy?includeInactive=true'),
        apiFetch<AdminCompanyDto[]>('/admin/companies', { token: authToken }),
        apiFetch<JobDto[]>('/admin/jobs/pending', { token: authToken }),
      ]);
      setStats(statsRes);
      setGroups(taxonomyRes);
      setCompanies(companiesRes);
      setPendingJobs(pendingRes);
      if (taxonomyRes[0] && !groupId) {
        setGroupId(taxonomyRes[0].id);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không tải được dữ liệu quản trị');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authLoading || !token) return;
    void loadAll(token);
  }, [authLoading, token]);

  const allSkills = useMemo(
    () => groups.flatMap((g) => g.skills),
    [groups],
  );

  async function handleAddSkill(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setError(null);
    try {
      await apiFetch('/skills', {
        method: 'POST',
        token,
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim(),
          groupId,
          parentId: parentId || null,
          aliases: aliasesText
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean),
        }),
      });
      setName('');
      setSlug('');
      setParentId('');
      setAliasesText('');
      await loadAll(token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Thêm kỹ năng thất bại');
    } finally {
      setSaving(false);
    }
  }

  async function handleVerifyCompany(companyId: string, isVerified: boolean) {
    if (!token) return;
    try {
      await apiFetch(`/admin/companies/${companyId}/verify`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ isVerified }),
      });
      await loadAll(token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Cập nhật trạng thái doanh nghiệp thất bại');
    }
  }

  async function handleReviewJob(jobId: string, status: JobStatus) {
    if (!token) return;
    try {
      await apiFetch(`/admin/jobs/${jobId}/review`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      });
      await loadAll(token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Duyệt tin tuyển dụng thất bại');
    }
  }

  async function handleRunEvaluation() {
    if (!token) return;
    setRunningEval(true);
    try {
      const rows = await apiFetch<EvaluationRow[]>('/admin/evaluation', { token });
      setEvalRows(rows);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không chạy được thực nghiệm');
    } finally {
      setRunningEval(false);
    }
  }

  function handleExportCsv() {
    if (!stats) return;
    const header = 'Ky nang,So tin yeu cau,So sinh vien co,Chenh lech (Skill Gap)\n';
    const body = stats.topDemandedSkills
      .map(
        (r) =>
          `"${r.skillName.replace(/"/g, '""')}",${r.demandCount},${r.supplyCount},${r.gapCount}`,
      )
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + body], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'devmatch-skill-gap-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="h-64 animate-pulse rounded-lg border border-neutral-200 bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#121212]">
            Quản trị hệ thống & Thống kê kỹ năng
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Theo dõi nhu cầu thực tập, khoảng trống kỹ năng (Skill Gap), chạy thực nghiệm thuật toán và xuất báo cáo.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={runningEval}
            onClick={() => void handleRunEvaluation()}
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
          >
            <Play className="h-3.5 w-3.5 text-[#ED1B2F]" />
            <span>{runningEval ? 'Đang chạy...' : 'Chạy đối chứng thuật toán'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!stats}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#121212] px-3.5 py-2 text-xs font-semibold text-white hover:bg-neutral-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Xuất CSV Skill Gap</span>
          </button>
        </div>
      </div>

      {evalRows.length > 0 && (
        <div className="rounded-lg border border-neutral-200 bg-white p-5">
          <h2 className="text-base font-bold text-[#121212]">
            Kết quả thực nghiệm đối chứng thuật toán (NCKH)
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold uppercase text-neutral-500">
                <tr>
                  <th className="px-3 py-2">Cấu hình thuật toán</th>
                  <th className="px-3 py-2">Precision@3</th>
                  <th className="px-3 py-2">NDCG@3</th>
                  <th className="px-3 py-2">Thời gian phản hồi TB</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {evalRows.map((row) => (
                  <tr key={row.label}>
                    <td className="px-3 py-2 font-medium text-[#121212]">{row.label}</td>
                    <td className="px-3 py-2 font-mono">{row.precisionAt3}%</td>
                    <td className="px-3 py-2 font-mono">{row.ndcgAt3}</td>
                    <td className="px-3 py-2 font-mono text-neutral-600">{row.avgLatencyMs} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      {stats && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {[
              { label: 'Sinh viên', value: stats.overview.studentCount },
              { label: 'Doanh nghiệp', value: stats.overview.companyCount },
              { label: 'Tin đang mở', value: stats.overview.openJobCount },
              { label: 'Tin chờ duyệt', value: stats.overview.pendingJobCount },
              { label: 'Lượt ứng tuyển', value: stats.overview.applicationCount },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-lg border border-neutral-200 bg-white p-4"
              >
                <p className="text-xs font-medium text-neutral-500">{card.label}</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#121212]">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-neutral-200 bg-white p-5">
              <h2 className="text-base font-bold text-[#121212]">
                Top kỹ năng doanh nghiệp yêu cầu
              </h2>
              <div className="mt-4 space-y-3">
                {(() => {
                  const maxDemand = Math.max(
                    1,
                    ...stats.topDemandedSkills.map((s) => s.demandCount),
                  );
                  return stats.topDemandedSkills.map((item) => (
                    <div key={item.skillId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-neutral-800">
                          {item.skillName}
                        </span>
                        <span className="font-mono text-neutral-600">
                          {item.demandCount} tin · {item.supplyCount} SV
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                        <div
                          className="h-full rounded-full bg-[#121212]"
                          style={{
                            width: `${Math.round((item.demandCount / maxDemand) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>

            <div className="rounded-lg border border-neutral-200 bg-white p-5">
              <h2 className="text-base font-bold text-[#121212]">
                Top kỹ năng sinh viên còn thiếu (Skill Gap)
              </h2>
              <div className="mt-4 space-y-3">
                {(() => {
                  const maxGap = Math.max(
                    1,
                    ...stats.topGapSkills.map((s) => s.gapCount),
                  );
                  return stats.topGapSkills.map((item) => (
                    <div key={item.skillId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-neutral-800">
                          {item.skillName}
                        </span>
                        <span className="font-mono font-semibold text-[#ED1B2F]">
                          Thiếu {item.gapCount}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
                        <div
                          className="h-full rounded-full bg-[#ED1B2F]"
                          style={{
                            width: `${Math.round((item.gapCount / maxGap) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Duyệt doanh nghiệp & Tin chờ duyệt */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-neutral-200 bg-white p-5">
          <h2 className="text-base font-bold text-[#121212]">
            Quản lý xác thực doanh nghiệp ({companies.length})
          </h2>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <input
              type="text"
              value={companySearch}
              onChange={(e) => setCompanySearch(e.target.value)}
              placeholder="Tìm tên doanh nghiệp..."
              className="w-full rounded-md border border-neutral-200 px-3 py-1.5 text-xs outline-none focus:border-[#ED1B2F] sm:max-w-[200px]"
            />
            <div className="flex gap-1">
              {(
                [
                  { id: 'ALL', label: 'Tất cả' },
                  { id: 'VERIFIED', label: 'Đã xác minh' },
                  { id: 'UNVERIFIED', label: 'Chờ duyệt' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCompanyVerifyFilter(tab.id)}
                  className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                    companyVerifyFilter === tab.id
                      ? 'bg-[#ED1B2F] text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 space-y-2.5">
            {companies
              .filter((c) => {
                const matchesVerify =
                  companyVerifyFilter === 'ALL' ||
                  (companyVerifyFilter === 'VERIFIED' ? c.isVerified : !c.isVerified);
                const q = companySearch.trim().toLowerCase();
                const matchesSearch = !q || c.companyName.toLowerCase().includes(q);
                return matchesVerify && matchesSearch;
              })
              .map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 rounded border border-neutral-200 px-3 py-2.5 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#121212]">{c.companyName}</p>
                  <p className="text-xs text-neutral-500">
                    {c.user.email} · {c._count.jobs} tin đã đăng
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleVerifyCompany(c.id, !c.isVerified)}
                  className={`shrink-0 rounded px-3 py-1 text-xs font-semibold ${
                    c.isVerified
                      ? 'border border-emerald-200 bg-emerald-50 text-[#00B14F]'
                      : 'bg-[#ED1B2F] text-white hover:bg-[#C81627]'
                  }`}
                >
                  {c.isVerified ? 'Đã xác thực' : 'Xác thực ngay'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-neutral-200 bg-white p-5">
          <h2 className="text-base font-bold text-[#121212]">
            Tin tuyển dụng chờ duyệt ({pendingJobs.length})
          </h2>
          {pendingJobs.length === 0 ? (
            <p className="mt-3 text-sm text-neutral-500">
              Không có tin nào đang chờ kiểm duyệt.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {pendingJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between gap-3 rounded border border-neutral-200 px-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#121212]">{job.title}</p>
                    <p className="text-xs text-neutral-500">
                      {job.companyProfile.companyName}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleReviewJob(job.id, JobStatus.OPEN)}
                      className="rounded bg-[#00B14F] px-2.5 py-1 text-xs font-semibold text-white"
                    >
                      Duyệt
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleReviewJob(job.id, JobStatus.REJECTED)}
                      className="rounded border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-[#ED1B2F]"
                    >
                      Từ chối
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bộ chuẩn hóa kỹ năng */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAddSkill}
          className="space-y-4 rounded-lg border border-neutral-200 bg-white p-5 lg:col-span-4"
        >
          <h2 className="text-base font-bold text-[#121212]">Thêm kỹ năng chuẩn</h2>
          <div>
            <label className="block text-xs font-medium text-neutral-700">Tên kỹ năng</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="GraphQL"
              className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700">Slug</label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="graphql"
              className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700">Nhóm kỹ năng</label>
            <select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-1.5 text-sm"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700">
              Kỹ năng cha (tùy chọn)
            </label>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-1.5 text-sm"
            >
              <option value="">-- Không có --</option>
              {allSkills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-700">
              Từ đồng nghĩa (phân cách dấu phẩy)
            </label>
            <input
              type="text"
              value={aliasesText}
              onChange={(e) => setAliasesText(e.target.value)}
              placeholder="GQL, Apollo"
              className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-1.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-md bg-[#ED1B2F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#C81627]"
          >
            {saving ? 'Đang thêm...' : 'Thêm vào bộ chuẩn'}
          </button>
        </form>

        <div className="rounded-lg border border-neutral-200 bg-white p-5 lg:col-span-8">
          <h2 className="text-base font-bold text-[#121212]">
            Bộ chuẩn hóa kỹ năng CNTT ({allSkills.length})
          </h2>
          <div className="mt-4 space-y-4">
            {groups.map((g) => (
              <div key={g.id}>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                  {g.name}
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {g.skills.map((s) => (
                    <span
                      key={s.id}
                      className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-xs text-neutral-700"
                    >
                      {s.name}
                      {s.parent ? ` ← ${s.parent.name}` : ''}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
