'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { UserRole } from '@repo/shared';
import { useAuth } from '@/components/auth-provider';
import { ApiError, apiFetch } from '@/lib/api';
import type { AuthResponseDto } from '@/lib/types';

export default function LoginPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const data = await apiFetch<AuthResponseDto>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setSession(data.accessToken, data.user);
      if (data.user.role === UserRole.COMPANY) {
        router.push('/company/jobs');
      } else if (data.user.role === UserRole.ADMIN) {
        router.push('/admin');
      } else {
        router.push('/');
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Đăng nhập thất bại');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
    <div className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-semibold text-slate-900">Đăng nhập</h1>
      <p className="mt-1 text-sm text-slate-600">
        Sử dụng tài khoản sinh viên, doanh nghiệp hoặc quản trị viên.
      </p>

      {error && (
        <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="23110113@student.hcmute.edu.vn"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Mật khẩu</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-[#ED1B2F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#C81627] disabled:opacity-60"
        >
          {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        Chưa có tài khoản?{' '}
        <Link href="/register" className="font-medium text-[#ED1B2F] hover:underline">
          Đăng ký ngay
        </Link>
      </p>

      <div className="mt-5 border-t border-neutral-200 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Điền nhanh tài khoản demo
        </p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              setEmail('23110113@student.hcmute.edu.vn');
              setPassword('Student@123456');
            }}
            className="rounded border border-neutral-200 bg-neutral-50 px-2 py-1.5 text-xs font-medium text-neutral-700 hover:border-[#ED1B2F] hover:text-[#ED1B2F]"
          >
            Sinh viên
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail('hr@techviet.vn');
              setPassword('Company@123456');
            }}
            className="rounded border border-neutral-200 bg-neutral-50 px-2 py-1.5 text-xs font-medium text-neutral-700 hover:border-[#ED1B2F] hover:text-[#ED1B2F]"
          >
            Doanh nghiệp
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail('admin@hcmute.edu.vn');
              setPassword('Admin@123456');
            }}
            className="rounded border border-neutral-200 bg-neutral-50 px-2 py-1.5 text-xs font-medium text-neutral-700 hover:border-[#ED1B2F] hover:text-[#ED1B2F]"
          >
            Quản trị
          </button>
        </div>
      </div>
    </div>
    </div>
  );
}
