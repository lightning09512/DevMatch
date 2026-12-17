'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { FileText, Printer, Search, Sparkles, Trash2, X } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { ApiError, apiFetch } from '@/lib/api';
import {
  LEVEL_LABELS,
  type SkillGroupDto,
  type StudentProfileDto,
} from '@/lib/types';

export default function StudentProfilePage() {
  const { user, token, isLoading: authLoading } = useAuth();
  const [groups, setGroups] = useState<SkillGroupDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [studentCode, setStudentCode] = useState('');
  const [major, setMajor] = useState('Công nghệ thông tin');
  const [academicYear, setAcademicYear] = useState(4);
  const [gpa, setGpa] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [bio, setBio] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<Map<string, number>>(
    new Map(),
  );
  const [skillQuery, setSkillQuery] = useState('');

  // Extract from CV text modal
  const [showExtractModal, setShowExtractModal] = useState(false);
  const [cvText, setCvText] = useState('');
  const [extracting, setExtracting] = useState(false);

  // CV Print Preview modal
  const [showCvPreview, setShowCvPreview] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      try {
        const taxonomy = await apiFetch<SkillGroupDto[]>('/skills/taxonomy');
        if (!cancelled) setGroups(taxonomy);

        if (token) {
          try {
            const profile = await apiFetch<StudentProfileDto>(
              '/students/me/profile',
              { token },
            );
            if (!cancelled) {
              setStudentCode(profile.studentCode ?? '');
              setMajor(profile.major);
              setAcademicYear(profile.academicYear);
              setGpa(profile.gpa !== null ? String(profile.gpa) : '');
              setGithubUrl(profile.githubUrl ?? '');
              setBio(profile.bio ?? '');
              setSelectedSkills(
                new Map(profile.skills.map((s) => [s.skillId, s.level])),
              );
            }
          } catch (err) {
            if (!(err instanceof ApiError && err.status === 404)) {
              throw err;
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Không tải được dữ liệu');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadData();
    return () => {
      cancelled = true;
    };
  }, [authLoading, token]);

  const allSkillsMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const g of groups) {
      for (const s of g.skills) {
        map.set(s.id, s.name);
      }
    }
    return map;
  }, [groups]);

  function toggleSkill(skillId: string) {
    setSelectedSkills((prev) => {
      const next = new Map(prev);
      if (next.has(skillId)) {
        next.delete(skillId);
      } else {
        next.set(skillId, 2);
      }
      return next;
    });
  }

  function updateLevel(skillId: string, level: number) {
    setSelectedSkills((prev) => {
      const next = new Map(prev);
      next.set(skillId, level);
      return next;
    });
  }

  async function handleExtractCv() {
    if (!cvText.trim()) return;
    setExtracting(true);
    setError(null);
    try {
      const matched = await apiFetch<
        Array<{ skillId: string; name: string; matchedToken: string }>
      >('/skills/extract', {
        method: 'POST',
        body: JSON.stringify({ text: cvText }),
      });

      setSelectedSkills((prev) => {
        const next = new Map(prev);
        for (const item of matched) {
          if (!next.has(item.skillId)) {
            next.set(item.skillId, 2);
          }
        }
        return next;
      });
      setMessage(
        `Đã tự động nhận diện ${matched.length} kỹ năng chuẩn từ nội dung CV.`,
      );
      setShowExtractModal(false);
      setCvText('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Trích xuất kỹ năng thất bại');
    } finally {
      setExtracting(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      await apiFetch('/students/me/profile', {
        method: 'PUT',
        token,
        body: JSON.stringify({
          studentCode: studentCode.trim() || undefined,
          major: major.trim(),
          academicYear: Number(academicYear),
          gpa: gpa.trim() ? Number(gpa) : undefined,
          githubUrl: githubUrl.trim() || '',
          bio: bio.trim() || undefined,
          skills: Array.from(selectedSkills.entries()).map(([skillId, level]) => ({
            skillId,
            level,
          })),
        }),
      });
      setMessage('Đã lưu hồ sơ kỹ năng. Hệ thống đã cập nhật gợi ý việc làm cho bạn.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Lưu hồ sơ thất bại');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="h-64 animate-pulse rounded-lg border border-slate-200 bg-white" />
      </div>
    );
  }

  const query = skillQuery.trim().toLowerCase();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <form onSubmit={handleSubmit} className="no-print space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#121212]">Hồ sơ kỹ năng & CV sinh viên</h1>
            <p className="mt-1 text-sm text-neutral-600">
              Chọn kỹ năng từ bộ chuẩn hóa CNTT hoặc dán nội dung CV để hệ thống tự động nhận diện.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowExtractModal(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
            >
              <Sparkles className="h-4 w-4 text-[#ED1B2F]" />
              <span>Nhập nhanh từ CV</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCvPreview(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
            >
              <FileText className="h-4 w-4" />
              <span>Xem & In CV</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-[#ED1B2F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#C81627] disabled:opacity-60"
            >
              {saving ? 'Đang lưu...' : 'Lưu hồ sơ kỹ năng'}
            </button>
          </div>
        </div>

        {message && (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
              <h2 className="text-base font-semibold text-slate-900">Thông tin học tập</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">MSSV</label>
                  <input
                    type="text"
                    value={studentCode}
                    onChange={(e) => setStudentCode(e.target.value)}
                    placeholder="23110113"
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-[#ED1B2F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Sinh viên năm</label>
                  <select
                    value={academicYear}
                    onChange={(e) => setAcademicYear(Number(e.target.value))}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-[#ED1B2F] focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5].map((y) => (
                      <option key={y} value={y}>
                        Năm {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Chuyên ngành</label>
                <input
                  type="text"
                  required
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-[#ED1B2F] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">GPA (thang 4)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    value={gpa}
                    onChange={(e) => setGpa(e.target.value)}
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-[#ED1B2F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">GitHub URL</label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-[#ED1B2F] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Giới thiệu & Đồ án tiêu biểu</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-[#ED1B2F] focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <h2 className="text-base font-semibold text-slate-900">
                Kỹ năng đã chọn ({selectedSkills.size})
              </h2>
              {selectedSkills.size === 0 ? (
                <p className="mt-2 text-sm text-slate-500">
                  Chọn kỹ năng từ danh mục bên phải để thêm vào hồ sơ.
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {Array.from(selectedSkills.entries()).map(([skillId, level]) => (
                    <div
                      key={skillId}
                      className="flex items-center justify-between gap-2 rounded-md border border-slate-200 px-3 py-2"
                    >
                      <span className="text-sm font-medium text-slate-800">
                        {allSkillsMap.get(skillId) ?? skillId}
                      </span>
                      <div className="flex items-center gap-2">
                        <select
                          value={level}
                          onChange={(e) => updateLevel(skillId, Number(e.target.value))}
                          className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          {[1, 2, 3].map((lv) => (
                            <option key={lv} value={lv}>
                              {LEVEL_LABELS[lv]}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => toggleSkill(skillId)}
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
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-7">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="text-base font-semibold text-slate-900">
                Danh mục kỹ năng chuẩn hóa
              </h2>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={skillQuery}
                  onChange={(e) => setSkillQuery(e.target.value)}
                  placeholder="Tìm kỹ năng hoặc alias..."
                  className="w-full rounded-md border border-slate-300 py-1.5 pl-8 pr-3 text-sm focus:border-[#ED1B2F] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 space-y-5">
              {groups.map((group) => {
                const filtered = group.skills.filter(
                  (s) =>
                    !query ||
                    s.name.toLowerCase().includes(query) ||
                    s.aliases.some((a) => a.toLowerCase().includes(query)),
                );
                if (filtered.length === 0) return null;

                return (
                  <div key={group.id}>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {group.name}
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {filtered.map((skill) => {
                        const active = selectedSkills.has(skill.id);
                        return (
                          <label
                            key={skill.id}
                            className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                              active
                                ? 'border-[#ED1B2F] bg-rose-50 text-[#ED1B2F]'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={active}
                              onChange={() => toggleSkill(skill.id)}
                              className="h-3.5 w-3.5 accent-[#ED1B2F]"
                            />
                            <span>{skill.name}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </form>

      {/* Modal Trích xuất kỹ năng từ CV */}
      {showExtractModal && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowExtractModal(false)}
        >
          <div
            className="w-full max-w-xl rounded-xl border border-neutral-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#121212]">
                Nhận diện kỹ năng tự động từ nội dung CV
              </h3>
              <button
                type="button"
                onClick={() => setShowExtractModal(false)}
                className="text-neutral-400 hover:text-neutral-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-neutral-500">
              Dán đoạn văn bản CV hoặc mô tả dự án của bạn (hỗ trợ các tên viết tắt như ReactJS, TS, Postgres, K8s...).
            </p>
            <textarea
              rows={7}
              value={cvText}
              onChange={(e) => setCvText(e.target.value)}
              placeholder="Ví dụ: Kinh nghiệm làm đồ án web bằng ReactJS, NextJS, TS, NodeJS, Postgres, Docker và Git..."
              className="mt-3 w-full rounded-lg border border-neutral-300 p-3 text-sm focus:border-[#ED1B2F] focus:outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowExtractModal(false)}
                className="rounded-md border border-neutral-300 px-3.5 py-2 text-xs font-medium text-neutral-700"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={extracting || !cvText.trim()}
                onClick={() => void handleExtractCv()}
                className="rounded-md bg-[#ED1B2F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C81627] disabled:opacity-60"
              >
                {extracting ? 'Đang nhận diện...' : 'Trích xuất & Tick chọn'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Xem & In CV chuẩn ATS */}
      {showCvPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onClick={() => setShowCvPreview(false)}
        >
          <div
            className="w-full max-w-3xl rounded-xl bg-white p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="no-print mb-6 flex items-center justify-between border-b border-neutral-200 pb-3">
              <span className="text-sm font-semibold text-neutral-600">
                Bản xem trước CV kỹ thuật (chuẩn ATS)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded bg-[#ED1B2F] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#C81627]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>In / Lưu PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowCvPreview(false)}
                  className="rounded border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700"
                >
                  Đóng
                </button>
              </div>
            </div>

            <div className="space-y-5 text-[#121212]">
              <div className="border-b-2 border-[#121212] pb-3">
                <h2 className="text-2xl font-bold uppercase">
                  {user?.fullName ?? 'Sinh viên CNTT'}
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Email: {user?.email} · MSSV: {studentCode || 'Chưa cập nhật'} · Ngành: {major} (Năm {academicYear})
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">
                  {gpa ? `GPA: ${gpa}/4.0` : ''}
                  {githubUrl ? ` · GitHub: ${githubUrl}` : ''}
                </p>
              </div>

              {bio && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#ED1B2F]">
                    Giới thiệu & Định hướng thực tập
                  </h3>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-neutral-800">
                    {bio}
                  </p>
                </div>
              )}

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#ED1B2F]">
                  Kỹ năng chuyên môn (Chuẩn hóa CNTT)
                </h3>
                <div className="mt-2 space-y-2">
                  {groups.map((group) => {
                    const matchedInGroup = group.skills.filter((s) =>
                      selectedSkills.has(s.id),
                    );
                    if (matchedInGroup.length === 0) return null;
                    return (
                      <div key={group.id} className="text-sm">
                        <span className="font-semibold">{group.name}: </span>
                        <span className="text-neutral-700">
                          {matchedInGroup
                            .map(
                              (s) =>
                                `${s.name} (${LEVEL_LABELS[selectedSkills.get(s.id) ?? 2]})`,
                            )
                            .join(', ')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
