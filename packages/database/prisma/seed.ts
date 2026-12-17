import { randomBytes, scryptSync } from 'node:crypto';
import {
  JobStatus,
  JobType,
  PrismaClient,
  SkillRequirementType,
  UserRole,
  WorkMode,
} from '@prisma/client';

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

interface SkillSeedItem {
  name: string;
  slug: string;
  groupSlug: string;
  parentSlug?: string;
  aliases: string[];
  description?: string;
}

const SKILL_GROUPS = [
  { name: 'Ngôn ngữ lập trình', slug: 'programming-languages', sortOrder: 1 },
  { name: 'Thư viện & Nền tảng phát triển', slug: 'frameworks-platforms', sortOrder: 2 },
  { name: 'Cơ sở dữ liệu', slug: 'databases', sortOrder: 3 },
  { name: 'Công cụ & Hạ tầng phát triển', slug: 'tools-devops', sortOrder: 4 },
  { name: 'Kỹ năng mềm', slug: 'soft-skills', sortOrder: 5 },
] as const;

const SKILLS: SkillSeedItem[] = [
  // 1. Ngôn ngữ lập trình
  { name: 'JavaScript', slug: 'javascript', groupSlug: 'programming-languages', aliases: ['JS', 'ECMAScript'] },
  { name: 'TypeScript', slug: 'typescript', groupSlug: 'programming-languages', parentSlug: 'javascript', aliases: ['TS'] },
  { name: 'Python', slug: 'python', groupSlug: 'programming-languages', aliases: ['Python3'] },
  { name: 'Java', slug: 'java', groupSlug: 'programming-languages', aliases: ['Core Java', 'JDK'] },
  { name: 'C#', slug: 'csharp', groupSlug: 'programming-languages', aliases: ['C Sharp', '.NET C#'] },
  { name: 'C++', slug: 'cpp', groupSlug: 'programming-languages', aliases: ['CPP'] },
  { name: 'Go', slug: 'golang', groupSlug: 'programming-languages', aliases: ['Golang'] },
  { name: 'SQL', slug: 'sql', groupSlug: 'programming-languages', aliases: ['Structured Query Language'] },
  { name: 'HTML/CSS', slug: 'html-css', groupSlug: 'programming-languages', aliases: ['HTML5', 'CSS3'] },

  // 2. Thư viện & Nền tảng phát triển
  { name: 'React', slug: 'react', groupSlug: 'frameworks-platforms', parentSlug: 'javascript', aliases: ['ReactJS', 'React.js'] },
  { name: 'Next.js', slug: 'nextjs', groupSlug: 'frameworks-platforms', parentSlug: 'react', aliases: ['NextJS'] },
  { name: 'Vue.js', slug: 'vuejs', groupSlug: 'frameworks-platforms', parentSlug: 'javascript', aliases: ['Vue', 'Vue3'] },
  { name: 'Angular', slug: 'angular', groupSlug: 'frameworks-platforms', parentSlug: 'typescript', aliases: ['AngularJS'] },
  { name: 'Tailwind CSS', slug: 'tailwind-css', groupSlug: 'frameworks-platforms', parentSlug: 'html-css', aliases: ['TailwindCSS'] },
  { name: 'Node.js', slug: 'nodejs', groupSlug: 'frameworks-platforms', parentSlug: 'javascript', aliases: ['NodeJS', 'Node'] },
  { name: 'Express.js', slug: 'expressjs', groupSlug: 'frameworks-platforms', parentSlug: 'nodejs', aliases: ['Express'] },
  { name: 'NestJS', slug: 'nestjs', groupSlug: 'frameworks-platforms', parentSlug: 'nodejs', aliases: ['Nest'] },
  { name: 'Spring Boot', slug: 'spring-boot', groupSlug: 'frameworks-platforms', parentSlug: 'java', aliases: ['Spring'] },
  { name: 'ASP.NET Core', slug: 'aspnet-core', groupSlug: 'frameworks-platforms', parentSlug: 'csharp', aliases: ['.NET Core', 'ASP.NET'] },
  { name: 'FastAPI', slug: 'fastapi', groupSlug: 'frameworks-platforms', parentSlug: 'python', aliases: ['Fast API'] },
  { name: 'Django', slug: 'django', groupSlug: 'frameworks-platforms', parentSlug: 'python', aliases: ['DRF'] },
  { name: 'React Native', slug: 'react-native', groupSlug: 'frameworks-platforms', parentSlug: 'react', aliases: ['RN'] },
  { name: 'Flutter', slug: 'flutter', groupSlug: 'frameworks-platforms', aliases: ['Dart Flutter'] },
  { name: 'RESTful API', slug: 'restful-api', groupSlug: 'frameworks-platforms', aliases: ['REST API', 'REST'] },
  { name: 'GraphQL', slug: 'graphql', groupSlug: 'frameworks-platforms', aliases: ['GQL'] },

  // 3. Cơ sở dữ liệu
  { name: 'PostgreSQL', slug: 'postgresql', groupSlug: 'databases', parentSlug: 'sql', aliases: ['Postgres', 'PSQL'] },
  { name: 'MySQL', slug: 'mysql', groupSlug: 'databases', parentSlug: 'sql', aliases: ['MariaDB'] },
  { name: 'SQL Server', slug: 'sql-server', groupSlug: 'databases', parentSlug: 'sql', aliases: ['MSSQL'] },
  { name: 'MongoDB', slug: 'mongodb', groupSlug: 'databases', aliases: ['Mongo', 'NoSQL'] },
  { name: 'Redis', slug: 'redis', groupSlug: 'databases', aliases: ['Redis Cache'] },

  // 4. Công cụ & Hạ tầng phát triển
  { name: 'Git', slug: 'git', groupSlug: 'tools-devops', aliases: ['GitHub', 'GitLab', 'Version Control'] },
  { name: 'Docker', slug: 'docker', groupSlug: 'tools-devops', aliases: ['Docker Compose', 'Container'] },
  { name: 'Kubernetes', slug: 'kubernetes', groupSlug: 'tools-devops', parentSlug: 'docker', aliases: ['K8s'] },
  { name: 'Linux', slug: 'linux', groupSlug: 'tools-devops', aliases: ['Ubuntu', 'Shell Script'] },
  { name: 'CI/CD', slug: 'ci-cd', groupSlug: 'tools-devops', aliases: ['GitHub Actions', 'GitLab CI'] },
  { name: 'Unit Testing', slug: 'unit-testing', groupSlug: 'tools-devops', aliases: ['Jest', 'Vitest', 'JUnit', 'Pytest'] },
  { name: 'Figma', slug: 'figma', groupSlug: 'tools-devops', aliases: ['UI/UX Design'] },
  { name: 'AWS', slug: 'aws', groupSlug: 'tools-devops', aliases: ['Amazon Web Services'] },

  // 5. Kỹ năng mềm
  { name: 'Làm việc nhóm', slug: 'teamwork', groupSlug: 'soft-skills', aliases: ['Teamwork', 'Collaboration'] },
  { name: 'Giao tiếp kỹ thuật', slug: 'technical-communication', groupSlug: 'soft-skills', aliases: ['Communication'] },
  { name: 'Đọc hiểu tài liệu tiếng Anh', slug: 'english-reading', groupSlug: 'soft-skills', aliases: ['English', 'Tiếng Anh chuyên ngành'] },
  { name: 'Giải quyết vấn đề', slug: 'problem-solving', groupSlug: 'soft-skills', aliases: ['Problem Solving'] },
  { name: 'Agile / Scrum', slug: 'agile-scrum', groupSlug: 'soft-skills', aliases: ['Agile', 'Scrum'] },
];

