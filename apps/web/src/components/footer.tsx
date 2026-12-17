import Link from 'next/link';

export function Footer() {
  return (
    <footer className="itviec-gradient mt-12 border-t border-white/10 text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#ED1B2F] font-mono text-[12px] font-extrabold tracking-tighter text-white">
                {'</>'}
              </span>
              <span className="text-lg font-bold text-white">DevMatch</span>
            </div>
            <p className="mt-3 text-xs font-medium uppercase tracking-wider text-neutral-400">
              Kết nối thực tập CNTT theo kỹ năng
            </p>
            <p className="mt-2 text-xs leading-relaxed text-neutral-400">
              Đề tài Nghiên cứu Khoa học Sinh viên — Khoa Công nghệ Thông tin, Trường ĐH Công nghệ Kỹ thuật TP.HCM.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Sinh viên</h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-white">
                  Tìm việc làm & Thực tập
                </Link>
              </li>
              <li>
                <Link href="/student/profile" className="hover:text-white">
                  Hồ sơ kỹ năng & In CV
                </Link>
              </li>
              <li>
                <Link href="/student/applications" className="hover:text-white">
                  Theo dõi ứng tuyển
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Doanh nghiệp & Quản trị</h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/company/jobs" className="hover:text-white">
                  Đăng tin tuyển dụng
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white">
                  Thống kê Skill Gap
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  Đăng nhập hệ thống
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Liên hệ nhóm nghiên cứu</h3>
            <ul className="mt-3 space-y-2 text-xs text-neutral-400">
              <li>Khoa CNTT — Số 1 Võ Văn Ngân, TP. Thủ Đức</li>
              <li>Email: 23110113@student.hcmute.edu.vn</li>
              <li>Mã lĩnh vực: 1020103 (NCKH SV 2027)</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-5 text-center text-xs text-neutral-400">
          DevMatch — Nền tảng kết nối thực tập & gợi ý việc làm CNTT dựa trên kỹ thuật khớp kỹ năng.
        </div>
      </div>
    </footer>
  );
}
