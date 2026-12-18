import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const companies = [
  { email: 'hr@fptsoftware.com', name: 'FPT Software', address: 'Khu Công nghệ cao, TP. Thủ Đức, TP.HCM', job: 'Java / Spring Boot Backend Intern', role: 'Backend', loc: 'TP. Thủ Đức, TP.HCM', allowance: '5.000.000 - 7.000.000 VNĐ/tháng', desc: 'Tham gia phát triển hệ thống enterprise bằng Java Spring Boot.' },
  { email: 'hr@vng.com.vn', name: 'VNG Corporation', address: 'VNG Campus, Quận 7, TP.HCM', job: 'Frontend React / Next.js Intern', role: 'Frontend', loc: 'Quận 7, TP.HCM', allowance: '6.000.000 - 8.000.000 VNĐ/tháng', desc: 'Phát triển giao diện web hiệu năng cao cho sản phẩm Zalo / Zing.' },
  { email: 'hr@momo.vn', name: 'MoMo (M_Service)', address: 'Phú Mỹ Hưng, Quận 7, TP.HCM', job: 'Mobile Flutter / React Native Intern', role: 'Mobile', loc: 'Quận 7, TP.HCM', allowance: '6.500.000 - 8.500.000 VNĐ/tháng', desc: 'Xây dựng tính năng thanh toán trên siêu ứng dụng MoMo.' },
  { email: 'hr@shopee.vn', name: 'Shopee Vietnam', address: 'Saigon Centre, Quận 1, TP.HCM', job: 'Software Engineer Intern (Go / Python)', role: 'Backend', loc: 'Quận 1, TP.HCM', allowance: '7.000.000 - 10.000.000 VNĐ/tháng', desc: 'Tham gia phát triển microservices xử lý đơn hàng quy mô lớn.' },
  { email: 'hr@kms-technology.com', name: 'KMS Technology', address: 'Tân Bình, TP.HCM', job: 'Full-stack TypeScript Intern', role: 'Full-stack', loc: 'Tân Bình, TP.HCM', allowance: '5.500.000 - 7.500.000 VNĐ/tháng', desc: 'Phát triển ứng dụng web SaaS cho khách hàng Mỹ.' },
  { email: 'hr@nab.com.au', name: 'NAB Innovation Centre Vietnam', address: 'Quận 4, TP.HCM', job: 'Cloud & DevOps Intern (AWS / Docker)', role: 'DevOps / Cloud', loc: 'Quận 4, TP.HCM', allowance: '7.000.000 - 9.000.000 VNĐ/tháng', desc: 'Vận hành hạ tầng cloud AWS cho ngân hàng NAB.' },
  { email: 'hr@grab.com', name: 'Grab Vietnam', address: 'Quận 10, TP.HCM', job: 'Data Analytics & Python Intern', role: 'Data / AI', loc: 'Quận 10, TP.HCM', allowance: '6.500.000 - 9.000.000 VNĐ/tháng', desc: 'Phân tích dữ liệu vận hành và tối ưu thuật toán điều phối.' },
];

async function main() {
  for (const c of companies) {
    const user = await prisma.user.upsert({
      where: { email: c.email },
      update: {},
      create: { email: c.email, passwordHash: 'demo-hash', fullName: c.name, role: 'COMPANY' },
    });
    const comp = await prisma.companyProfile.upsert({
      where: { userId: user.id },
      update: { companyName: c.name, address: c.address, isVerified: true },
      create: { userId: user.id, companyName: c.name, address: c.address, isVerified: true },
    });
    const existing = await prisma.job.findFirst({ where: { companyProfileId: comp.id, title: c.job } });
    if (!existing) {
      await prisma.job.create({
        data: {
          companyProfileId: comp.id,
          title: c.job,
          roleCategory: c.role,
          jobType: 'INTERNSHIP',
          workMode: 'HYBRID',
          location: c.loc,
          allowanceText: c.allowance,
          description: c.desc,
          status: 'OPEN',
        },
      });
    }
  }
  console.log('Added 7 real companies and jobs');
}

main().finally(() => prisma.$disconnect());
