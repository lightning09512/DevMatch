import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const jobs = await prisma.job.findMany({
    include: {
      companyProfile: true,
      skills: { include: { skill: true } },
    },
  });

  let updated = 0;
  for (const job of jobs) {
    if (job.description.includes('Giới thiệu công ty')) {
      continue;
    }

    const companyName = job.companyProfile.companyName;
    const skillNames = job.skills.map((s) => s.skill.name).slice(0, 5);
    const skillText =
      skillNames.length > 0 ? skillNames.join(', ') : job.roleCategory;

    const enrichedDesc = `Giới thiệu công ty
${companyName} là doanh nghiệp công nghệ tại ${job.companyProfile.address || job.location}, chuyên phát triển các sản phẩm phần mềm, giải pháp số và đào tạo nhân lực IT trẻ chất lượng cao.

Mô tả công việc
${job.description.trim()}
• Tham gia quy trình phát triển phần mềm chuyên nghiệp (Agile/Scrum), phối hợp với đội ngũ kỹ sư và Product.
• Thực hành viết code sạch, tối ưu hiệu năng và tham gia review code định kỳ cùng Mentor.

Yêu cầu ứng viên
• Sinh viên năm 3, năm 4 hoặc mới tốt nghiệp chuyên ngành CNTT, Kỹ thuật phần mềm hoặc ngành liên quan.
• Có kiến thức nền tảng và từng làm đồ án với: ${skillText}.
• Tinh thần chủ động học hỏi, trách nhiệm cao và sẵn sàng làm việc nhóm.

Quyền lợi & Phúc lợi
• Trợ cấp thực tập ${job.allowanceText || 'cạnh tranh theo năng lực'}.
• Được Mentor hướng dẫn 1-1, tiếp cận dự án thực tế và công nghệ mới nhất.
• Cơ hội trở thành nhân viên chính thức ngay sau khi hoàn thành kỳ thực tập.`;

    await prisma.job.update({
      where: { id: job.id },
      data: { description: enrichedDesc },
    });
    updated++;
  }

  console.log(`Enriched ${updated} remaining jobs to full ITviec format`);
}

main().finally(() => prisma.$disconnect());
