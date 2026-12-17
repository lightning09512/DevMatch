'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BadgeCheck, Globe, MapPin, Users } from 'lucide-react';
import { ApiError, apiFetch } from '@/lib/api';
import type { JobDto } from '@/lib/types';

interface CompanyPublicDto {
  id: string;
  companyName: string;
  website: string | null;
  address: string;
  size: string | null;
  description: string | null;
  isVerified: boolean;
  jobs: JobDto[];
}

export default function CompanyPublicPage() {
  const params = useParams<{ id: string }>();
  const [company, setCompany] = useState<CompanyPublicDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params.id) return;
    setLoading(true);
    apiFetch<CompanyPublicDto>(`/companies/${params.id}`)
      .then(setCompany)
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : 'Không tải được hồ sơ doanh nghiệp'),
      )
      .finally(() => setLoading(false));
  }, [params.id]);

  const techStack = useMemo(() => {
    if (!company) return [];
    const map = new Map<string, number>();
    for (const job of company.jobs) {
      for (const s of job.skills) {
        map.set(s.skill.name, (map.get(s.skill.name) ?? 0) + 1);
      }
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name);
  }, [company]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="h-56 animate-pulse rounded-lg border border-neutral-200 bg-white" />
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-4">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-neutral-600 hover:text-[#121212]">
          <ArrowLeft className="h-4 w-4" />
          Quay lại trang chủ
        </Link>
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error ?? 'Không tìm thấy doanh nghiệp'}
        </div>
      </div>
    );
  }

  return (
    <div>
      <section className="itviec-gradient border-b border-white/10 py-8 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-neutral-300 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại danh sách việc làm
          </Link>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white text-xl font-bold text-[#121212]">
              {company.companyName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">{company.companyName}</h1>
                {company.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#00B14F] px-2 py-0.5 text-[11px] font-semibold text-white">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Đã xác thực
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-neutral-300">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {company.address}
                </span>
                {company.size && (
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {company.size}
                  </span>
                )}
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-white underline"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    {company.website}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-lg border border-neutral-200 bg-white p-5">
            <h2 className="text-base font-bold text-[#121212]">Giới thiệu công ty</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-700">
              {company.description ?? 'Doanh nghiệp công nghệ thông tin đối tác tuyển dụng thực tập.'}
            </p>
          </div>

          <div className="rounded-lg border border-neutral-200 bg-white p-5">
            <h2 className="text-base font-bold text-[#121212]">Tech Stack sử dụng</h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {techStack.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-neutral-300 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-8">
          <h2 className="text-lg font-bold text-[#121212]">
            Vị trí đang tuyển dụng ({company.jobs.length})
          </h2>
          {company.jobs.map((job) => (
            <Link
              key={job.id}
              href={`/jobs/${job.id}`}
              className="block rounded-lg border border-neutral-200 bg-white p-5 transition-colors hover:border-[#ED1B2F]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#121212]">{job.title}</h3>
                <span className="rounded bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                  {job.roleCategory}
                </span>
              </div>
              <p className="mt-1 text-xs text-neutral-500">
                {job.location} · {job.workMode} · {job.allowanceText ?? 'Thỏa thuận'}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {job.skills.map((js) => (
                  <span
                    key={js.skillId}
                    className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-xs text-neutral-700"
                  >
                    {js.skill.name}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
