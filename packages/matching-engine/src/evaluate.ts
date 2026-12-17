import { performance } from 'node:perf_hooks';
import {
  ProficiencyLevel,
  SkillRequirementType,
  type JobSkillInput,
  type SkillNode,
  type StudentSkillInput,
} from '@repo/shared';
import { rankJobsForStudent, type MatchOptions } from './matcher.js';

const TAXONOMY: SkillNode[] = [
  { id: 'js', name: 'JavaScript', slug: 'javascript', groupId: 'lang', parentId: null },
  { id: 'ts', name: 'TypeScript', slug: 'typescript', groupId: 'lang', parentId: 'js' },
  { id: 'python', name: 'Python', slug: 'python', groupId: 'lang', parentId: null },
  { id: 'java', name: 'Java', slug: 'java', groupId: 'lang', parentId: null },
  { id: 'sql', name: 'SQL', slug: 'sql', groupId: 'lang', parentId: null },
  { id: 'react', name: 'React', slug: 'react', groupId: 'fw', parentId: 'js' },
  { id: 'nextjs', name: 'Next.js', slug: 'nextjs', groupId: 'fw', parentId: 'react' },
  { id: 'node', name: 'Node.js', slug: 'nodejs', groupId: 'fw', parentId: 'js' },
  { id: 'nestjs', name: 'NestJS', slug: 'nestjs', groupId: 'fw', parentId: 'node' },
  { id: 'express', name: 'Express.js', slug: 'expressjs', groupId: 'fw', parentId: 'node' },
  { id: 'spring', name: 'Spring Boot', slug: 'spring-boot', groupId: 'fw', parentId: 'java' },
  { id: 'fastapi', name: 'FastAPI', slug: 'fastapi', groupId: 'fw', parentId: 'python' },
  { id: 'postgres', name: 'PostgreSQL', slug: 'postgresql', groupId: 'db', parentId: 'sql' },
  { id: 'mysql', name: 'MySQL', slug: 'mysql', groupId: 'db', parentId: 'sql' },
  { id: 'docker', name: 'Docker', slug: 'docker', groupId: 'devops', parentId: null },
  { id: 'git', name: 'Git', slug: 'git', groupId: 'devops', parentId: null },
  { id: 'testing', name: 'Unit Testing', slug: 'unit-testing', groupId: 'devops', parentId: null },
];

