'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Building2,
  CheckCircle2,
  CircleDollarSign,
  ExternalLink,
  Flame,
  Heart,
  MapPin,
  Search,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import {
  SkillRequirementType,
  UserRole,
  type MatchResult,
} from '@repo/shared';
import { useAuth } from '@/components/auth-provider';
import { FilterDropdown, type DropdownOption } from '@/components/filter-dropdown';
import { SkillPickerModal } from '@/components/skill-picker-modal';
import { ApiError, apiFetch } from '@/lib/api';
import {
  LEVEL_LABELS,
  type JobDto,
  type RecommendedJobDto,
  type SkillGroupDto,
  type StudentProfileDto,
} from '@/lib/types';

interface JobCardItem {
  job: JobDto;
  match: MatchResult | null;
}

const ROLE_CATEGORIES = [
  'Tất cả',
  'Full-stack',
  'Frontend',
  'Backend',
  'Mobile',
  'Data / AI',
  'DevOps / Cloud',
  'QA / Tester',
];

const TRENDING_SKILLS = [
  'TypeScript',
  'React',
  'Next.js',
  'NestJS',
  'Spring Boot',
  'Python',
  'PostgreSQL',
  'Docker',
];

const CITIES = ['Tất cả địa điểm', 'TP. Thủ Đức', 'TP.HCM', 'Hà Nội', 'Remote'];

const CITY_OPTIONS: DropdownOption[] = CITIES.map((city) => ({
  value: city,
  label: city,
}));

const JOB_TYPE_OPTIONS: DropdownOption[] = [
  { value: 'ALL', label: 'Mọi loại hình' },
  { value: 'INTERNSHIP', label: 'Thực tập (Internship)', hint: 'Sinh viên năm 3, năm 4' },
  { value: 'FRESHER', label: 'Fresher', hint: 'Mới tốt nghiệp' },
  { value: 'PART_TIME', label: 'Part-time', hint: 'Linh hoạt giờ học' },
];

const WORK_MODE_OPTIONS: DropdownOption[] = [
  { value: 'ALL', label: 'Mọi hình thức' },
  { value: 'ONSITE', label: 'Onsite', hint: 'Làm việc tại văn phòng' },
  { value: 'HYBRID', label: 'Hybrid', hint: 'Kết hợp văn phòng & từ xa' },
  { value: 'REMOTE', label: 'Remote', hint: 'Làm việc từ xa hoàn toàn' },
];

const SORT_OPTIONS: DropdownOption<'MATCH' | 'NEWEST'>[] = [
  { value: 'MATCH', label: 'Sắp xếp: Độ phù hợp', hint: 'Ưu tiên % khớp kỹ năng cao' },
  { value: 'NEWEST', label: 'Sắp xếp: Mới nhất', hint: 'Tin đăng gần đây nhất' },
];

function scoreBadgeStyle(score: number): string {
  if (score >= 75) return 'border-emerald-200 bg-emerald-50 text-[#00B14F]';
  if (score >= 45) return 'border-amber-200 bg-amber-50 text-amber-700';
  return 'border-rose-200 bg-rose-50 text-[#ED1B2F]';
}

function companyInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ''}${words[words.length - 1]?.[0] ?? ''}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export default function HomePage() {
  const { user, token, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<JobCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [needsProfileHint, setNeedsProfileHint] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('Tất cả địa điểm');
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [selectedJobType, setSelectedJobType] = useState('ALL');
  const [selectedWorkMode, setSelectedWorkMode] = useState('ALL');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'MATCH' | 'NEWEST'>('MATCH');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());

  // Skill Picker & Match Preview state
  const [skillGroups, setSkillGroups] = useState<SkillGroupDto[]>([]);
  const [showSkillPicker, setShowSkillPicker] = useState(false);
  const [pickedSkills, setPickedSkills] = useState<Map<string, number>>(new Map());
  const [matchingLoading, setMatchingLoading] = useState(false);

  // Detail & Apply state on right panel
  const [activeMatch, setActiveMatch] = useState<MatchResult | null>(null);
  const [showApplyBox, setShowApplyBox] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyFeedback, setApplyFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;

    apiFetch<SkillGroupDto[]>('/skills/taxonomy')
      .then((groups) => {
        if (!cancelled) setSkillGroups(groups);
      })
      .catch(() => {
        // ignore taxonomy load error on home
      });

    async function loadJobs() {
      setLoading(true);
      setError(null);
      setNeedsProfileHint(false);

      try {
        if (user?.role === UserRole.STUDENT && token) {
          apiFetch<Array<{ jobId: string }>>('/students/me/saved-jobs', { token })
            .then((saved) => {
              if (!cancelled) setSavedJobIds(new Set(saved.map((s) => s.jobId)));
            })
            .catch(() => {
              // ignore saved jobs fetch error
            });

          try {
            const [recs, profile] = await Promise.all([
              apiFetch<RecommendedJobDto[]>('/students/me/recommendations', { token }),
              apiFetch<StudentProfileDto>('/students/me/profile', { token }),
            ]);
            if (!cancelled) {
              setItems(recs.map((r) => ({ job: r.job, match: r.match })));
              setPickedSkills(new Map(profile.skills.map((s) => [s.skillId, s.level])));
            }
            return;
          } catch (err) {
            if (err instanceof ApiError && err.status === 404) {
              if (!cancelled) setNeedsProfileHint(true);
            } else {
              throw err;
            }
          }
        }

        const publicJobs = await apiFetch<JobDto[]>('/jobs');
        if (!cancelled) {
          setItems(publicJobs.map((job) => ({ job, match: null })));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'Không thể tải danh sách tin tuyển dụng',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadJobs();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, token]);

  const cityStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const city of CITIES) {
      if (city === 'Tất cả địa điểm') {
        counts.set(city, items.length);
      } else if (city === 'Remote') {
        counts.set(city, items.filter((i) => i.job.workMode === 'REMOTE').length);
      } else {
        counts.set(
          city,
          items.filter((i) =>
            i.job.location.toLowerCase().includes(city.toLowerCase()),
          ).length,
        );
      }
    }
    return counts;
  }, [items]);

  const topCompanies = useMemo(() => {
    const map = new Map<
      string,
      { id: string; name: string; address: string; jobCount: number }
    >();
    for (const { job } of items) {
      const existing = map.get(job.companyProfile.id);
      if (existing) {
        existing.jobCount += 1;
      } else {
        map.set(job.companyProfile.id, {
          id: job.companyProfile.id,
          name: job.companyProfile.companyName,
          address: job.companyProfile.address,
          jobCount: 1,
        });
      }
    }
    return Array.from(map.values()).slice(0, 5);
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = appliedQuery.trim().toLowerCase();
    const list = items.filter(({ job }) => {
      if (selectedCompanyId && job.companyProfile.id !== selectedCompanyId) {
        return false;
      }
      if (selectedCategory !== 'Tất cả' && job.roleCategory !== selectedCategory) {
        return false;
      }
      if (selectedJobType !== 'ALL' && job.jobType !== selectedJobType) {
        return false;
      }
      if (selectedWorkMode !== 'ALL' && job.workMode !== selectedWorkMode) {
        return false;
      }
      if (selectedCity !== 'Tất cả địa điểm') {
        if (selectedCity === 'Remote') {
          if (job.workMode !== 'REMOTE') return false;
        } else if (!job.location.toLowerCase().includes(selectedCity.toLowerCase())) {
          return false;
        }
      }
      if (!query) return true;
      const inTitle = job.title.toLowerCase().includes(query);
      const inCompany = job.companyProfile.companyName.toLowerCase().includes(query);
      const inSkills = job.skills.some((s) =>
        s.skill.name.toLowerCase().includes(query),
      );
      return inTitle || inCompany || inSkills;
    });

    if (sortBy === 'NEWEST') {
      return [...list].sort(
        (a, b) =>
          new Date(b.job.createdAt).getTime() - new Date(a.job.createdAt).getTime(),
      );
    }

    return [...list].sort((a, b) => {
      const scoreA = a.match?.totalScore ?? -1;
      const scoreB = b.match?.totalScore ?? -1;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return (
        new Date(b.job.createdAt).getTime() - new Date(a.job.createdAt).getTime()
      );
    });
  }, [
    items,
    appliedQuery,
    selectedCompanyId,
    selectedCategory,
    selectedJobType,
    selectedWorkMode,
    selectedCity,
    sortBy,
  ]);

  const PAGE_SIZE = 6;
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, safePage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    appliedQuery,
    selectedCompanyId,
    selectedCategory,
    selectedJobType,
    selectedWorkMode,
    selectedCity,
    sortBy,
  ]);

  const hasActiveFilters =
    Boolean(appliedQuery.trim()) ||
    Boolean(selectedCompanyId) ||
    selectedCategory !== 'Tất cả' ||
    selectedJobType !== 'ALL' ||
    selectedWorkMode !== 'ALL' ||
    selectedCity !== 'Tất cả địa điểm';

  function resetAllFilters() {
    setSearchInput('');
    setAppliedQuery('');
    setSelectedCompanyId(null);
    setSelectedCategory('Tất cả');
    setSelectedJobType('ALL');
    setSelectedWorkMode('ALL');
    setSelectedCity('Tất cả địa điểm');
  }

  const selectedItem = useMemo(() => {
    if (filteredItems.length === 0) return null;
    return (
      filteredItems.find((item) => item.job.id === selectedJobId) ??
      filteredItems[0] ??
      null
    );
  }, [filteredItems, selectedJobId]);

  useEffect(() => {
    setShowApplyBox(false);
    setApplyFeedback(null);
    setActiveMatch(selectedItem?.match ?? null);

    if (
      selectedItem &&
      !selectedItem.match &&
      user?.role === UserRole.STUDENT &&
      token &&
      !needsProfileHint
    ) {
      apiFetch<{ match: MatchResult }>(
        `/students/me/jobs/${selectedItem.job.id}/match`,
        { token },
      )
        .then((res) => setActiveMatch(res.match))
        .catch(() => {
          // ignore if profile not created
        });
    }
  }, [selectedItem, user, token, needsProfileHint]);

  async function runMatchPreview(nextSkills: Map<string, number>) {
    if (nextSkills.size === 0) {
      setMatchingLoading(true);
      try {
        const publicJobs = await apiFetch<JobDto[]>('/jobs');
        setItems(publicJobs.map((job) => ({ job, match: null })));
      } finally {
        setMatchingLoading(false);
      }
      return;
    }

    setMatchingLoading(true);
    try {
      const recs = await apiFetch<RecommendedJobDto[]>('/jobs/match-preview', {
        method: 'POST',
        body: JSON.stringify({
          skills: Array.from(nextSkills.entries()).map(([skillId, level]) => ({
            skillId,
            level,
          })),
        }),
      });
      setItems(recs.map((r) => ({ job: r.job, match: r.match })));
      if (recs[0]) {
        setSelectedJobId(recs[0].job.id);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không thể tính toán gợi ý');
    } finally {
      setMatchingLoading(false);
    }
  }

  function togglePickedSkill(skillId: string) {
    setPickedSkills((prev) => {
      const next = new Map(prev);
      if (next.has(skillId)) {
        next.delete(skillId);
      } else {
        next.set(skillId, 2);
      }
      return next;
    });
  }

  function updatePickedLevel(skillId: string, level: number) {
    setPickedSkills((prev) => {
      const next = new Map(prev);
      next.set(skillId, level);
      return next;
    });
  }

  async function toggleSaveJob(jobId: string) {
    if (!token || user?.role !== UserRole.STUDENT) return;
    const isSaved = savedJobIds.has(jobId);
    setSavedJobIds((prev) => {
      const next = new Set(prev);
      if (isSaved) next.delete(jobId);
      else next.add(jobId);
      return next;
    });

    try {
      await apiFetch(`/students/me/saved-jobs/${jobId}`, {
        method: isSaved ? 'DELETE' : 'POST',
        token,
      });
    } catch {
      // revert on error
      setSavedJobIds((prev) => {
        const next = new Set(prev);
        if (isSaved) next.add(jobId);
        else next.delete(jobId);
        return next;
      });
    }
  }

  const groupMatchSummary = useMemo(() => {
    if (!activeMatch || skillGroups.length === 0) return [];
    const skillToGroup = new Map<string, string>();
    for (const g of skillGroups) {
      for (const s of g.skills) {
        skillToGroup.set(s.id, g.name);
      }
    }

    const stats = new Map<string, { earned: number; max: number }>();
    for (const d of activeMatch.details) {
      const gName = skillToGroup.get(d.skillId) ?? 'Khác';
      const cur = stats.get(gName) ?? { earned: 0, max: 0 };
      cur.earned += d.earnedWeight;
      cur.max += d.maxWeight;
      stats.set(gName, cur);
    }

    return Array.from(stats.entries()).map(([groupName, val]) => ({
      groupName,
      percent: val.max > 0 ? Math.round((val.earned / val.max) * 100) : 0,
    }));
  }, [activeMatch, skillGroups]);

  const similarJobs = useMemo(() => {
    if (!selectedItem) return [];
    return items
      .filter(
        (item) =>
          item.job.id !== selectedItem.job.id &&
          item.job.roleCategory === selectedItem.job.roleCategory,
      )
      .slice(0, 3);
  }, [items, selectedItem]);

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    setAppliedQuery(searchInput);
  }

  async function handleApplySubmit(e: FormEvent) {
    e.preventDefault();
    if (!token || !selectedItem) return;
    setApplying(true);
    setApplyFeedback(null);
    try {
      await apiFetch('/applications', {
        method: 'POST',
        token,
        body: JSON.stringify({
          jobId: selectedItem.job.id,
          coverNote: coverNote.trim() || undefined,
        }),
      });
      setApplyFeedback({
        type: 'success',
        text: 'Đã nộp đơn ứng tuyển thành công.',
      });
      setCoverNote('');
      setShowApplyBox(false);
    } catch (err) {
      setApplyFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Không thể nộp hồ sơ',
      });
    } finally {
      setApplying(false);
    }
  }

  return (
    <div>
      {/* Hero Search Section - phong cách ITviec */}
      <section className="itviec-gradient border-b border-white/10 py-10 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {items.length} Việc làm & Thực tập IT cho sinh viên &ldquo;Chất&rdquo;
          </h1>

          <form
            onSubmit={handleSearchSubmit}
            className="mt-5 flex flex-col gap-2.5 sm:flex-row"
          >
            <div className="sm:w-56">
              <FilterDropdown
                value={selectedCity}
                options={CITY_OPTIONS}
                onChange={setSelectedCity}
                variant="hero"
                icon={<MapPin className="h-4 w-4 shrink-0 text-neutral-500" />}
              />
            </div>

            <div className="relative flex-1">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setAppliedQuery(e.target.value);
                }}
                placeholder="Nhập từ khóa kỹ năng (TypeScript, React, Java...), vị trí, công ty..."
                className="h-11 w-full rounded bg-white px-4 text-sm text-[#121212] placeholder:text-neutral-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2 rounded bg-[#ED1B2F] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#C81627] sm:w-40"
            >
              <Search className="h-4 w-4" />
              <span>Tìm kiếm</span>
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-neutral-300">Kỹ năng nổi bật:</span>
            {TRENDING_SKILLS.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => {
                  const next = appliedQuery === skill ? '' : skill;
                  setSearchInput(next);
                  setAppliedQuery(next);
                }}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  appliedQuery.toLowerCase() === skill.toLowerCase()
                    ? 'border-[#ED1B2F] bg-[#ED1B2F] text-white'
                    : 'border-white/25 bg-white/5 text-neutral-200 hover:border-white/50 hover:bg-white/10'
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-6 space-y-5">
        {/* Promotional Banners */}
        <section className="grid gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={() => setSelectedJobType('INTERNSHIP')}
            className="group relative h-36 overflow-hidden rounded-lg border border-neutral-200 bg-[#121212] text-left shadow-sm"
          >
            <img
              src="/banners/banner-internship.jpg"
              alt="Mùa Thực Tập CNTT 2027"
              className="h-full w-full object-cover opacity-80 transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#121212]/90 via-[#121212]/55 to-transparent p-4 flex flex-col justify-between">
              <span className="w-fit rounded bg-[#ED1B2F] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Thực tập 2027
              </span>
              <div>
                <h3 className="text-sm font-bold text-white">
                  Kết nối Thực tập CNTT
                </h3>
                <p className="mt-0.5 text-xs text-neutral-200">
                  Khám phá ngay các vị trí Intern mới nhất →
                </p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setShowSkillPicker(true)}
            className="group relative h-36 overflow-hidden rounded-lg border border-neutral-200 bg-white text-left shadow-sm"
          >
            <img
              src="/banners/banner-skill-matching.jpg"
              alt="Phân tích khớp kỹ năng & Skill Gap"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/75 to-transparent p-4 flex flex-col justify-between">
              <span className="w-fit rounded bg-[#00B14F] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Smart Matching
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#121212]">
                  Phân tích kỹ năng thiếu
                </h3>
                <p className="mt-0.5 text-xs text-neutral-700">
                  Tick chọn kỹ năng để đo độ phù hợp →
                </p>
              </div>
            </div>
          </button>

          <Link
            href="/company/jobs"
            className="group relative h-36 overflow-hidden rounded-lg border border-neutral-200 bg-[#18181B] text-left shadow-sm"
          >
            <img
              src="/banners/banner-employer.jpg"
              alt="Dành cho Doanh nghiệp tuyển dụng IT"
              className="h-full w-full object-cover opacity-80 transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#18181B]/90 via-[#18181B]/55 to-transparent p-4 flex flex-col justify-between">
              <span className="w-fit rounded bg-[#FF9119] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Doanh nghiệp
              </span>
              <div>
                <h3 className="text-sm font-bold text-white">
                  Tìm ứng viên IT phù hợp
                </h3>
                <p className="mt-0.5 text-xs text-neutral-200">
                  Đăng tin theo bộ chuẩn kỹ năng →
                </p>
              </div>
            </div>
          </Link>
        </section>

        {/* Top Employers Strip (kiểu ITviec) */}
        {topCompanies.length > 0 && (
          <section className="rounded-lg border border-neutral-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Nhà tuyển dụng IT nổi bật
              </h2>
              {selectedCompanyId && (
                <button
                  type="button"
                  onClick={() => setSelectedCompanyId(null)}
                  className="text-xs font-medium text-[#ED1B2F] hover:underline"
                >
                  Xem tất cả công ty
                </button>
              )}
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {topCompanies.map((comp) => {
                const active = selectedCompanyId === comp.id;
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() =>
                      setSelectedCompanyId(active ? null : comp.id)
                    }
                    className={`flex items-center gap-3 rounded-md border p-2.5 text-left transition-colors ${
                      active
                        ? 'border-[#ED1B2F] bg-[#FFF8F8]'
                        : 'border-neutral-200 bg-neutral-50/70 hover:border-neutral-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-neutral-200 bg-white text-xs font-bold text-neutral-800">
                      {companyInitials(comp.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#121212]">
                        {comp.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[11px] text-neutral-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#00B14F]" />
                        <span>{comp.jobCount} việc làm</span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {needsProfileHint && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center">
            <p className="text-sm text-amber-900">
              Bạn chưa thiết lập hồ sơ kỹ năng nên hệ thống chưa tính được điểm tương thích cho từng công việc.
            </p>
            <Link
              href="/student/profile"
              className="shrink-0 rounded bg-[#ED1B2F] px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-[#C81627]"
            >
              Cập nhật hồ sơ ngay
            </Link>
          </div>
        )}

        {/* Filter Bar & Skill Picker Trigger */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSkillPicker((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  showSkillPicker || pickedSkills.size > 0
                    ? 'border-[#ED1B2F] bg-[#ED1B2F] text-white'
                    : 'border-neutral-300 bg-white text-[#121212] hover:border-[#ED1B2F] hover:text-[#ED1B2F]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>
                  Tick chọn kỹ năng {pickedSkills.size > 0 ? `(${pickedSkills.size})` : ''}
                </span>
              </button>

              {ROLE_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    selectedCategory === category
                      ? 'border-[#ED1B2F] bg-white text-[#ED1B2F]'
                      : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <FilterDropdown
                value={selectedJobType}
                defaultValue="ALL"
                options={JOB_TYPE_OPTIONS}
                onChange={setSelectedJobType}
              />

              <FilterDropdown
                value={selectedWorkMode}
                defaultValue="ALL"
                options={WORK_MODE_OPTIONS}
                onChange={setSelectedWorkMode}
              />

              <FilterDropdown
                value={sortBy}
                options={SORT_OPTIONS}
                onChange={setSortBy}
                align="right"
              />
            </div>
          </div>

          {/* Chip lọc nhanh theo Khu vực kèm số lượng tin (kiểu CareerViet) */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {CITIES.map((city) => {
                const count = cityStats.get(city) ?? 0;
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedCity(city)}
                    className={`rounded border px-2.5 py-1 text-xs transition-colors ${
                      selectedCity === city
                        ? 'border-neutral-800 bg-neutral-800 font-semibold text-white'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    {city} ({count})
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-medium text-[#ED1B2F] hover:underline"
                >
                  Xóa bộ lọc
                </button>
              )}
              <p className="text-xs font-medium text-neutral-600">
                Hiển thị <span className="font-semibold text-[#121212]">{filteredItems.length}</span> vị trí phù hợp
              </p>
            </div>
          </div>
        </div>

        <SkillPickerModal
          open={showSkillPicker}
          onClose={() => setShowSkillPicker(false)}
          skillGroups={skillGroups}
          pickedSkills={pickedSkills}
          onToggleSkill={togglePickedSkill}
          onUpdateLevel={updatePickedLevel}
          onClearAll={() => {
            const empty = new Map<string, number>();
            setPickedSkills(empty);
            void runMatchPreview(empty);
          }}
          onApply={() => void runMatchPreview(pickedSkills)}
          matchingLoading={matchingLoading}
        />

        {loading ? (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-44 animate-pulse rounded-lg border border-neutral-200 bg-white"
                />
              ))}
            </div>
            <div className="h-96 animate-pulse rounded-lg border border-neutral-200 bg-white lg:col-span-7" />
          </div>
        ) : error ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-lg border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-500">
            Không tìm thấy tin tuyển dụng phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          /* Master - Detail 2 cột kiểu /it-jobs */
          <div className="grid items-start gap-5 lg:grid-cols-12">
            {/* Cột trái: Danh sách Job Cards + Phân trang */}
            <div className="space-y-3 lg:col-span-5">
              {paginatedItems.map(({ job, match }) => {
                const isSelected = selectedItem?.job.id === job.id;
                const mustHaveCount = job.skills.filter(
                  (s) => s.requirementType === SkillRequirementType.MUST_HAVE,
                ).length;

                return (
                  <div
                    key={job.id}
                    onClick={() => setSelectedJobId(job.id)}
                    className={`cursor-pointer rounded-lg border p-4 transition-all ${
                      isSelected
                        ? 'border-[#ED1B2F] bg-[#FFF8F8] shadow-sm'
                        : 'border-neutral-200 bg-white hover:border-neutral-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-neutral-400">
                        Đăng ngày {new Date(job.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {match !== null ? (
                          <span
                            className={`rounded border px-2 py-0.5 font-mono text-xs font-semibold ${scoreBadgeStyle(
                              match.totalScore,
                            )}`}
                          >
                            {match.totalScore}% PHÙ HỢP
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-[#FF9119] px-2 py-0.5 text-[11px] font-bold text-white">
                            <Flame className="h-3 w-3" />
                            HOT
                          </span>
                        )}
                        {user?.role === UserRole.STUDENT && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void toggleSaveJob(job.id);
                            }}
                            title={savedJobIds.has(job.id) ? 'Bỏ lưu việc làm' : 'Lưu việc làm'}
                            className="rounded p-1 text-neutral-400 hover:bg-neutral-100 hover:text-[#ED1B2F]"
                          >
                            <Heart
                              className={`h-4 w-4 ${
                                savedJobIds.has(job.id)
                                  ? 'fill-[#ED1B2F] text-[#ED1B2F]'
                                  : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>
                    </div>

                    <h2 className="mt-2 text-base font-bold leading-snug text-[#121212]">
                      {job.title}
                    </h2>

                    <div className="mt-2.5 flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-neutral-200 bg-white text-xs font-bold text-neutral-700">
                        {companyInitials(job.companyProfile.companyName)}
                      </div>
                      <span className="text-sm font-medium text-neutral-700">
                        {job.companyProfile.companyName}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center gap-1.5 text-sm font-medium text-[#00B14F]">
                      <CircleDollarSign className="h-4 w-4 shrink-0" />
                      <span>{job.allowanceText ?? 'Thỏa thuận theo năng lực'}</span>
                    </div>

                    <div className="my-3 border-t border-dashed border-neutral-200" />

                    <div className="space-y-1 text-xs text-neutral-600">
                      <div className="flex items-center gap-1.5">
                        <Briefcase className="h-3.5 w-3.5 text-neutral-400" />
                        <span className="underline decoration-neutral-300 underline-offset-2">
                          {job.roleCategory}
                        </span>
                        {match !== null && match.missingMustHave.length > 0 && (
                          <span className="ml-auto font-medium text-[#ED1B2F]">
                            Thiếu {match.missingMustHave.length}/{mustHaveCount} bắt buộc
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-neutral-400" />
                        <span>{job.workMode}</span>
                        <span>•</span>
                        <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                        <span>{job.location}</span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {job.skills.slice(0, 4).map((js) => (
                        <span
                          key={js.skillId}
                          className="rounded-full border border-neutral-300 bg-white px-2.5 py-0.5 text-xs text-neutral-700"
                        >
                          {js.skill.name}
                        </span>
                      ))}
                      {job.skills.length > 4 && (
                        <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-xs text-neutral-500">
                          +{job.skills.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-1.5 pt-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`h-8 w-8 rounded border text-xs font-semibold transition-colors ${
                        safePage === page
                          ? 'border-[#ED1B2F] bg-[#ED1B2F] text-white'
                          : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cột phải: Sticky JD & Explainable Skill Matching Panel */}
            {selectedItem && (
              <div className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm lg:sticky lg:top-20 lg:col-span-7">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-neutral-50 text-base font-bold text-neutral-800">
                    {companyInitials(selectedItem.job.companyProfile.companyName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/jobs/${selectedItem.job.id}`}
                        className="group inline-flex items-center gap-1.5 text-lg font-bold text-[#121212] hover:text-[#ED1B2F]"
                      >
                        <span>{selectedItem.job.title}</span>
                        <ExternalLink className="h-4 w-4 shrink-0 text-neutral-400 group-hover:text-[#ED1B2F]" />
                      </Link>
                    </div>
                    <Link
                      href={`/companies/${selectedItem.job.companyProfile.id}`}
                      className="mt-0.5 inline-block text-sm font-medium text-neutral-700 hover:text-[#ED1B2F] hover:underline"
                    >
                      {selectedItem.job.companyProfile.companyName}
                    </Link>
                    <p className="mt-1 text-xs text-neutral-500">
                      {selectedItem.job.location} · {selectedItem.job.workMode} ·{' '}
                      {selectedItem.job.allowanceText ?? 'Thỏa thuận'}
                    </p>
                  </div>
                </div>

                {/* Action CTA */}
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {user?.role === UserRole.STUDENT ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setShowApplyBox((v) => !v)}
                        className="flex-1 rounded bg-[#ED1B2F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C81627]"
                      >
                        {showApplyBox ? 'Đóng form ứng tuyển' : 'Ứng tuyển ngay'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleSaveJob(selectedItem.job.id)}
                        title={
                          savedJobIds.has(selectedItem.job.id)
                            ? 'Bỏ lưu'
                            : 'Lưu việc làm'
                        }
                        className={`inline-flex items-center gap-1.5 rounded border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                          savedJobIds.has(selectedItem.job.id)
                            ? 'border-[#ED1B2F] bg-rose-50 text-[#ED1B2F]'
                            : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'
                        }`}
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            savedJobIds.has(selectedItem.job.id)
                              ? 'fill-[#ED1B2F] text-[#ED1B2F]'
                              : ''
                          }`}
                        />
                        <span>{savedJobIds.has(selectedItem.job.id) ? 'Đã lưu' : 'Lưu'}</span>
                      </button>
                    </>
                  ) : !user ? (
                    <Link
                      href="/login"
                      className="flex-1 rounded bg-[#ED1B2F] px-5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#C81627]"
                    >
                      Đăng nhập để xem độ phù hợp & Ứng tuyển
                    </Link>
                  ) : null}

                  <Link
                    href={`/jobs/${selectedItem.job.id}`}
                    className="rounded border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    Mở trang chi tiết
                  </Link>
                </div>

                {applyFeedback && (
                  <div
                    className={`mt-3 rounded border px-3 py-2 text-sm ${
                      applyFeedback.type === 'success'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                  >
                    {applyFeedback.text}
                  </div>
                )}

                {showApplyBox && user?.role === UserRole.STUDENT && (
                  <form
                    onSubmit={handleApplySubmit}
                    className="mt-3 space-y-2.5 rounded-md border border-neutral-200 bg-neutral-50 p-3.5"
                  >
                    <textarea
                      rows={2}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Lời nhắn ngắn gửi nhà tuyển dụng (tùy chọn)..."
                      className="w-full rounded border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-[#ED1B2F] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={applying}
                      className="rounded bg-[#ED1B2F] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#C81627] disabled:opacity-60"
                    >
                      {applying ? 'Đang gửi...' : 'Xác nhận nộp hồ sơ'}
                    </button>
                  </form>
                )}

                {/* Explainable Matching Breakdown */}
                {activeMatch && (
                  <div className="mt-5 rounded-lg border border-neutral-200 bg-[#FAFAFA] p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                          Phân tích khớp kỹ năng
                        </p>
                        <p className="mt-0.5 font-mono text-2xl font-bold text-[#121212]">
                          {activeMatch.totalScore}% Tương thích
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-neutral-500">Kỹ năng bắt buộc</p>
                        <p className="font-mono text-sm font-semibold text-neutral-800">
                          {activeMatch.mustHaveCoverage}% Đáp ứng
                        </p>
                      </div>
                    </div>

                    {/* Biểu đồ thanh phân tích tương thích theo 5 nhóm kỹ năng */}
                    {groupMatchSummary.length > 0 && (
                      <div className="mt-3 space-y-1.5 border-t border-neutral-200 pt-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                          Độ tương thích theo nhóm kỹ năng
                        </p>
                        {groupMatchSummary.map((g) => (
                          <div key={g.groupName} className="flex items-center gap-2 text-xs">
                            <span className="w-44 truncate text-neutral-700">
                              {g.groupName}
                            </span>
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-200">
                              <div
                                className="h-full rounded-full bg-[#ED1B2F]"
                                style={{ width: `${g.percent}%` }}
                              />
                            </div>
                            <span className="w-10 text-right font-mono text-[11px] font-semibold text-neutral-700">
                              {g.percent}%
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {activeMatch.details.map((d) => (
                        <div
                          key={d.skillId}
                          className="flex items-start gap-2 rounded border border-neutral-200 bg-white px-2.5 py-2 text-xs"
                        >
                          {d.category === 'EXACT' && (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00B14F]" />
                          )}
                          {(d.category === 'LEVEL_PARTIAL' ||
                            d.category === 'TAXONOMY_PARTIAL') && (
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF9119]" />
                          )}
                          {d.category === 'MISSING' && (
                            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ED1B2F]" />
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-[#121212]">
                              {d.skillName}{' '}
                              <span className="font-normal text-neutral-500">
                                ({d.requirementType === SkillRequirementType.MUST_HAVE ? 'Bắt buộc' : 'Ưu tiên'})
                              </span>
                            </p>
                            <p className="text-neutral-600">
                              {d.category === 'EXACT' && 'Đạt yêu cầu'}
                              {d.category === 'LEVEL_PARTIAL' &&
                                `Mức ${LEVEL_LABELS[d.studentLevel ?? 1]} / yêu cầu ${LEVEL_LABELS[d.requiredLevel]}`}
                              {d.category === 'TAXONOMY_PARTIAL' &&
                                `Khớp qua ${d.matchedViaSkillName}`}
                              {d.category === 'MISSING' &&
                                `Cần học thêm (${LEVEL_LABELS[d.requiredLevel]})`}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-5 border-t border-neutral-200 pt-5">
                  <h3 className="text-sm font-bold text-[#121212]">
                    Mô tả công việc
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-neutral-700">
                    {selectedItem.job.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-neutral-200 pt-5">
                  <h3 className="text-sm font-bold text-[#121212]">
                    Kỹ năng yêu cầu
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {selectedItem.job.skills.map((js) => (
                      <span
                        key={js.skillId}
                        className={`rounded-full border px-3 py-1 text-xs ${
                          js.requirementType === SkillRequirementType.MUST_HAVE
                            ? 'border-neutral-400 bg-neutral-50 font-semibold text-[#121212]'
                            : 'border-neutral-200 bg-white text-neutral-600'
                        }`}
                      >
                        {js.skill.name} · {LEVEL_LABELS[js.minLevel] ?? `Mức ${js.minLevel}`}
                        {js.requirementType === SkillRequirementType.MUST_HAVE
                          ? ' (Bắt buộc)'
                          : ''}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Việc làm tương tự (kiểu CareerViet) */}
                {similarJobs.length > 0 && (
                  <div className="mt-5 border-t border-neutral-200 pt-5">
                    <h3 className="text-sm font-bold text-[#121212]">
                      Việc làm tương tự ({selectedItem.job.roleCategory})
                    </h3>
                    <div className="mt-2.5 space-y-2">
                      {similarJobs.map(({ job: simJob, match: simMatch }) => (
                        <button
                          key={simJob.id}
                          type="button"
                          onClick={() => setSelectedJobId(simJob.id)}
                          className="flex w-full items-center justify-between gap-3 rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-left transition-colors hover:border-[#ED1B2F] hover:bg-white"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#121212]">
                              {simJob.title}
                            </p>
                            <p className="truncate text-[11px] text-neutral-500">
                              {simJob.companyProfile.companyName} · {simJob.location}
                            </p>
                          </div>
                          {simMatch !== null && (
                            <span className="shrink-0 font-mono text-xs font-semibold text-[#00B14F]">
                              {simMatch.totalScore}%
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
