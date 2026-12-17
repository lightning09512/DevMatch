import { describe, expect, it } from 'vitest';
import {
  ProficiencyLevel,
  SkillRequirementType,
  type JobSkillInput,
  type SkillNode,
  type StudentSkillInput,
} from '@repo/shared';
import {
  evaluateSkillMatch,
  rankJobsForStudent,
  rankStudentsForJob,
} from './matcher.js';

const TAXONOMY: SkillNode[] = [
  { id: 'js', name: 'JavaScript', slug: 'javascript', groupId: 'lang', parentId: null },
  { id: 'ts', name: 'TypeScript', slug: 'typescript', groupId: 'lang', parentId: 'js' },
  { id: 'react', name: 'React', slug: 'react', groupId: 'fw', parentId: 'js' },
  { id: 'nextjs', name: 'Next.js', slug: 'nextjs', groupId: 'fw', parentId: 'react' },
  { id: 'node', name: 'Node.js', slug: 'nodejs', groupId: 'fw', parentId: 'js' },
  { id: 'nestjs', name: 'NestJS', slug: 'nestjs', groupId: 'fw', parentId: 'node' },
  { id: 'express', name: 'Express.js', slug: 'expressjs', groupId: 'fw', parentId: 'node' },
  { id: 'sql', name: 'SQL', slug: 'sql', groupId: 'lang', parentId: null },
  { id: 'postgres', name: 'PostgreSQL', slug: 'postgresql', groupId: 'db', parentId: 'sql' },
  { id: 'mysql', name: 'MySQL', slug: 'mysql', groupId: 'db', parentId: 'sql' },
  { id: 'docker', name: 'Docker', slug: 'docker', groupId: 'devops', parentId: null },
  { id: 'git', name: 'Git', slug: 'git', groupId: 'devops', parentId: null },
];