const JOBS: Array<{ jobId: string; title: string; requirements: JobSkillInput[] }> = [
  {
    jobId: 'j-fullstack',
    title: 'Full-stack TypeScript Intern',
    requirements: [
      { skillId: 'ts', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'react', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'nestjs', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'postgres', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'docker', requirementType: SkillRequirementType.NICE_TO_HAVE, minLevel: 1 },
    ],
  },
  {
    jobId: 'j-frontend',
    title: 'Frontend React Intern',
    requirements: [
      { skillId: 'js', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'react', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'ts', requirementType: SkillRequirementType.NICE_TO_HAVE, minLevel: 2 },
      { skillId: 'git', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
    ],
  },
  {
    jobId: 'j-java',
    title: 'Backend Java Spring Boot Intern',
    requirements: [
      { skillId: 'java', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'spring', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'mysql', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'git', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
    ],
  },
  {
    jobId: 'j-ai',
    title: 'AI / Python FastAPI Intern',
    requirements: [
      { skillId: 'python', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'fastapi', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'postgres', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'docker', requirementType: SkillRequirementType.NICE_TO_HAVE, minLevel: 1 },
    ],
  },
  {
    jobId: 'j-qa',
    title: 'QA / Automation Tester Intern',
    requirements: [
      { skillId: 'testing', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'js', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'sql', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      { skillId: 'git', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 1 },
    ],
  },
];

// Ground truth relevance grade (0: không phù hợp, 1: ít, 2: khá, 3: rất phù hợp)
const STUDENTS_WITH_GROUND_TRUTH: Array<{
  id: string;
  name: string;
  skills: StudentSkillInput[];
  groundTruth: Record<string, number>;
}> = [
  {
    id: 'sv1',
    name: 'SV Full-stack (Next.js + Express + MySQL)',
    skills: [
      { skillId: 'ts', level: ProficiencyLevel.PROJECT },
      { skillId: 'nextjs', level: ProficiencyLevel.PROJECT },
      { skillId: 'express', level: ProficiencyLevel.PROJECT },
      { skillId: 'mysql', level: ProficiencyLevel.PROJECT },
      { skillId: 'git', level: ProficiencyLevel.PROJECT },
    ],
    groundTruth: {
      'j-fullstack': 3,
      'j-frontend': 3,
      'j-qa': 2,
      'j-java': 1,
      'j-ai': 0,
    },
  },
  {
    id: 'sv2',
    name: 'SV Backend Java (Java + Spring + SQL)',
    skills: [
      { skillId: 'java', level: ProficiencyLevel.PROFICIENT },
      { skillId: 'spring', level: ProficiencyLevel.PROJECT },
      { skillId: 'sql', level: ProficiencyLevel.PROJECT },
      { skillId: 'git', level: ProficiencyLevel.PROJECT },
    ],
    groundTruth: {
      'j-java': 3,
      'j-qa': 2,
      'j-fullstack': 1,
      'j-ai': 1,
      'j-frontend': 0,
    },
  },
  {
    id: 'sv3',
    name: 'SV Data/AI (Python + FastAPI + Docker)',
    skills: [
      { skillId: 'python', level: ProficiencyLevel.PROFICIENT },
      { skillId: 'fastapi', level: ProficiencyLevel.PROJECT },
      { skillId: 'sql', level: ProficiencyLevel.PROJECT },
      { skillId: 'docker', level: ProficiencyLevel.BASIC },
      { skillId: 'git', level: ProficiencyLevel.PROJECT },
    ],
    groundTruth: {
      'j-ai': 3,
      'j-qa': 2,
      'j-java': 1,
      'j-fullstack': 1,
      'j-frontend': 0,
    },
  },
  {
    id: 'sv4',
    name: 'SV QA/Tester (Unit Testing + TypeScript + PostgreSQL)',
    skills: [
      { skillId: 'testing', level: ProficiencyLevel.PROJECT },
      { skillId: 'ts', level: ProficiencyLevel.PROJECT },
      { skillId: 'postgres', level: ProficiencyLevel.PROJECT },
      { skillId: 'git', level: ProficiencyLevel.PROJECT },
    ],
    groundTruth: {
      'j-qa': 3,
      'j-frontend': 2,
      'j-fullstack': 2,
      'j-ai': 1,
      'j-java': 0,
    },
  },
];

function computePrecisionAtK(rankedJobIds: string[], gt: Record<string, number>, k: number): number {
  const topK = rankedJobIds.slice(0, k);
  const relevantCount = topK.filter((id) => (gt[id] ?? 0) >= 2).length;
  return relevantCount / k;
}

function computeNdcgAtK(rankedJobIds: string[], gt: Record<string, number>, k: number): number {
  const dcg = rankedJobIds.slice(0, k).reduce((sum, id, index) => {
    const rel = gt[id] ?? 0;
    return sum + (Math.pow(2, rel) - 1) / Math.log2(index + 2);
  }, 0);

  const idealGrades = Object.values(gt)
    .sort((a, b) => b - a)
    .slice(0, k);
  const idcg = idealGrades.reduce((sum, rel, index) => {
    return sum + (Math.pow(2, rel) - 1) / Math.log2(index + 2);
  }, 0);

  return idcg > 0 ? dcg / idcg : 0;
}

function runBenchmark(label: string, options: MatchOptions) {
  let totalP3 = 0;
  let totalNdcg3 = 0;
  const start = performance.now();

  const iterations = 100;
  for (let iter = 0; iter < iterations; iter++) {
    for (const sv of STUDENTS_WITH_GROUND_TRUTH) {
      const ranked = rankJobsForStudent(sv.skills, JOBS, TAXONOMY, options);
      if (iter === 0) {
        const ids = ranked.map((r) => r.jobId);
        totalP3 += computePrecisionAtK(ids, sv.groundTruth, 3);
        totalNdcg3 += computeNdcgAtK(ids, sv.groundTruth, 3);
      }
    }
  }

  const elapsedMs = performance.now() - start;
  const avgLatencyPerQueryMs = elapsedMs / (iterations * STUDENTS_WITH_GROUND_TRUTH.length);

  return {
    label,
    precisionAt3: ((totalP3 / STUDENTS_WITH_GROUND_TRUTH.length) * 100).toFixed(1) + '%',
    ndcgAt3: (totalNdcg3 / STUDENTS_WITH_GROUND_TRUTH.length).toFixed(3),
    avgLatencyMs: avgLatencyPerQueryMs.toFixed(4) + ' ms',
  };
}

const results = [
  runBenchmark('1. Baseline (Không trọng số, Không Taxonomy, Không Level)', {
    mustHaveWeight: 1.0,
    niceToHaveWeight: 1.0,
    enableTaxonomy: false,
    enableLevelWeighting: false,
  }),
  runBenchmark('2. Weighted + Level (Không Taxonomy)', {
    mustHaveWeight: 2.0,
    niceToHaveWeight: 1.0,
    enableTaxonomy: false,
    enableLevelWeighting: true,
  }),
  runBenchmark('3. Đề xuất (Weighted + Level + Taxonomy)', {
    mustHaveWeight: 2.0,
    niceToHaveWeight: 1.0,
    enableTaxonomy: true,
    enableLevelWeighting: true,
  }),
];

console.log('\n=== KẾT QUẢ THỰC NGHIỆM ĐỐI CHỨNG THUẬT TOÁN KHỚP KỸ NĂNG ===');
console.table(results);
