import { PrismaClient, SkillRequirementType } from '@prisma/client';

const prisma = new PrismaClient();

const companies = [
  {
    email: 'hr@fptsoftware.com',
    name: 'FPT Software',
    address: 'Khu Công nghệ cao, TP. Thủ Đức, TP.HCM',
    job: 'Java / Spring Boot Backend Intern',
    role: 'Backend',
    loc: 'TP. Thủ Đức, TP.HCM',
    allowance: '5.000.000 - 7.000.000 VNĐ/tháng',
    desc: `Giới thiệu công ty
FPT Software là công ty công nghệ hàng đầu Việt Nam và khu vực Đông Nam Á, cung cấp dịch vụ chuyển đổi số, phát triển phần mềm và giải pháp Cloud/AI cho hàng trăm tập đoàn lớn tại Mỹ, Nhật Bản và Châu Âu.

Mô tả công việc
• Tham gia phát triển và bảo trì các hệ thống microservices doanh nghiệp quy mô lớn bằng Java & Spring Boot.
• Thiết kế RESTful API, làm việc với cơ sở dữ liệu PostgreSQL/MySQL và tối ưu hóa hiệu năng truy vấn.
• Phối hợp chặt chẽ với team Agile/Scrum, viết unit test và tham gia code review định kỳ cùng Senior/Tech Lead.

Yêu cầu ứng viên
• Sinh viên năm 3, năm 4 hoặc mới tốt nghiệp chuyên ngành CNTT, Kỹ thuật phần mềm.
• Nắm vững kiến thức OOP, Java Core và có kinh nghiệm làm đồ án với Spring Boot, SQL.
• Có tư duy giải quyết vấn đề tốt và khả năng đọc hiểu tài liệu tiếng Anh.

Quyền lợi & Phúc lợi
• Trợ cấp thực tập cạnh tranh, thưởng theo hiệu suất dự án.
• Cơ hội trở thành nhân viên chính thức ngay sau 3 tháng thực tập.
• Xe đưa đón miễn phí, môi trường làm việc chuẩn quốc tế tại Khu Công nghệ cao.`,
    skills: [
      { slug: 'java', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'spring-boot', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'sql', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'restful-api', req: SkillRequirementType.MUST_HAVE, minLevel: 1 },
      { slug: 'git', req: SkillRequirementType.NICE_TO_HAVE, minLevel: 1 },
    ],
  },
  {
    email: 'hr@vng.com.vn',
    name: 'VNG Corporation',
    address: 'VNG Campus, Quận 7, TP.HCM',
    job: 'Frontend React / Next.js Intern',
    role: 'Frontend',
    loc: 'Quận 7, TP.HCM',
    allowance: '6.000.000 - 8.000.000 VNĐ/tháng',
    desc: `Giới thiệu công ty
VNG Corporation là kỳ lân công nghệ hàng đầu Việt Nam với hệ sinh thái sản phẩm số phục vụ hàng chục triệu người dùng như Zalo, ZaloPay, Zing MP3 và VNG Cloud.

Mô tả công việc
• Xây dựng và tối ưu giao diện web hiệu năng cao cho các sản phẩm quy mô hàng triệu người dùng.
• Chuyển đổi thiết kế từ Figma sang code React / Next.js / TypeScript chuẩn responsive và accessibility.
• Tích hợp RESTful API, tối ưu Core Web Vitals (LCP, CLS) và trải nghiệm người dùng trên đa thiết bị.

Yêu cầu ứng viên
• Thành thạo HTML5, CSS3, JavaScript/TypeScript và có đồ án thực tế với React hoặc Next.js.
• Hiểu biết về state management, responsive design và tối ưu hiệu năng trình duyệt.
• Chủ động học hỏi, thích làm sản phẩm (product mindset).

Quyền lợi & Phúc lợi
• Làm việc tại VNG Campus hiện đại bậc nhất Quận 7 với phòng gym, hồ bơi, khu nghỉ ngơi.
• Cơm trưa miễn phí, mentor 1-1 từ các kỹ sư Frontend giàu kinh nghiệm.
• Cơ hội tham gia các dự án thực tế có lượng traffic lớn.`,
    skills: [
      { slug: 'javascript', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'typescript', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'react', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'nextjs', req: SkillRequirementType.NICE_TO_HAVE, minLevel: 1 },
      { slug: 'tailwind-css', req: SkillRequirementType.NICE_TO_HAVE, minLevel: 1 },
    ],
  },
  {
    email: 'hr@momo.vn',
    name: 'MoMo (M_Service)',
    address: 'Phú Mỹ Hưng, Quận 7, TP.HCM',
    job: 'Mobile Flutter / React Native Intern',
    role: 'Mobile',
    loc: 'Quận 7, TP.HCM',
    allowance: '6.500.000 - 8.500.000 VNĐ/tháng',
    desc: `Giới thiệu công ty
MoMo (M_Service) là siêu ứng dụng thanh toán số 1 tại Việt Nam với hơn 30 triệu người dùng, tiên phong trong lĩnh vực Fintech, thanh toán điện tử và dịch vụ tài chính số.

Mô tả công việc
• Tham gia phát triển các mini-app và tính năng thanh toán trên siêu ứng dụng MoMo bằng Flutter / React Native.
• Tối ưu hiệu năng hiển thị, animation mượt mà và xử lý trạng thái ứng dụng di động trên iOS & Android.
• Phối hợp chặt chẽ với Product Owner, UI/UX, QA và Backend để đảm bảo chất lượng phát hành.

Yêu cầu ứng viên
• Có kiến thức nền tảng về phát triển ứng dụng di động (Flutter hoặc React Native).
• Biết tích hợp RESTful API, xử lý bất đồng bộ và sử dụng Git thành thạo.
• Cẩn thận, chú trọng trải nghiệm người dùng và độ ổn định của ứng dụng.

Quyền lợi & Phúc lợi
• Môi trường Fintech năng động, tốc độ phát triển nhanh.
• Trợ cấp thực tập hấp dẫn, hỗ trợ gửi xe, pantry đồ ăn nhẹ miễn phí.
• Cơ hội đánh giá lên Junior Mobile Engineer chính thức sau kỳ thực tập.`,
    skills: [
      { slug: 'flutter', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'react-native', req: SkillRequirementType.NICE_TO_HAVE, minLevel: 1 },
      { slug: 'restful-api', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'git', req: SkillRequirementType.MUST_HAVE, minLevel: 1 },
    ],
  },
  {
    email: 'hr@shopee.vn',
    name: 'Shopee Vietnam',
    address: 'Saigon Centre, Quận 1, TP.HCM',
    job: 'Software Engineer Intern (Go / Python)',
    role: 'Backend',
    loc: 'Quận 1, TP.HCM',
    allowance: '7.000.000 - 10.000.000 VNĐ/tháng',
    desc: `Giới thiệu công ty
Shopee là nền tảng thương mại điện tử hàng đầu Đông Nam Á và Đài Loan, vận hành hệ thống phân tán xử lý hàng triệu đơn hàng mỗi ngày với độ ổn định và hiệu năng cao.

Mô tả công việc
• Tham gia phát triển các dịch vụ backend (microservices) xử lý đơn hàng, thanh toán và dữ liệu thương mại điện tử quy mô lớn.
• Viết code sạch, tối ưu thuật toán, cấu trúc dữ liệu và đảm bảo độ tin cậy cao của hệ thống.
• Học hỏi và áp dụng quy trình CI/CD, Docker, Kubernetes và giám sát hệ thống thực tế.

Yêu cầu ứng viên
• Nền tảng vững về Cấu trúc dữ liệu & Giải thuật, Mạng máy tính và Hệ điều hành.
• Có kinh nghiệm lập trình với Go hoặc Python, nắm vững SQL và thiết kế cơ sở dữ liệu.
• Tư duy logic tốt, sẵn sàng giải quyết các bài toán hiệu năng cao.

Quyền lợi & Phúc lợi
• Trợ cấp thực tập top đầu thị trường, văn phòng hạng A tại Saigon Centre Quận 1.
• Pantry đầy đủ trà, cà phê, snack; các hoạt động team building thường xuyên.
• Lộ trình phát triển rõ ràng cho sinh viên tài năng.`,
    skills: [
      { slug: 'golang', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'python', req: SkillRequirementType.NICE_TO_HAVE, minLevel: 2 },
      { slug: 'sql', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'docker', req: SkillRequirementType.NICE_TO_HAVE, minLevel: 1 },
    ],
  },
  {
    email: 'hr@kms-technology.com',
    name: 'KMS Technology',
    address: 'Tân Bình, TP.HCM',
    job: 'Full-stack TypeScript Intern',
    role: 'Full-stack',
    loc: 'Tân Bình, TP.HCM',
    allowance: '5.500.000 - 7.500.000 VNĐ/tháng',
    desc: `Giới thiệu công ty
KMS Technology là công ty phát triển phần mềm và tư vấn công nghệ hàng đầu với trụ sở tại Mỹ và Việt Nam, chuyên xây dựng các sản phẩm SaaS và giải pháp doanh nghiệp cho khách hàng toàn cầu.

Mô tả công việc
• Phát triển ứng dụng web SaaS cho khách hàng Mỹ sử dụng TypeScript, React và Node.js/NestJS.
• Tham gia đầy đủ quy trình Agile/Scrum (Daily Standup, Sprint Planning, Sprint Review, Retrospective).
• Viết unit test, tích hợp PostgreSQL và tối ưu trải nghiệm người dùng theo chuẩn quốc tế.

Yêu cầu ứng viên
• Có kiến thức tốt về JavaScript/TypeScript, từng làm đồ án với React và Node.js.
• Biết sử dụng Git, hiểu quy trình làm việc nhóm và có khả năng giao tiếp tiếng Anh cơ bản.
• Tinh thần trách nhiệm cao, ham học hỏi công nghệ mới.

Quyền lợi & Phúc lợi
• Môi trường làm việc tiếng Anh chuyên nghiệp, đào tạo bài bản từ con số 0.
• Chế độ làm việc Hybrid linh hoạt, hỗ trợ thiết bị làm việc.
• Cơ hội trở thành nhân viên chính thức với mức lương cạnh tranh.`,
    skills: [
      { slug: 'typescript', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'react', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'nodejs', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'postgresql', req: SkillRequirementType.NICE_TO_HAVE, minLevel: 1 },
      { slug: 'git', req: SkillRequirementType.MUST_HAVE, minLevel: 1 },
    ],
  },
  {
    email: 'hr@nab.com.au',
    name: 'NAB Innovation Centre Vietnam',
    address: 'Quận 4, TP.HCM',
    job: 'Cloud & DevOps Intern (AWS / Docker)',
    role: 'DevOps / Cloud',
    loc: 'Quận 4, TP.HCM',
    allowance: '7.000.000 - 9.000.000 VNĐ/tháng',
    desc: `Giới thiệu công ty
NAB Innovation Centre Vietnam là trung tâm công nghệ của Ngân hàng Quốc gia Úc (National Australia Bank), nơi quy tụ hàng nghìn kỹ sư Việt Nam xây dựng các nền tảng ngân hàng số hiện đại trên Cloud.

Mô tả công việc
• Hỗ trợ vận hành và tự động hóa hạ tầng cloud AWS cho các dịch vụ ngân hàng số của NAB.
• Xây dựng CI/CD pipeline, containerize ứng dụng với Docker và theo dõi log/monitoring hệ thống.
• Làm việc trực tiếp với các kỹ sư Cloud/DevOps giàu kinh nghiệm theo chuẩn bảo mật quốc tế.

Yêu cầu ứng viên
• Có kiến thức nền tảng về Linux, mạng máy tính và đã từng thực hành với Docker hoặc AWS.
• Biết viết script tự động hóa cơ bản (Bash/Python) và sử dụng Git.
• Giao tiếp tiếng Anh tốt là một lợi thế lớn.

Quyền lợi & Phúc lợi
• Được tài trợ đào tạo và thi chứng chỉ AWS quốc tế.
• Trợ cấp thực tập cao, môi trường làm việc hiện đại chuẩn Úc tại Quận 4.
• Cơ hội nhận offer chính thức vào chương trình Fresher/StarCamp.`,
    skills: [
      { slug: 'aws', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'docker', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'linux', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'git', req: SkillRequirementType.MUST_HAVE, minLevel: 1 },
    ],
  },
  {
    email: 'hr@grab.com',
    name: 'Grab Vietnam',
    address: 'Quận 10, TP.HCM',
    job: 'Data Analytics & Python Intern',
    role: 'Data / AI',
    loc: 'Quận 10, TP.HCM',
    allowance: '6.500.000 - 9.000.000 VNĐ/tháng',
    desc: `Giới thiệu công ty
Grab là siêu ứng dụng hàng đầu Đông Nam Á cung cấp dịch vụ gọi xe, giao đồ ăn và thanh toán số, ứng dụng mạnh mẽ dữ liệu lớn (Big Data) và AI vào tối ưu hóa vận hành.

Mô tả công việc
• Phân tích dữ liệu vận hành, hành vi người dùng và hiệu suất giao nhận bằng Python & SQL.
• Xây dựng dashboard trực quan hóa số liệu và đề xuất cải tiến dựa trên dữ liệu cho team Product/Ops.
• Tiếp xúc với hệ thống dữ liệu lớn (Big Data) và các mô hình dự báo thực tế.

Yêu cầu ứng viên
• Thành thạo SQL và có kinh nghiệm xử lý, phân tích dữ liệu với Python (Pandas, NumPy).
• Tư duy phân tích số liệu sắc bén, biết trình bày insight rõ ràng.
• Sinh viên năm 3, năm 4 các ngành Khoa học dữ liệu, CNTT, Toán - Tin.

Quyền lợi & Phúc lợi
• Được mentor trực tiếp từ đội ngũ Data Scientist & Data Analyst khu vực.
• Văn hóa làm việc cởi mở, trợ cấp hấp dẫn, hỗ trợ ăn trưa và gửi xe.
• Cơ hội tham gia giải quyết các bài toán dữ liệu thực tế quy mô hàng triệu giao dịch.`,
    skills: [
      { slug: 'python', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'sql', req: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { slug: 'postgresql', req: SkillRequirementType.NICE_TO_HAVE, minLevel: 1 },
      { slug: 'git', req: SkillRequirementType.NICE_TO_HAVE, minLevel: 1 },
    ],
  },
];

async function main() {
  const allSkills = await prisma.skill.findMany({ select: { id: true, slug: true } });
  const skillBySlug = new Map(allSkills.map((s) => [s.slug, s.id]));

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

    let job = await prisma.job.findFirst({ where: { companyProfileId: comp.id, title: c.job } });
    if (job) {
      job = await prisma.job.update({
        where: { id: job.id },
        data: { description: c.desc, allowanceText: c.allowance, location: c.loc },
      });
    } else {
      job = await prisma.job.create({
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

    for (const sk of c.skills) {
      const skillId = skillBySlug.get(sk.slug);
      if (!skillId) continue;
      await prisma.jobSkill.upsert({
        where: { jobId_skillId: { jobId: job.id, skillId } },
        update: { requirementType: sk.req, minLevel: sk.minLevel },
        create: { jobId: job.id, skillId, requirementType: sk.req, minLevel: sk.minLevel },
      });
    }
  }
  console.log('Updated 7 real company jobs with full JDs and skills');
}

main().finally(() => prisma.$disconnect());