describe('evaluateSkillMatch', () => {
  it('đạt 100 điểm khi sinh viên đáp ứng đủ mọi kỹ năng và đạt mức độ yêu cầu', () => {
    const studentSkills: StudentSkillInput[] = [
      { skillId: 'ts', level: ProficiencyLevel.PROFICIENT },
      { skillId: 'react', level: ProficiencyLevel.PROJECT },
      { skillId: 'docker', level: ProficiencyLevel.BASIC },
    ];

    const jobRequirements: JobSkillInput[] = [
      {
        skillId: 'ts',
        requirementType: SkillRequirementType.MUST_HAVE,
        minLevel: ProficiencyLevel.PROJECT,
      },
      {
        skillId: 'react',
        requirementType: SkillRequirementType.MUST_HAVE,
        minLevel: ProficiencyLevel.PROJECT,
      },
      {
        skillId: 'docker',
        requirementType: SkillRequirementType.NICE_TO_HAVE,
        minLevel: ProficiencyLevel.BASIC,
      },
    ];

    const result = evaluateSkillMatch(studentSkills, jobRequirements, TAXONOMY);

    expect(result.totalScore).toBe(100);
    expect(result.mustHaveCoverage).toBe(100);
    expect(result.matchedMustHave).toHaveLength(2);
    expect(result.missingMustHave).toHaveLength(0);
    expect(result.matchedNiceToHave).toHaveLength(1);
    expect(result.missingNiceToHave).toHaveLength(0);
    expect(result.partialMatches).toHaveLength(0);
  });

  it('tính điểm giảm theo tỷ lệ mức độ khi sinh viên có kỹ năng nhưng level thấp hơn yêu cầu', () => {
    const studentSkills: StudentSkillInput[] = [
      { skillId: 'ts', level: ProficiencyLevel.BASIC }, // level 1 vs yêu cầu 2 => 0.5
    ];

    const jobRequirements: JobSkillInput[] = [
      {
        skillId: 'ts',
        requirementType: SkillRequirementType.MUST_HAVE,
        minLevel: ProficiencyLevel.PROJECT, // 2
      },
    ];

    const result = evaluateSkillMatch(studentSkills, jobRequirements, TAXONOMY);

    expect(result.totalScore).toBe(50);
    expect(result.mustHaveCoverage).toBe(50);
    expect(result.partialMatches).toHaveLength(1);
    expect(result.partialMatches[0]?.category).toBe('LEVEL_PARTIAL');
  });

  it('xử lý khớp phân cấp Taxonomy: kỹ năng con đáp ứng kỹ năng cha', () => {
    // Sinh viên biết TypeScript (con của JavaScript), job yêu cầu JavaScript
    const studentSkills: StudentSkillInput[] = [
      { skillId: 'ts', level: ProficiencyLevel.PROJECT },
    ];
    const jobRequirements: JobSkillInput[] = [
      {
        skillId: 'js',
        requirementType: SkillRequirementType.MUST_HAVE,
        minLevel: ProficiencyLevel.PROJECT,
      },
    ];

    const result = evaluateSkillMatch(studentSkills, jobRequirements, TAXONOMY);

    expect(result.totalScore).toBe(70); // childMatchesParentFactor = 0.7
    expect(result.partialMatches[0]?.category).toBe('TAXONOMY_PARTIAL');
    expect(result.partialMatches[0]?.matchedViaSkillId).toBe('ts');
    expect(result.partialMatches[0]?.matchedViaSkillName).toBe('TypeScript');
  });

  it('xử lý khớp phân cấp Taxonomy: kỹ năng cha đáp ứng kỹ năng con và kỹ năng anh em', () => {
    // Sinh viên biết SQL (cha) và Express.js (anh em của NestJS)
    const studentSkills: StudentSkillInput[] = [
      { skillId: 'sql', level: ProficiencyLevel.PROJECT },
      { skillId: 'express', level: ProficiencyLevel.PROJECT },
    ];
    const jobRequirements: JobSkillInput[] = [
      {
        skillId: 'postgres', // con của SQL -> factor 0.5
        requirementType: SkillRequirementType.MUST_HAVE,
        minLevel: ProficiencyLevel.PROJECT,
      },
      {
        skillId: 'nestjs', // anh em của Express.js -> factor 0.45
        requirementType: SkillRequirementType.MUST_HAVE,
        minLevel: ProficiencyLevel.PROJECT,
      },
    ];

    const result = evaluateSkillMatch(studentSkills, jobRequirements, TAXONOMY);

    // (0.5 * 2 + 0.45 * 2) / (2 + 2) = 1.9 / 4 = 47.5%
    expect(result.totalScore).toBe(47.5);
    expect(result.partialMatches).toHaveLength(2);
  });

  it('phân biệt rõ trọng số MUST_HAVE (2.0) và NICE_TO_HAVE (1.0)', () => {
    // Sinh viên chỉ có 1 kỹ năng: trường hợp A là MUST_HAVE, trường hợp B là NICE_TO_HAVE
    const jobRequirements: JobSkillInput[] = [
      {
        skillId: 'ts',
        requirementType: SkillRequirementType.MUST_HAVE,
        minLevel: ProficiencyLevel.PROJECT,
      },
      {
        skillId: 'docker',
        requirementType: SkillRequirementType.NICE_TO_HAVE,
        minLevel: ProficiencyLevel.PROJECT,
      },
    ];

    const onlyMustHave = evaluateSkillMatch(
      [{ skillId: 'ts', level: ProficiencyLevel.PROJECT }],
      jobRequirements,
      TAXONOMY,
    );
    const onlyNiceToHave = evaluateSkillMatch(
      [{ skillId: 'docker', level: ProficiencyLevel.PROJECT }],
      jobRequirements,
      TAXONOMY,
    );

    // 2 / (2 + 1) = 66.7% vs 1 / (2 + 1) = 33.3%
    expect(onlyMustHave.totalScore).toBe(66.7);
    expect(onlyMustHave.mustHaveCoverage).toBe(100);
    expect(onlyNiceToHave.totalScore).toBe(33.3);
    expect(onlyNiceToHave.mustHaveCoverage).toBe(0);
    expect(onlyNiceToHave.missingMustHave).toHaveLength(1);
  });

  it('sắp xếp details ưu tiên MUST_HAVE và kỹ năng MISSING lên đầu để làm lộ trình bù đắp', () => {
    const studentSkills: StudentSkillInput[] = [
      { skillId: 'git', level: ProficiencyLevel.PROJECT },
    ];
    const jobRequirements: JobSkillInput[] = [
      {
        skillId: 'docker',
        requirementType: SkillRequirementType.NICE_TO_HAVE,
        minLevel: ProficiencyLevel.BASIC,
      },
      {
        skillId: 'git',
        requirementType: SkillRequirementType.MUST_HAVE,
        minLevel: ProficiencyLevel.PROJECT,
      },
      {
        skillId: 'ts',
        requirementType: SkillRequirementType.MUST_HAVE,
        minLevel: ProficiencyLevel.PROJECT,
      },
    ];

    const result = evaluateSkillMatch(studentSkills, jobRequirements, TAXONOMY);

    expect(result.details.map((d) => d.skillId)).toEqual(['ts', 'git', 'docker']);
  });

  it('trả về 0 điểm an toàn khi job chưa có yêu cầu kỹ năng hoặc sinh viên chưa có kỹ năng', () => {
    const emptyJob = evaluateSkillMatch(
      [{ skillId: 'ts', level: ProficiencyLevel.PROJECT }],
      [],
      TAXONOMY,
    );
    expect(emptyJob.totalScore).toBe(0);
    expect(emptyJob.details).toHaveLength(0);

    const emptyStudent = evaluateSkillMatch(
      [],
      [
        {
          skillId: 'ts',
          requirementType: SkillRequirementType.MUST_HAVE,
          minLevel: ProficiencyLevel.PROJECT,
        },
      ],
      TAXONOMY,
    );
    expect(emptyStudent.totalScore).toBe(0);
    expect(emptyStudent.missingMustHave).toHaveLength(1);
  });
});

