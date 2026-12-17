'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { UserRole } from '@repo/shared';
import { useAuth } from '@/components/auth-provider';
import { ApiError, apiFetch } from '@/lib/api';
import type { AuthResponseDto } from '@/lib/types';

export default function RegisterPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'COMPANY'>(UserRole.STUDENT);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const data = await apiFetch<AuthResponseDto>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, password, role }),
      });
      setSession(data.accessToken, data.user);
      router.push(
        data.user.role === UserRole.COMPANY ? '/company/jobs' : '/student/profile',
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Đăng ký thất bại');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
    <div className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-semibold text-slate-900">Tạo tài khoản mới</h1>
      <p className="mt-1 text-sm text-slate-600">
        Chọn vai trò Sinh viên tìm thực tập hoặc Doanh nghiệp tuyển dụng.
      </p>

      {error && (
        <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setRole(UserRole.STUDENT)}
            className={`rounded-md border px-3 py-2 text-sm font-medium ${
              role === UserRole.STUDENT
                ? 'border-blue-600 bg-blue-50 text-blue-700'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Sinh viên
          </button>
          <button
            type="button"
            onClick={() => setRole(UserRole.COMPANY)}
            className={`rounded-md border px-3 py-2 text-sm font-medium ${
              role === UserRole.COMPANY
                ? 'border-blue-600 bg-blue-50 text-blue-700'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Doanh nghiệp
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            {role === UserRole.STUDENT ? 'Họ và tên' : 'Tên người phụ trách tuyển dụng'}
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Mật khẩu (tối thiểu 8 ký tự)
          </label>
          <input
            type="password"
            required
            minLength={8}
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
          {submitting ? 'Đang tạo tài khoản...' : 'Đăng ký'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        Đã có tài khoản?{' '}
        <Link href="/login" className="font-medium text-[#ED1B2F] hover:underline">
          Đăng nhập
        </Link>
      </p>
    </div>
    </div>
  );
}