async function main() {
  console.log('Bắt đầu seed dữ liệu...');

  const groupMap = new Map<string, string>();
  for (const group of SKILL_GROUPS) {
    const record = await prisma.skillGroup.upsert({
      where: { slug: group.slug },
      update: { name: group.name, sortOrder: group.sortOrder },
      create: { ...group },
    });
    groupMap.set(group.slug, record.id);
  }

  // Pass 1: Tạo/cập nhật toàn bộ skill trước khi gán parentId
  const skillMap = new Map<string, string>();
  for (const skill of SKILLS) {
    const groupId = groupMap.get(skill.groupSlug);
    if (!groupId) {
      throw new Error(`Không tìm thấy nhóm kỹ năng: ${skill.groupSlug}`);
    }
    const record = await prisma.skill.upsert({
      where: { slug: skill.slug },
      update: {
        name: skill.name,
        groupId,
        aliases: skill.aliases,
        description: skill.description ?? null,
      },
      create: {
        name: skill.name,
        slug: skill.slug,
        groupId,
        aliases: skill.aliases,
        description: skill.description ?? null,
      },
    });
    skillMap.set(skill.slug, record.id);
  }

  // Pass 2: Gán quan hệ phân cấp parentId
  for (const skill of SKILLS) {
    if (!skill.parentSlug) continue;
    const skillId = skillMap.get(skill.slug);
    const parentId = skillMap.get(skill.parentSlug);
    if (skillId && parentId) {
      await prisma.skill.update({
        where: { id: skillId },
        data: { parentId },
      });
    }
  }

  // Seed tài khoản Admin
  await prisma.user.upsert({
    where: { email: 'admin@hcmute.edu.vn' },
    update: {},
    create: {
      email: 'admin@hcmute.edu.vn',
      passwordHash: hashPassword('Admin@123456'),
      fullName: 'Quản trị viên Khoa CNTT',
      role: UserRole.ADMIN,
    },
  });

  // Seed các Doanh nghiệp mẫu đa dạng
  const companySeeds = [
    {
      email: 'hr@techviet.vn',
      fullName: 'Phòng Tuyển dụng TechViet',
      companyName: 'Công ty Cổ phần Công nghệ TechViet',
      website: 'https://techviet.vn',
      address: 'TP. Thủ Đức, TP. Hồ Chí Minh',
      size: '50 - 150 nhân sự',
      description: 'Đơn vị phát triển nền tảng phần mềm doanh nghiệp và thương mại điện tử.',
    },
    {
      email: 'talent@nexgenai.vn',
      fullName: 'HR NexGen AI Lab',
      companyName: 'NexGen AI & Data Lab',
      website: 'https://nexgenai.vn',
      address: 'Quận 1, TP. Hồ Chí Minh',
      size: '30 - 80 nhân sự',
      description: 'Phòng nghiên cứu và phát triển sản phẩm AI, xử lý ngôn ngữ tự nhiên và dữ liệu lớn.',
    },
    {
      email: 'careers@fincore.vn',
      fullName: 'Tuyển dụng FinCore',
      companyName: 'FinCore Digital Solutions',
      website: 'https://fincore.vn',
      address: 'Quận 7, TP. Hồ Chí Minh',
      size: '150 - 300 nhân sự',
      description: 'Giải pháp ngân hàng số, ví điện tử và hạ tầng thanh toán trực tuyến.',
    },
    {
      email: 'jobs@mobilecraft.io',
      fullName: 'MobileCraft HR',
      companyName: 'MobileCraft Studio',
      website: 'https://mobilecraft.io',
      address: 'Quận Bình Thạnh, TP. Hồ Chí Minh',
      size: '20 - 50 nhân sự',
      description: 'Xây dựng ứng dụng di động đa nền tảng và sản phẩm tiêu dùng.',
    },
    {
      email: 'hr@cloudops.vn',
      fullName: 'CloudOps Vietnam HR',
      companyName: 'CloudOps Infrastructure Vietnam',
      website: 'https://cloudops.vn',
      address: 'Quận Cầu Giấy, Hà Nội',
      size: '50 - 100 nhân sự',
      description: 'Tư vấn chuyển đổi số, triển khai Kubernetes, CI/CD và hạ tầng đám mây AWS.',
    },
    {
      email: 'jobs@cybershield.vn',
      fullName: 'CyberShield HR',
      companyName: 'CyberShield Tech Vietnam',
      website: 'https://cybershield.vn',
      address: 'Quận 3, TP. Hồ Chí Minh',
      size: '80 - 150 nhân sự',
      description: 'Phát triển giải pháp bảo mật hệ thống, giám sát an toàn thông tin và kiểm thử xâm nhập.',
    },
    {
      email: 'hr@vinadata.vn',
      fullName: 'VinaData Tuyển dụng',
      companyName: 'VinaData Analytics JSC',
      website: 'https://vinadata.vn',
      address: 'Quận Hải Châu, Đà Nẵng',
      size: '100 - 200 nhân sự',
      description: 'Nền tảng phân tích dữ liệu bán lẻ, kho dữ liệu đám mây và hệ thống gợi ý thông minh.',
    },
  ] as const;

  const companyProfileMap = new Map<string, string>();
  for (const c of companySeeds) {
    const user = await prisma.user.upsert({
      where: { email: c.email },
      update: {},
      create: {
        email: c.email,
        passwordHash: hashPassword('Company@123456'),
        fullName: c.fullName,
        role: UserRole.COMPANY,
      },
    });
    const profile = await prisma.companyProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        companyName: c.companyName,
        website: c.website,
        address: c.address,
        size: c.size,
        description: c.description,
        isVerified: true,
      },
    });
    companyProfileMap.set(c.email, profile.id);
  }

  // Seed Sinh viên mẫu
  const studentUser = await prisma.user.upsert({
    where: { email: '23110113@student.hcmute.edu.vn' },
    update: {},
    create: {
      email: '23110113@student.hcmute.edu.vn',
      passwordHash: hashPassword('Student@123456'),
      fullName: 'Nguyễn Minh Quốc Khánh',
      role: UserRole.STUDENT,
    },
  });

  const studentProfile = await prisma.studentProfile.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      userId: studentUser.id,
      studentCode: '23110113',
      major: 'Công nghệ thông tin',
      academicYear: 4,
      gpa: 3.45,
      githubUrl: 'https://github.com/example-student',
      bio: 'Sinh viên năm 4 định hướng Full-stack Web với TypeScript và Next.js.',
    },
  });

  const studentSkillPairs: Array<[string, number]> = [
    ['typescript', 2],
    ['react', 2],
    ['nextjs', 2],
    ['nodejs', 2],
    ['mysql', 2],
    ['git', 2],
    ['teamwork', 3],
  ];

  for (const [slug, level] of studentSkillPairs) {
    const skillId = skillMap.get(slug);
    if (!skillId) continue;
    await prisma.studentSkill.upsert({
      where: {
        studentProfileId_skillId: {
          studentProfileId: studentProfile.id,
          skillId,
        },
      },
      update: { level },
      create: {
        studentProfileId: studentProfile.id,
        skillId,
        level,
      },
    });
  }

  // Seed 15 công việc đa dạng cho nhiều vị trí & doanh nghiệp
  const sampleJobs: Array<{
    companyEmail: string;
    title: string;
    roleCategory: string;
    jobType: JobType;
    workMode: WorkMode;
    location: string;
    allowanceText: string;
    description: string;
    skills: Array<[string, SkillRequirementType, number]>;
  }> = [
    {
      companyEmail: 'hr@techviet.vn',
      title: 'Thực tập sinh Full-stack TypeScript (Next.js / NestJS)',
      roleCategory: 'Full-stack',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'TP. Thủ Đức, TP.HCM',
      allowanceText: '5.000.000 - 7.000.000 VNĐ/tháng',
      description:
        'Tham gia phát triển các tính năng web cho hệ thống quản lý doanh nghiệp bằng Next.js và NestJS.\nLàm việc theo quy trình Agile/Scrum, được mentor 1-1 review code hàng tuần.',
      skills: [
        ['typescript', SkillRequirementType.MUST_HAVE, 2],
        ['react', SkillRequirementType.MUST_HAVE, 2],
        ['nestjs', SkillRequirementType.MUST_HAVE, 2],
        ['postgresql', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['docker', SkillRequirementType.NICE_TO_HAVE, 1],
        ['tailwind-css', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'hr@techviet.vn',
      title: 'Frontend Developer Intern (React / TypeScript)',
      roleCategory: 'Frontend',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Quận 1, TP.HCM',
      allowanceText: '4.500.000 - 6.000.000 VNĐ/tháng',
      description:
        'Xây dựng giao diện người dùng tối ưu hiệu năng cho nền tảng SaaS B2B.\nPhối hợp chặt chẽ với team UI/UX (Figma) và Backend API.',
      skills: [
        ['javascript', SkillRequirementType.MUST_HAVE, 2],
        ['typescript', SkillRequirementType.MUST_HAVE, 2],
        ['react', SkillRequirementType.MUST_HAVE, 2],
        ['tailwind-css', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['nextjs', SkillRequirementType.NICE_TO_HAVE, 1],
        ['figma', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'careers@fincore.vn',
      title: 'Backend Developer Intern (Java Spring Boot)',
      roleCategory: 'Backend',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Quận 7, TP.HCM',
      allowanceText: '5.500.000 - 7.500.000 VNĐ/tháng',
      description:
        'Phát triển RESTful API và microservices cho hệ thống thanh toán số bằng Java Spring Boot.\nTham gia thiết kế CSDL quan hệ và tối ưu truy vấn SQL.',
      skills: [
        ['java', SkillRequirementType.MUST_HAVE, 2],
        ['spring-boot', SkillRequirementType.MUST_HAVE, 2],
        ['mysql', SkillRequirementType.MUST_HAVE, 2],
        ['restful-api', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['docker', SkillRequirementType.NICE_TO_HAVE, 1],
        ['redis', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'talent@nexgenai.vn',
      title: 'AI / Data Engineering Intern (Python / FastAPI)',
      roleCategory: 'Data / AI',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'TP. Thủ Đức, TP.HCM',
      allowanceText: '6.000.000 - 8.500.000 VNĐ/tháng',
      description:
        'Xây dựng pipeline xử lý dữ liệu và triển khai API dịch vụ AI bằng Python FastAPI.\nNghiên cứu thuật toán gợi ý, tìm kiếm ngữ nghĩa và đánh giá mô hình.',
      skills: [
        ['python', SkillRequirementType.MUST_HAVE, 2],
        ['fastapi', SkillRequirementType.MUST_HAVE, 2],
        ['postgresql', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['docker', SkillRequirementType.NICE_TO_HAVE, 2],
        ['linux', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'careers@fincore.vn',
      title: 'Fresher / Intern QA - Automation Tester',
      roleCategory: 'QA / Tester',
      jobType: JobType.FRESHER,
      workMode: WorkMode.ONSITE,
      location: 'Quận 7, TP.HCM',
      allowanceText: '7.000.000 - 9.000.000 VNĐ/tháng',
      description:
        'Viết test case, thực hiện kiểm thử API và tự động hóa kiểm thử hồi quy cho hệ thống tài chính.',
      skills: [
        ['unit-testing', SkillRequirementType.MUST_HAVE, 2],
        ['javascript', SkillRequirementType.MUST_HAVE, 2],
        ['sql', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 1],
        ['ci-cd', SkillRequirementType.NICE_TO_HAVE, 1],
        ['agile-scrum', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'jobs@mobilecraft.io',
      title: 'Mobile Developer Intern (React Native)',
      roleCategory: 'Mobile',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'Quận Bình Thạnh, TP.HCM',
      allowanceText: '4.500.000 - 6.500.000 VNĐ/tháng',
      description:
        'Phát triển ứng dụng di động iOS/Android bằng React Native & TypeScript.\nTối ưu animation, offline storage và tích hợp push notification.',
      skills: [
        ['react-native', SkillRequirementType.MUST_HAVE, 2],
        ['react', SkillRequirementType.MUST_HAVE, 2],
        ['typescript', SkillRequirementType.MUST_HAVE, 2],
        ['restful-api', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['figma', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'jobs@mobilecraft.io',
      title: 'Flutter Mobile Intern (Cross-platform)',
      roleCategory: 'Mobile',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Quận Bình Thạnh, TP.HCM',
      allowanceText: '4.000.000 - 6.000.000 VNĐ/tháng',
      description:
        'Tham gia xây dựng ứng dụng đặt lịch và thương mại điện tử trên Flutter.\nLàm việc cùng team Product và Backend để hoàn thiện luồng người dùng.',
      skills: [
        ['flutter', SkillRequirementType.MUST_HAVE, 2],
        ['restful-api', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['figma', SkillRequirementType.NICE_TO_HAVE, 1],
        ['teamwork', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'hr@cloudops.vn',
      title: 'DevOps / Cloud Infrastructure Intern (Docker / AWS)',
      roleCategory: 'DevOps / Cloud',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'Hà Nội',
      allowanceText: '5.000.000 - 7.500.000 VNĐ/tháng',
      description:
        'Hỗ trợ đóng gói ứng dụng bằng Docker, thiết lập pipeline CI/CD và quản lý server Linux trên AWS.',
      skills: [
        ['docker', SkillRequirementType.MUST_HAVE, 2],
        ['linux', SkillRequirementType.MUST_HAVE, 2],
        ['ci-cd', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['kubernetes', SkillRequirementType.NICE_TO_HAVE, 1],
        ['aws', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'hr@cloudops.vn',
      title: 'Backend Golang / Microservices Intern',
      roleCategory: 'Backend',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.REMOTE,
      location: 'Remote',
      allowanceText: '6.000.000 - 8.000.000 VNĐ/tháng',
      description:
        'Xây dựng các dịch vụ hiệu năng cao bằng Go, sử dụng PostgreSQL và Redis Cache.\nPhù hợp sinh viên năm 3, năm 4 muốn làm việc từ xa linh hoạt.',
      skills: [
        ['golang', SkillRequirementType.MUST_HAVE, 2],
        ['postgresql', SkillRequirementType.MUST_HAVE, 2],
        ['redis', SkillRequirementType.MUST_HAVE, 1],
        ['docker', SkillRequirementType.MUST_HAVE, 1],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['kubernetes', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'careers@fincore.vn',
      title: 'Thực tập sinh .NET Backend (ASP.NET Core / SQL Server)',
      roleCategory: 'Backend',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Quận 7, TP.HCM',
      allowanceText: '5.000.000 VNĐ/tháng',
      description:
        'Phát triển hệ thống quản trị nội bộ và API doanh nghiệp trên nền tảng ASP.NET Core và SQL Server.',
      skills: [
        ['csharp', SkillRequirementType.MUST_HAVE, 2],
        ['aspnet-core', SkillRequirementType.MUST_HAVE, 2],
        ['sql-server', SkillRequirementType.MUST_HAVE, 2],
        ['restful-api', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['unit-testing', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'hr@techviet.vn',
      title: 'Frontend Vue.js / TypeScript Intern',
      roleCategory: 'Frontend',
      jobType: JobType.PART_TIME,
      workMode: WorkMode.HYBRID,
      location: 'TP. Thủ Đức, TP.HCM',
      allowanceText: '3.500.000 - 5.000.000 VNĐ/tháng',
      description:
        'Hỗ trợ phát triển các màn hình dashboard quản trị bằng Vue 3, TypeScript và Tailwind CSS. Lịch làm việc linh hoạt 20–24 giờ/tuần.',
      skills: [
        ['vuejs', SkillRequirementType.MUST_HAVE, 2],
        ['javascript', SkillRequirementType.MUST_HAVE, 2],
        ['html-css', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 1],
        ['typescript', SkillRequirementType.NICE_TO_HAVE, 2],
        ['tailwind-css', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'talent@nexgenai.vn',
      title: 'Full-stack Node.js / MongoDB Intern',
      roleCategory: 'Full-stack',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Quận 1, TP.HCM',
      allowanceText: '5.000.000 - 6.500.000 VNĐ/tháng',
      description:
        'Xây dựng công cụ gán nhãn dữ liệu và cổng quản trị bằng React, Express.js và MongoDB.',
      skills: [
        ['javascript', SkillRequirementType.MUST_HAVE, 2],
        ['nodejs', SkillRequirementType.MUST_HAVE, 2],
        ['expressjs', SkillRequirementType.MUST_HAVE, 2],
        ['mongodb', SkillRequirementType.MUST_HAVE, 2],
        ['react', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
      ],
    },
    {
      companyEmail: 'talent@nexgenai.vn',
      title: 'Python Django Backend Fresher',
      roleCategory: 'Backend',
      jobType: JobType.FRESHER,
      workMode: WorkMode.HYBRID,
      location: 'Quận 1, TP.HCM',
      allowanceText: '9.000.000 - 12.000.000 VNĐ/tháng',
      description:
        'Phát triển hệ thống quản lý dữ liệu khách hàng bằng Django REST Framework, PostgreSQL và Docker.',
      skills: [
        ['python', SkillRequirementType.MUST_HAVE, 3],
        ['django', SkillRequirementType.MUST_HAVE, 2],
        ['postgresql', SkillRequirementType.MUST_HAVE, 2],
        ['restful-api', SkillRequirementType.MUST_HAVE, 2],
        ['docker', SkillRequirementType.NICE_TO_HAVE, 2],
        ['redis', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'hr@techviet.vn',
      title: 'Angular Frontend Developer Intern',
      roleCategory: 'Frontend',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'TP. Thủ Đức, TP.HCM',
      allowanceText: '4.500.000 VNĐ/tháng',
      description:
        'Tham gia bảo trì và phát triển module ERP cho doanh nghiệp sản xuất sử dụng Angular và TypeScript.',
      skills: [
        ['angular', SkillRequirementType.MUST_HAVE, 2],
        ['typescript', SkillRequirementType.MUST_HAVE, 2],
        ['html-css', SkillRequirementType.MUST_HAVE, 2],
        ['restful-api', SkillRequirementType.MUST_HAVE, 1],
        ['git', SkillRequirementType.MUST_HAVE, 2],
      ],
    },
    {
      companyEmail: 'hr@cloudops.vn',
      title: 'Junior C++ / Linux System Engineer Intern',
      roleCategory: 'Backend',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Hà Nội',
      allowanceText: '6.000.000 - 8.000.000 VNĐ/tháng',
      description:
        'Phát triển và tối ưu các module xử lý mạng, hệ thống hiệu năng cao trên môi trường Linux bằng C++.',
      skills: [
        ['cpp', SkillRequirementType.MUST_HAVE, 2],
        ['linux', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['problem-solving', SkillRequirementType.MUST_HAVE, 2],
        ['docker', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'jobs@cybershield.vn',
      title: 'DevSecOps & CI/CD Intern (Docker / Kubernetes)',
      roleCategory: 'DevOps / Cloud',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'Quận 3, TP.HCM',
      allowanceText: '5.500.000 - 7.500.000 VNĐ/tháng',
      description:
        'Tích hợp kiểm tra bảo mật tự động vào pipeline CI/CD, quản lý container trên Docker & Kubernetes.',
      skills: [
        ['docker', SkillRequirementType.MUST_HAVE, 2],
        ['ci-cd', SkillRequirementType.MUST_HAVE, 2],
        ['linux', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['kubernetes', SkillRequirementType.NICE_TO_HAVE, 1],
        ['aws', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'jobs@cybershield.vn',
      title: 'Full-stack Next.js & GraphQL Security Portal Intern',
      roleCategory: 'Full-stack',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Quận 3, TP.HCM',
      allowanceText: '5.000.000 - 7.000.000 VNĐ/tháng',
      description:
        'Phát triển cổng quản trị cảnh báo an ninh mạng bằng Next.js, TypeScript và GraphQL API.',
      skills: [
        ['nextjs', SkillRequirementType.MUST_HAVE, 2],
        ['typescript', SkillRequirementType.MUST_HAVE, 2],
        ['graphql', SkillRequirementType.MUST_HAVE, 1],
        ['postgresql', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
      ],
    },
    {
      companyEmail: 'hr@vinadata.vn',
      title: 'Data Engineer Intern (Python / SQL / PostgreSQL)',
      roleCategory: 'Data / AI',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Đà Nẵng',
      allowanceText: '5.000.000 - 6.500.000 VNĐ/tháng',
      description:
        'Xây dựng luồng ETL trích xuất dữ liệu bán lẻ bằng Python và tối ưu truy vấn trên PostgreSQL.',
      skills: [
        ['python', SkillRequirementType.MUST_HAVE, 2],
        ['sql', SkillRequirementType.MUST_HAVE, 2],
        ['postgresql', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['docker', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'hr@vinadata.vn',
      title: 'Frontend React / Next.js BI Dashboard Intern',
      roleCategory: 'Frontend',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'Đà Nẵng',
      allowanceText: '4.500.000 - 6.000.000 VNĐ/tháng',
      description:
        'Xây dựng giao diện biểu đồ phân tích dữ liệu trực quan bằng React, Next.js và Tailwind CSS.',
      skills: [
        ['react', SkillRequirementType.MUST_HAVE, 2],
        ['nextjs', SkillRequirementType.MUST_HAVE, 2],
        ['typescript', SkillRequirementType.MUST_HAVE, 2],
        ['tailwind-css', SkillRequirementType.MUST_HAVE, 2],
        ['figma', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'hr@techviet.vn',
      title: 'Backend Node.js / NestJS Fresher',
      roleCategory: 'Backend',
      jobType: JobType.FRESHER,
      workMode: WorkMode.HYBRID,
      location: 'TP. Thủ Đức, TP.HCM',
      allowanceText: '9.000.000 - 13.000.000 VNĐ/tháng',
      description:
        'Thiết kế API hiệu năng cao bằng NestJS, TypeScript, PostgreSQL và Redis cho nền tảng thương mại.',
      skills: [
        ['nodejs', SkillRequirementType.MUST_HAVE, 3],
        ['nestjs', SkillRequirementType.MUST_HAVE, 2],
        ['typescript', SkillRequirementType.MUST_HAVE, 2],
        ['postgresql', SkillRequirementType.MUST_HAVE, 2],
        ['redis', SkillRequirementType.NICE_TO_HAVE, 2],
        ['docker', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'careers@fincore.vn',
      title: 'Mobile Flutter Fresher (Fintech App)',
      roleCategory: 'Mobile',
      jobType: JobType.FRESHER,
      workMode: WorkMode.ONSITE,
      location: 'Quận 7, TP.HCM',
      allowanceText: '10.000.000 - 14.000.000 VNĐ/tháng',
      description:
        'Phát triển tính năng ví điện tử và thanh toán QR trên ứng dụng Flutter đa nền tảng.',
      skills: [
        ['flutter', SkillRequirementType.MUST_HAVE, 3],
        ['restful-api', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['unit-testing', SkillRequirementType.NICE_TO_HAVE, 2],
        ['agile-scrum', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'jobs@mobilecraft.io',
      title: 'Part-time UI/UX & Frontend React Intern',
      roleCategory: 'Frontend',
      jobType: JobType.PART_TIME,
      workMode: WorkMode.REMOTE,
      location: 'Remote',
      allowanceText: '3.500.000 - 5.000.000 VNĐ/tháng',
      description:
        'Thiết kế giao diện trên Figma và chuyển đổi sang component React + Tailwind CSS.',
      skills: [
        ['figma', SkillRequirementType.MUST_HAVE, 2],
        ['react', SkillRequirementType.MUST_HAVE, 2],
        ['html-css', SkillRequirementType.MUST_HAVE, 2],
        ['tailwind-css', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'talent@nexgenai.vn',
      title: 'AI Search & Recommendation Research Intern',
      roleCategory: 'Data / AI',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'TP. Thủ Đức, TP.HCM',
      allowanceText: '6.500.000 - 9.000.000 VNĐ/tháng',
      description:
        'Nghiên cứu thuật toán gợi ý, xếp hạng văn bản và triển khai thử nghiệm bằng Python FastAPI.',
      skills: [
        ['python', SkillRequirementType.MUST_HAVE, 3],
        ['fastapi', SkillRequirementType.MUST_HAVE, 2],
        ['english-reading', SkillRequirementType.MUST_HAVE, 2],
        ['problem-solving', SkillRequirementType.MUST_HAVE, 2],
        ['docker', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'hr@cloudops.vn',
      title: 'AWS Cloud Solutions Intern',
      roleCategory: 'DevOps / Cloud',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.REMOTE,
      location: 'Remote',
      allowanceText: '5.500.000 - 7.500.000 VNĐ/tháng',
      description:
        'Hỗ trợ triển khai dịch vụ trên AWS (EC2, RDS, S3), cấu hình Docker và giám sát hệ thống Linux.',
      skills: [
        ['aws', SkillRequirementType.MUST_HAVE, 2],
        ['linux', SkillRequirementType.MUST_HAVE, 2],
        ['docker', SkillRequirementType.MUST_HAVE, 2],
        ['ci-cd', SkillRequirementType.NICE_TO_HAVE, 1],
        ['english-reading', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'jobs@cybershield.vn',
      title: 'QA Manual & API Testing Intern',
      roleCategory: 'QA / Tester',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Quận 3, TP.HCM',
      allowanceText: '4.500.000 - 6.000.000 VNĐ/tháng',
      description:
        'Kiểm thử chức năng web, kiểm thử RESTful API và phối hợp cùng đội phát triển theo mô hình Scrum.',
      skills: [
        ['restful-api', SkillRequirementType.MUST_HAVE, 2],
        ['sql', SkillRequirementType.MUST_HAVE, 2],
        ['unit-testing', SkillRequirementType.MUST_HAVE, 1],
        ['teamwork', SkillRequirementType.MUST_HAVE, 2],
        ['agile-scrum', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'hr@vinadata.vn',
      title: 'Full-stack TypeScript & Python Intern',
      roleCategory: 'Full-stack',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'Đà Nẵng',
      allowanceText: '5.000.000 - 7.000.000 VNĐ/tháng',
      description:
        'Xây dựng giao diện quản trị bằng Next.js TypeScript kết nối với backend FastAPI và PostgreSQL.',
      skills: [
        ['typescript', SkillRequirementType.MUST_HAVE, 2],
        ['nextjs', SkillRequirementType.MUST_HAVE, 2],
        ['python', SkillRequirementType.MUST_HAVE, 2],
        ['fastapi', SkillRequirementType.MUST_HAVE, 2],
        ['postgresql', SkillRequirementType.MUST_HAVE, 2],
      ],
    },
    {
      companyEmail: 'careers@fincore.vn',
      title: 'Java / Spring Boot Microservices Fresher',
      roleCategory: 'Backend',
      jobType: JobType.FRESHER,
      workMode: WorkMode.ONSITE,
      location: 'Quận 7, TP.HCM',
      allowanceText: '11.000.000 - 15.000.000 VNĐ/tháng',
      description:
        'Phát triển hệ thống giao dịch tài chính chịu tải cao với Spring Boot, PostgreSQL, Redis và Docker.',
      skills: [
        ['java', SkillRequirementType.MUST_HAVE, 3],
        ['spring-boot', SkillRequirementType.MUST_HAVE, 3],
        ['postgresql', SkillRequirementType.MUST_HAVE, 2],
        ['redis', SkillRequirementType.MUST_HAVE, 2],
        ['docker', SkillRequirementType.NICE_TO_HAVE, 2],
        ['kubernetes', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'hr@techviet.vn',
      title: 'Business Analyst / Technical Communication Intern',
      roleCategory: 'Full-stack',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'TP. Thủ Đức, TP.HCM',
      allowanceText: '4.500.000 - 6.000.000 VNĐ/tháng',
      description:
        'Làm việc trực tiếp với khách hàng và đội Dev để phân tích yêu cầu, viết tài liệu đặc tả và thiết kế wireframe.',
      skills: [
        ['technical-communication', SkillRequirementType.MUST_HAVE, 2],
        ['agile-scrum', SkillRequirementType.MUST_HAVE, 2],
        ['figma', SkillRequirementType.MUST_HAVE, 2],
        ['sql', SkillRequirementType.NICE_TO_HAVE, 1],
        ['teamwork', SkillRequirementType.MUST_HAVE, 2],
      ],
    },
    {
      companyEmail: 'jobs@cybershield.vn',
      title: 'Kubernetes & Cloud Native Platform Intern',
      roleCategory: 'DevOps / Cloud',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'Quận 3, TP.HCM',
      allowanceText: '6.000.000 - 8.500.000 VNĐ/tháng',
      description:
        'Vận hành cluster Kubernetes trên AWS, tự động hóa deploy bằng GitLab CI/CD và viết script Linux.',
      skills: [
        ['kubernetes', SkillRequirementType.MUST_HAVE, 2],
        ['docker', SkillRequirementType.MUST_HAVE, 2],
        ['aws', SkillRequirementType.MUST_HAVE, 2],
        ['linux', SkillRequirementType.MUST_HAVE, 2],
        ['ci-cd', SkillRequirementType.MUST_HAVE, 2],
        ['technical-communication', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'hr@vinadata.vn',
      title: 'Backend Python Django & GraphQL Intern',
      roleCategory: 'Backend',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Đà Nẵng',
      allowanceText: '5.000.000 - 7.000.000 VNĐ/tháng',
      description:
        'Phát triển hệ thống quản trị dữ liệu khách hàng bằng Django, GraphQL và PostgreSQL.',
      skills: [
        ['python', SkillRequirementType.MUST_HAVE, 2],
        ['django', SkillRequirementType.MUST_HAVE, 2],
        ['graphql', SkillRequirementType.MUST_HAVE, 2],
        ['postgresql', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
      ],
    },
    {
      companyEmail: 'careers@fincore.vn',
      title: 'Full-stack C# .NET & Angular Intern',
      roleCategory: 'Full-stack',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Quận 7, TP.HCM',
      allowanceText: '5.500.000 - 7.500.000 VNĐ/tháng',
      description:
        'Xây dựng hệ thống cổng thông tin doanh nghiệp bằng ASP.NET Core, SQL Server và Angular TypeScript.',
      skills: [
        ['csharp', SkillRequirementType.MUST_HAVE, 2],
        ['aspnet-core', SkillRequirementType.MUST_HAVE, 2],
        ['angular', SkillRequirementType.MUST_HAVE, 2],
        ['typescript', SkillRequirementType.MUST_HAVE, 2],
        ['sql-server', SkillRequirementType.MUST_HAVE, 2],
      ],
    },
    {
      companyEmail: 'hr@techviet.vn',
      title: 'Frontend Vue.js & Nuxt Dashboard Fresher',
      roleCategory: 'Frontend',
      jobType: JobType.FRESHER,
      workMode: WorkMode.HYBRID,
      location: 'TP. Thủ Đức, TP.HCM',
      allowanceText: '9.000.000 - 12.000.000 VNĐ/tháng',
      description:
        'Phát triển giao diện quản trị bán hàng đa kênh sử dụng Vue.js 3, TypeScript và Tailwind CSS.',
      skills: [
        ['vuejs', SkillRequirementType.MUST_HAVE, 3],
        ['typescript', SkillRequirementType.MUST_HAVE, 2],
        ['tailwind-css', SkillRequirementType.MUST_HAVE, 2],
        ['restful-api', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
      ],
    },
    {
      companyEmail: 'talent@nexgenai.vn',
      title: 'Backend Golang & Redis High-Throughput Intern',
      roleCategory: 'Backend',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.REMOTE,
      location: 'Remote',
      allowanceText: '6.000.000 - 8.500.000 VNĐ/tháng',
      description:
        'Xây dựng microservice thu thập sự kiện thời gian thực bằng Golang, Redis và PostgreSQL.',
      skills: [
        ['golang', SkillRequirementType.MUST_HAVE, 2],
        ['redis', SkillRequirementType.MUST_HAVE, 2],
        ['postgresql', SkillRequirementType.MUST_HAVE, 2],
        ['docker', SkillRequirementType.MUST_HAVE, 2],
        ['english-reading', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'jobs@mobilecraft.io',
      title: 'React Native & GraphQL Mobile Intern',
      roleCategory: 'Mobile',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'Quận Bình Thạnh, TP.HCM',
      allowanceText: '5.000.000 - 7.000.000 VNĐ/tháng',
      description:
        'Phát triển ứng dụng mạng xã hội học tập cho sinh viên dùng React Native, TypeScript và GraphQL.',
      skills: [
        ['react-native', SkillRequirementType.MUST_HAVE, 2],
        ['typescript', SkillRequirementType.MUST_HAVE, 2],
        ['graphql', SkillRequirementType.MUST_HAVE, 1],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['teamwork', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'hr@cloudops.vn',
      title: 'Embedded / C++ Performance Intern',
      roleCategory: 'Backend',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Hà Nội',
      allowanceText: '6.000.000 - 8.000.000 VNĐ/tháng',
      description:
        'Lập trình xử lý dữ liệu hiệu năng cao bằng C++ trên Linux, tối ưu bộ nhớ và viết unit test.',
      skills: [
        ['cpp', SkillRequirementType.MUST_HAVE, 2],
        ['linux', SkillRequirementType.MUST_HAVE, 2],
        ['unit-testing', SkillRequirementType.MUST_HAVE, 1],
        ['problem-solving', SkillRequirementType.MUST_HAVE, 2],
        ['english-reading', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'talent@nexgenai.vn',
      title: 'Full-stack MERN (MongoDB / Express / React / Node) Intern',
      roleCategory: 'Full-stack',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Quận 1, TP.HCM',
      allowanceText: '5.000.000 - 6.500.000 VNĐ/tháng',
      description:
        'Xây dựng ứng dụng web quản lý dự án theo mô hình MERN stack với giao diện Tailwind CSS.',
      skills: [
        ['mongodb', SkillRequirementType.MUST_HAVE, 2],
        ['expressjs', SkillRequirementType.MUST_HAVE, 2],
        ['react', SkillRequirementType.MUST_HAVE, 2],
        ['nodejs', SkillRequirementType.MUST_HAVE, 2],
        ['tailwind-css', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'hr@vinadata.vn',
      title: 'QA Engineer (SQL / API / Automation) Fresher',
      roleCategory: 'QA / Tester',
      jobType: JobType.FRESHER,
      workMode: WorkMode.ONSITE,
      location: 'Đà Nẵng',
      allowanceText: '8.000.000 - 11.000.000 VNĐ/tháng',
      description:
        'Kiểm thử chất lượng dữ liệu ETL, viết script kiểm tra API và phối hợp báo cáo bug với đội Dev.',
      skills: [
        ['unit-testing', SkillRequirementType.MUST_HAVE, 2],
        ['sql', SkillRequirementType.MUST_HAVE, 2],
        ['restful-api', SkillRequirementType.MUST_HAVE, 2],
        ['technical-communication', SkillRequirementType.MUST_HAVE, 2],
        ['ci-cd', SkillRequirementType.NICE_TO_HAVE, 1],
      ],
    },
    {
      companyEmail: 'jobs@cybershield.vn',
      title: 'Frontend TypeScript & HTML/CSS Web Intern',
      roleCategory: 'Frontend',
      jobType: JobType.PART_TIME,
      workMode: WorkMode.REMOTE,
      location: 'Remote',
      allowanceText: '4.000.000 - 5.500.000 VNĐ/tháng',
      description:
        'Cắt giao diện chuẩn semantic HTML/CSS, xây dựng landing page và dashboard bằng TypeScript.',
      skills: [
        ['html-css', SkillRequirementType.MUST_HAVE, 3],
        ['typescript', SkillRequirementType.MUST_HAVE, 2],
        ['javascript', SkillRequirementType.MUST_HAVE, 2],
        ['figma', SkillRequirementType.NICE_TO_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 1],
      ],
    },
    {
      companyEmail: 'hr@techviet.vn',
      title: 'Java / MySQL Enterprise Backend Intern',
      roleCategory: 'Backend',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'TP. Thủ Đức, TP.HCM',
      allowanceText: '5.000.000 VNĐ/tháng',
      description:
        'Phát triển module quản lý kho và đơn hàng sử dụng Java Spring Boot, MySQL và Git.',
      skills: [
        ['java', SkillRequirementType.MUST_HAVE, 2],
        ['spring-boot', SkillRequirementType.MUST_HAVE, 2],
        ['mysql', SkillRequirementType.MUST_HAVE, 2],
        ['git', SkillRequirementType.MUST_HAVE, 2],
        ['teamwork', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'careers@fincore.vn',
      title: 'Site Reliability & AWS Monitoring Intern',
      roleCategory: 'DevOps / Cloud',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.HYBRID,
      location: 'Quận 7, TP.HCM',
      allowanceText: '6.000.000 - 8.000.000 VNĐ/tháng',
      description:
        'Theo dõi uptime hệ thống thanh toán trên AWS, cấu hình cảnh báo và tự động hóa kiểm tra.',
      skills: [
        ['aws', SkillRequirementType.MUST_HAVE, 2],
        ['linux', SkillRequirementType.MUST_HAVE, 2],
        ['docker', SkillRequirementType.MUST_HAVE, 2],
        ['problem-solving', SkillRequirementType.MUST_HAVE, 2],
        ['english-reading', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
    {
      companyEmail: 'jobs@mobilecraft.io',
      title: 'Cross-platform Mobile & API Integration Intern',
      roleCategory: 'Mobile',
      jobType: JobType.INTERNSHIP,
      workMode: WorkMode.ONSITE,
      location: 'Quận Bình Thạnh, TP.HCM',
      allowanceText: '5.000.000 - 6.500.000 VNĐ/tháng',
      description:
        'Phát triển ứng dụng đặt vé sự kiện trên Flutter/React Native, kết nối RESTful API và MongoDB.',
      skills: [
        ['flutter', SkillRequirementType.MUST_HAVE, 2],
        ['react-native', SkillRequirementType.NICE_TO_HAVE, 1],
        ['restful-api', SkillRequirementType.MUST_HAVE, 2],
        ['mongodb', SkillRequirementType.NICE_TO_HAVE, 1],
        ['agile-scrum', SkillRequirementType.NICE_TO_HAVE, 2],
      ],
    },
  ];

  for (const item of sampleJobs) {
    const compId = companyProfileMap.get(item.companyEmail);
    if (!compId) continue;

    const existing = await prisma.job.findFirst({
      where: { companyProfileId: compId, title: item.title },
      select: { id: true },
    });
    if (existing) continue;

    const createdJob = await prisma.job.create({
      data: {
        companyProfileId: compId,
        title: item.title,
        roleCategory: item.roleCategory,
        jobType: item.jobType,
        workMode: item.workMode,
        location: item.location,
        allowanceText: item.allowanceText,
        description: item.description,
        status: JobStatus.OPEN,
      },
    });

    for (const [slug, requirementType, minLevel] of item.skills) {
      const skillId = skillMap.get(slug);
      if (!skillId) continue;
      await prisma.jobSkill.create({
        data: { jobId: createdJob.id, skillId, requirementType, minLevel },
      });
    }
  }

  console.log(
    `Seed hoàn tất: ${SKILL_GROUPS.length} nhóm kỹ năng, ${SKILLS.length} kỹ năng chuẩn.`,
  );
}

main()
  .catch((error) => {
    console.error('Lỗi seed dữ liệu:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