describe('rankJobsForStudent & rankStudentsForJob', () => {
  it('xếp hạng đúng thứ tự tin tuyển dụng và ứng viên theo điểm phù hợp', () => {
    const studentSkills: StudentSkillInput[] = [
      { skillId: 'ts', level: ProficiencyLevel.PROJECT },
      { skillId: 'react', level: ProficiencyLevel.PROJECT },
    ];

    const rankedJobs = rankJobsForStudent(
      studentSkills,
      [
        {
          jobId: 'job-backend-docker',
          requirements: [
            { skillId: 'docker', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
            { skillId: 'postgres', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          ],
        },
        {
          jobId: 'job-frontend-ts',
          requirements: [
            { skillId: 'ts', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
            { skillId: 'react', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
          ],
        },
      ],
      TAXONOMY,
    );

    expect(rankedJobs[0]?.jobId).toBe('job-frontend-ts');
    expect(rankedJobs[0]?.match.totalScore).toBe(100);
    expect(rankedJobs[1]?.jobId).toBe('job-backend-docker');
    expect(rankedJobs[1]?.match.totalScore).toBe(0);

    const rankedStudents = rankStudentsForJob(
      [
        { skillId: 'ts', requirementType: SkillRequirementType.MUST_HAVE, minLevel: 2 },
      ],
      [
        { studentId: 'sv-none', skills: [{ skillId: 'docker', level: 3 }] },
        { studentId: 'sv-exact', skills: [{ skillId: 'ts', level: 2 }] },
      ],
      TAXONOMY,
    );

    expect(rankedStudents[0]?.studentId).toBe('sv-exact');
    expect(rankedStudents[1]?.studentId).toBe('sv-none');
  });
});
