'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Sparkles, Trash2 } from 'lucide-react';
import { JobStatus, JobType, SkillRequirementType, WorkMode } from '@repo/shared';
import { useAuth } from '@/components/auth-provider';
import { ApiError, apiFetch } from '@/lib/api';
import { LEVEL_LABELS, type JobDto, type SkillGroupDto } from '@/lib/types';

interface SelectedJobSkill {
  skillId: string;
  skillName: string;
  requirementType: SkillRequirementType;
  minLevel: number;
}

export default function CompanyJobsPage() {
  const { token, isLoading: authLoading } = useAuth();
  const [jobs, setJobs] = useState<JobDto[]>([]);
  const [groups, setGroups] = useState<SkillGroupDto[]>([]);
  const [needsCompanyProfile, setNeedsCompanyProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Company profile form (khi chưa có)
  const [companyName, setCompanyName] = useState('');
  const [address, setAddress] = useState('');
  const [website, setWebsite] = useState('');

  // Create job form
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [roleCategory, setRoleCategory] = useState('Full-stack');
  const [jobType, setJobType] = useState<JobType>(JobType.INTERNSHIP);
  const [workMode, setWorkMode] = useState<WorkMode>(WorkMode.HYBRID);
  const [location, setLocation] = useState('TP. Hồ Chí Minh');
  const [allowanceText, setAllowanceText] = useState('');
  const [description, setDescription] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<SelectedJobSkill[]>([]);
  const [pickSkillId, setPickSkillId] = useState('');
  const [extractingSkills, setExtractingSkills] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [jobSearch, setJobSearch] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState<string>('ALL');

  async function loadAll(authToken: string) {
    setLoading(true);
    setError(null);
    try {
      const taxonomy = await apiFetch<SkillGroupDto[]>('/skills/taxonomy');
      setGroups(taxonomy);

      try {
        const myJobs = await apiFetch<JobDto[]>('/jobs/company/mine', {
          token: authToken,
        });
        setJobs(myJobs);
        setNeedsCompanyProfile(false);
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          setNeedsCompanyProfile(true);
        } else {
          throw err;
        }
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không tải được dữ liệu');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authLoading || !token) return;
    void loadAll(token);
  }, [authLoading, token]);

  async function handleSaveCompanyProfile(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch('/companies/me/profile', {
        method: 'PUT',
        token,
        body: JSON.stringify({ companyName, address, website: website || '' }),
      });
      await loadAll(token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Lưu hồ sơ công ty thất bại');
    } finally {
      setSubmitting(false);
    }
  }

  async function extractSkillsFromDescription() {
    if (!description.trim()) return;
    setExtractingSkills(true);
    setError(null);
    try {
      const matched = await apiFetch<Array<{ skillId: string; name: string }>>(
        '/skills/extract',
        {
          method: 'POST',
          body: JSON.stringify({ text: description }),
        },
      );
      setSelectedSkills((prev) => {
        const next = [...prev];
        for (const item of matched) {
          if (!next.some((s) => s.skillId === item.skillId)) {
            next.push({
              skillId: item.skillId,
              skillName: item.name,
              requirementType: SkillRequirementType.MUST_HAVE,
              minLevel: 2,
            });
          }
        }
        return next;
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không thể trích xuất kỹ năng');
    } finally {
      setExtractingSkills(false);
    }
  }

  function addSkillToJob() {
    if (!pickSkillId || selectedSkills.some((s) => s.skillId === pickSkillId)) return;
    for (const g of groups) {
      const found = g.skills.find((s) => s.id === pickSkillId);
      if (found) {
        setSelectedSkills((prev) => [
          ...prev,
          {
            skillId: found.id,
            skillName: found.name,
            requirementType: SkillRequirementType.MUST_HAVE,
            minLevel: 2,
          },
        ]);
        setPickSkillId('');
        return;
      }
    }
  }

  async function toggleJobStatus(job: JobDto) {
    if (!token) return;
    const nextStatus = job.status === JobStatus.OPEN ? JobStatus.CLOSED : JobStatus.OPEN;
    try {
      await apiFetch(`/jobs/${job.id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadAll(token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Cập nhật trạng thái tin thất bại');
    }
  }

  async function handleCreateJob(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch('/jobs', {
        method: 'POST',
        token,
        body: JSON.stringify({
          title,
          roleCategory,
          jobType,
          workMode,
          location,
          allowanceText: allowanceText || undefined,
          description,
          skills: selectedSkills.map((s) => ({
            skillId: s.skillId,
            requirementType: s.requirementType,
            minLevel: s.minLevel,
          })),
        }),
      });
      setShowForm(false);
      setTitle('');
      setDescription('');
      setSelectedSkills([]);
      await loadAll(token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Đăng tin thất bại');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="h-48 animate-pulse rounded-lg border border-slate-200 bg-white" />;
  }

  if (needsCompanyProfile) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-semibold text-slate-900">Thiết lập hồ sơ doanh nghiệp</h1>
        <p className="mt-1 text-sm text-slate-600">
          Hoàn thiện thông tin công ty trước khi đăng tin tuyển dụng thực tập.
        </p>
        {error && (
          <div className="mt-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </div>
        )}
        <form onSubmit={handleSaveCompanyProfile} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Tên công ty</label>
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Địa chỉ</label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Website (tùy chọn)</label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            {submitting ? 'Đang lưu...' : 'Lưu hồ sơ doanh nghiệp'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Quản lý tin tuyển dụng</h1>
          <p className="mt-1 text-sm text-slate-600">
            Đăng tin theo bộ kỹ năng chuẩn để hệ thống gợi ý ứng viên phù hợp nhất.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#ED1B2F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#C81627]"
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? 'Đóng form' : 'Đăng tin mới'}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Thống kê nhanh */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Tổng tin tuyển dụng</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{jobs.length}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Đang mở (OPEN)</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {jobs.filter((j) => j.status === JobStatus.OPEN).length}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Chờ duyệt / Đóng</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">
            {jobs.filter((j) => j.status !== JobStatus.OPEN).length}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Tổng đơn ứng tuyển</p>
          <p className="mt-1 text-2xl font-bold text-blue-600">
            {jobs.reduce((sum, j) => sum + (j._count?.applications ?? 0), 0)}
          </p>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreateJob}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-6"
        >
          <h2 className="text-base font-semibold text-slate-900">Tạo tin tuyển dụng mới</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">Tiêu đề vị trí</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Thực tập sinh Backend Node.js"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Nhóm vị trí</label>
              <select
                value={roleCategory}
                onChange={(e) => setRoleCategory(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                {['Full-stack', 'Frontend', 'Backend', 'Mobile', 'Data / AI', 'QA / Tester'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Loại hình</label>
              <select
                value={jobType}
                onChange={(e) => setJobType(e.target.value as JobType)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                <option value={JobType.INTERNSHIP}>Thực tập (Internship)</option>
                <option value={JobType.FRESHER}>Fresher</option>
                <option value={JobType.PART_TIME}>Part-time</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Hình thức</label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                <option value={WorkMode.ONSITE}>Onsite</option>
                <option value={WorkMode.HYBRID}>Hybrid</option>
                <option value={WorkMode.REMOTE}>Remote</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Địa điểm</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Trợ cấp (tùy chọn)</label>
              <input
                type="text"
                value={allowanceText}
                onChange={(e) => setAllowanceText(e.target.value)}
                placeholder="4.000.000 - 6.000.000 VNĐ/tháng"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Mô tả công việc</label>
            <textarea
              rows={3}
              required
              minLength={20}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Yêu cầu kỹ năng chuẩn hóa
              </label>
              <button
                type="button"
                disabled={extractingSkills || !description.trim()}
                onClick={() => void extractSkillsFromDescription()}
                className="inline-flex items-center gap-1.5 rounded border border-neutral-300 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-800 hover:bg-neutral-100 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#ED1B2F]" />
                <span>
                  {extractingSkills ? 'Đang trích xuất...' : 'Tự động trích xuất từ mô tả'}
                </span>
              </button>
            </div>
            <div className="flex gap-2">
              <select
                value={pickSkillId}
                onChange={(e) => setPickSkillId(e.target.value)}
                className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">-- Chọn kỹ năng --</option>
                {groups.map((g) => (
                  <optgroup key={g.id} label={g.name}>
                    {g.skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <button
                type="button"
                onClick={addSkillToJob}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50"
              >
                Thêm kỹ năng
              </button>
            </div>

            {selectedSkills.length > 0 && (
              <div className="space-y-2">
                {selectedSkills.map((item, idx) => (
                  <div
                    key={item.skillId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 px-3 py-2"
                  >
                    <span className="text-sm font-medium text-slate-800">{item.skillName}</span>
                    <div className="flex items-center gap-2">
                      <select
                        value={item.requirementType}
                        onChange={(e) => {
                          const val = e.target.value as SkillRequirementType;
                          setSelectedSkills((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, requirementType: val } : s)),
                          );
                        }}
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      >
                        <option value={SkillRequirementType.MUST_HAVE}>Bắt buộc</option>
                        <option value={SkillRequirementType.NICE_TO_HAVE}>Ưu tiên</option>
                      </select>
                      <select
                        value={item.minLevel}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setSelectedSkills((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, minLevel: val } : s)),
                          );
                        }}
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      >
                        {[1, 2, 3].map((lv) => (
                          <option key={lv} value={lv}>
                            {LEVEL_LABELS[lv]}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedSkills((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || selectedSkills.length === 0}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? 'Đang đăng...' : 'Đăng tin tuyển dụng'}
          </button>
        </form>
      )}

      {/* Tìm kiếm & lọc trạng thái */}
      {jobs.length > 0 && (
        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="text"
            value={jobSearch}
            onChange={(e) => setJobSearch(e.target.value)}
            placeholder="Tìm theo tiêu đề, vị trí hoặc địa điểm..."
            className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-[#ED1B2F] sm:max-w-xs"
          />
          <div className="flex flex-wrap gap-1.5">
            {['ALL', JobStatus.OPEN, JobStatus.PENDING_REVIEW, JobStatus.CLOSED].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setJobStatusFilter(st)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  jobStatusFilter === st
                    ? 'bg-[#ED1B2F] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st === 'ALL' ? 'Tất cả' : st}
              </button>
            ))}
          </div>
        </div>
      )}

      {jobs.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Chưa có tin tuyển dụng nào. Hãy bấm &ldquo;Đăng tin mới&rdquo; để bắt đầu.
        </div>
      ) : (
        <div className="grid gap-4">
          {jobs
            .filter((job) => {
              const matchesStatus =
                jobStatusFilter === 'ALL' || job.status === jobStatusFilter;
              const q = jobSearch.trim().toLowerCase();
              const matchesSearch =
                !q ||
                job.title.toLowerCase().includes(q) ||
                job.roleCategory.toLowerCase().includes(q) ||
                job.location.toLowerCase().includes(q);
              return matchesStatus && matchesSearch;
            })
            .map((job) => (
            <div
              key={job.id}
              className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-slate-900">{job.title}</h3>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                    {job.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {job.roleCategory} · {job.location} · {job._count?.applications ?? 0} đơn ứng tuyển
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {(job.status === JobStatus.OPEN || job.status === JobStatus.CLOSED) && (
                  <button
                    type="button"
                    onClick={() => void toggleJobStatus(job)}
                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {job.status === JobStatus.OPEN ? 'Đóng tin' : 'Mở lại tin'}
                  </button>
                )}
                <Link
                  href={`/company/jobs/${job.id}`}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Xem ứng viên gợi ý & Hồ sơ
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
