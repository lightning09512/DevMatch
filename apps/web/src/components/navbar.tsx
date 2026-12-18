'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Bell, LogOut, Menu, User as UserIcon, X } from 'lucide-react';
import { UserRole } from '@repo/shared';
import { apiFetch } from '@/lib/api';
import type { RecommendedJobDto } from '@/lib/types';
import { useAuth } from './auth-provider';

export function Navbar() {
  const { user, token, logout, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [alerts, setAlerts] = useState<RecommendedJobDto[]>([]);
  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user?.role !== UserRole.STUDENT || !token) {
      setAlerts([]);
      return;
    }
    apiFetch<RecommendedJobDto[]>('/students/me/recommendations', { token })
      .then((recs) => setAlerts(recs.filter((r) => r.match.totalScore >= 60).slice(0, 5)))
      .catch(() => setAlerts([]));
  }, [user, token]);

  useEffect(() => {
    if (!alertsOpen) return;
    function onClickOutside(e: MouseEvent) {
      if (alertRef.current && !alertRef.current.contains(e.target as Node)) {
        setAlertsOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [alertsOpen]);

  const navLinkClass = (href: string) => {
    const isActive =
      pathname === href || (href !== '/' && pathname.startsWith(href));
    return `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'text-white bg-white/15 shadow-xs'
        : 'text-neutral-300 hover:text-white hover:bg-white/5'
    }`;
  };

  return (
    <header className="itviec-gradient sticky top-0 z-40 border-b border-white/10 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded p-1.5 text-neutral-200 hover:bg-white/10 md:hidden"
            aria-label="Mở menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#ED1B2F] font-mono text-[12px] font-extrabold tracking-tighter text-white shadow-sm">
              {'</>'}
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              DevMatch
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link href="/" className={navLinkClass('/')}>
              Việc làm IT
            </Link>
            {user?.role === UserRole.STUDENT && (
              <>
                <Link href="/student/profile" className={navLinkClass('/student/profile')}>
                  Hồ sơ & CV
                </Link>
                <Link
                  href="/student/applications"
                  className={navLinkClass('/student/applications')}
                >
                  Việc của tôi
                </Link>
              </>
            )}
            {user?.role === UserRole.COMPANY && (
              <Link href="/company/jobs" className={navLinkClass('/company/jobs')}>
                Nhà tuyển dụng
              </Link>
            )}
            {user?.role === UserRole.ADMIN && (
              <Link href="/admin" className={navLinkClass('/admin')}>
                Quản trị & Thống kê
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {isLoading ? (
            <span className="text-xs text-neutral-400">Đang tải...</span>
          ) : user ? (
            <div className="flex items-center gap-3">
              {user.role === UserRole.STUDENT && (
                <div ref={alertRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setAlertsOpen((v) => !v)}
                    className="relative rounded-full p-2 text-neutral-200 hover:bg-white/10"
                    title="Thông báo việc làm phù hợp"
                  >
                    <Bell className="h-5 w-5" />
                    {alerts.length > 0 && (
                      <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#ED1B2F] text-[10px] font-bold text-white">
                        {alerts.length}
                      </span>
                    )}
                  </button>

                  {alertsOpen && (
                    <div className="absolute right-0 z-50 mt-2 w-80 rounded-lg border border-neutral-200 bg-white p-2 shadow-xl">
                      <p className="border-b border-neutral-100 px-2.5 py-1.5 text-xs font-bold text-[#121212]">
                        Gợi ý việc làm phù hợp ({'>='} 60%)
                      </p>
                      {alerts.length === 0 ? (
                        <p className="px-2.5 py-4 text-center text-xs text-neutral-500">
                          Cập nhật hồ sơ kỹ năng để nhận thông báo việc làm phù hợp.
                        </p>
                      ) : (
                        <div className="mt-1 space-y-1">
                          {alerts.map(({ job, match }) => (
                            <Link
                              key={job.id}
                              href={`/jobs/${job.id}`}
                              onClick={() => setAlertsOpen(false)}
                              className="flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs hover:bg-neutral-50"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-[#121212]">
                                  {job.title}
                                </p>
                                <p className="truncate text-[11px] text-neutral-500">
                                  {job.companyProfile.companyName}
                                </p>
                              </div>
                              <span className="shrink-0 font-mono font-bold text-[#00B14F]">
                                {match.totalScore}%
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-white">{user.fullName}</p>
                <p className="text-xs text-neutral-400">
                  {user.role === UserRole.STUDENT
                    ? 'Sinh viên'
                    : user.role === UserRole.COMPANY
                      ? 'Doanh nghiệp'
                      : 'Quản trị viên'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  router.push('/login');
                }}
                className="inline-flex items-center gap-1.5 rounded border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/20"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/company/jobs"
                className="hidden rounded border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-white/10 sm:inline-block"
              >
                Dành cho Doanh nghiệp
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-medium text-white hover:bg-white/10"
              >
                <UserIcon className="h-4 w-4" />
                <span>Đăng nhập</span>
              </Link>
              <Link
                href="/register"
                className="rounded bg-[#ED1B2F] px-3.5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#C81627]"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#121212] px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            <Link href="/" onClick={() => setMobileOpen(false)} className={navLinkClass('/')}>
              Việc làm IT
            </Link>
            {user?.role === UserRole.STUDENT && (
              <>
                <Link
                  href="/student/profile"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass('/student/profile')}
                >
                  Hồ sơ & CV
                </Link>
                <Link
                  href="/student/applications"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass('/student/applications')}
                >
                  Việc của tôi
                </Link>
              </>
            )}
            {user?.role === UserRole.COMPANY && (
              <Link
                href="/company/jobs"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass('/company/jobs')}
              >
                Nhà tuyển dụng
              </Link>
            )}
            {user?.role === UserRole.ADMIN && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass('/admin')}
              >
                Quản trị & Thống kê
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
