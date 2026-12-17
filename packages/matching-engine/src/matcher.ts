import {
  SkillRequirementType,
  type JobSkillInput,
  type MatchCategory,
  type MatchResult,
  type ProficiencyLevel,
  type SkillMatchDetail,
  type SkillNode,
  type StudentSkillInput,
} from '@repo/shared';

export interface MatchOptions {
  /** Trọng số cho kỹ năng bắt buộc (mặc định: 2.0) */
  mustHaveWeight?: number;
  /** Trọng số cho kỹ năng ưu tiên (mặc định: 1.0) */
  niceToHaveWeight?: number;
  /** Hệ số khi sinh viên có kỹ năng con của kỹ năng yêu cầu (mặc định: 0.7) */
  childMatchesParentFactor?: number;
  /** Hệ số khi sinh viên có kỹ năng cha của kỹ năng yêu cầu (mặc định: 0.5) */
  parentMatchesChildFactor?: number;
  /** Hệ số khi sinh viên có kỹ năng anh em cùng parentId (mặc định: 0.45) */
  siblingMatchFactor?: number;
  /** Có xét quan hệ phân cấp Taxonomy hay không (mặc định: true) */
  enableTaxonomy?: boolean;
  /** Có xét tỷ lệ mức độ thành thạo hay không (mặc định: true) */
  enableLevelWeighting?: boolean;
}

const DEFAULT_OPTIONS: Required<MatchOptions> = {
  mustHaveWeight: 2.0,
  niceToHaveWeight: 1.0,
  childMatchesParentFactor: 0.7,
  parentMatchesChildFactor: 0.5,
  siblingMatchFactor: 0.45,
  enableTaxonomy: true,
  enableLevelWeighting: true,
};

function roundToOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

function computeLevelFactor(
  studentLevel: ProficiencyLevel,
  requiredLevel: ProficiencyLevel,
  enableLevelWeighting: boolean,
): number {
  if (!enableLevelWeighting || studentLevel >= requiredLevel) {
    return 1.0;
  }
  return studentLevel / requiredLevel;
}

interface TaxonomyCandidate {
  skill: StudentSkillInput;
  skillName: string;
  factor: number;
}

function findBestTaxonomyCandidate(
  requiredSkill: SkillNode,
  studentSkillMap: Map<string, StudentSkillInput>,
  taxonomyMap: Map<string, SkillNode>,
  options: Required<MatchOptions>,
): TaxonomyCandidate | null {
  let best: TaxonomyCandidate | null = null;

  for (const studentSkill of studentSkillMap.values()) {
    const candidateNode = taxonomyMap.get(studentSkill.skillId);
    if (!candidateNode || candidateNode.id === requiredSkill.id) {
      continue;
    }

    let relationFactor = 0;

    // Case 1: Sinh viên có kỹ năng con của kỹ năng yêu cầu (vd: có TypeScript, job cần JavaScript)
    if (candidateNode.parentId === requiredSkill.id) {
      relationFactor = options.childMatchesParentFactor;
    }
    // Case 2: Sinh viên có kỹ năng cha của kỹ năng yêu cầu (vd: có SQL, job cần PostgreSQL)
    else if (requiredSkill.parentId !== null && candidateNode.id === requiredSkill.parentId) {
      relationFactor = options.parentMatchesChildFactor;
    }
    // Case 3: Sinh viên có kỹ năng anh em cùng parentId (vd: có MySQL, job cần PostgreSQL)
    else if (
      requiredSkill.parentId !== null &&
      candidateNode.parentId !== null &&
      candidateNode.parentId === requiredSkill.parentId
    ) {
      relationFactor = options.siblingMatchFactor;
    }

    if (relationFactor <= 0) {
      continue;
    }

    if (!best || relationFactor > best.factor || (relationFactor === best.factor && studentSkill.level > best.skill.level)) {
      best = {
        skill: studentSkill,
        skillName: candidateNode.name,
        factor: relationFactor,
      };
    }
  }

  return best;
}

/**
 * Tính điểm tương thích có trọng số và giải thích chi tiết (Explainable Skill Matching)
 * giữa hồ sơ kỹ năng của sinh viên và yêu cầu của tin tuyển dụng.
 */
export function evaluateSkillMatch(
  studentSkills: readonly StudentSkillInput[],
  jobRequirements: readonly JobSkillInput[],
  skillTaxonomy: readonly SkillNode[],
  rawOptions: MatchOptions = {},
): MatchResult {
  const options: Required<MatchOptions> = { ...DEFAULT_OPTIONS, ...rawOptions };

  if (jobRequirements.length === 0) {
    return {
      totalScore: 0,
      mustHaveCoverage: 100,
      matchedMustHave: [],
      missingMustHave: [],
      matchedNiceToHave: [],
      missingNiceToHave: [],
      partialMatches: [],
      details: [],
    };
  }

  const taxonomyMap = new Map<string, SkillNode>();
  for (const node of skillTaxonomy) {
    taxonomyMap.set(node.id, node);
  }

  const studentSkillMap = new Map<string, StudentSkillInput>();
  for (const skill of studentSkills) {
    const existing = studentSkillMap.get(skill.skillId);
    if (!existing || skill.level > existing.level) {
      studentSkillMap.set(skill.skillId, skill);
    }
  }

  const details: SkillMatchDetail[] = [];
  let totalMaxWeight = 0;
  let totalEarnedWeight = 0;
  let mustHaveMaxWeight = 0;
  let mustHaveEarnedWeight = 0;

  for (const req of jobRequirements) {
    const skillNode = taxonomyMap.get(req.skillId);
    const skillName = skillNode?.name ?? req.skillId;
    const maxWeight =
      req.requirementType === SkillRequirementType.MUST_HAVE
        ? options.mustHaveWeight
        : options.niceToHaveWeight;

    const directMatch = studentSkillMap.get(req.skillId);
    let category: MatchCategory = 'MISSING';
    let earnedWeight = 0;
    let studentLevel: ProficiencyLevel | null = null;
    let matchedViaSkillId: string | null = null;
    let matchedViaSkillName: string | null = null;

    if (directMatch) {
      studentLevel = directMatch.level;
      const levelFactor = computeLevelFactor(
        directMatch.level,
        req.minLevel,
        options.enableLevelWeighting,
      );
      earnedWeight = maxWeight * levelFactor;
      category = levelFactor === 1.0 ? 'EXACT' : 'LEVEL_PARTIAL';
    } else if (options.enableTaxonomy && skillNode) {
      const candidate = findBestTaxonomyCandidate(
        skillNode,
        studentSkillMap,
        taxonomyMap,
        options,
      );
      if (candidate) {
        studentLevel = candidate.skill.level;
        const levelFactor = computeLevelFactor(
          candidate.skill.level,
          req.minLevel,
          options.enableLevelWeighting,
        );
        earnedWeight = maxWeight * candidate.factor * levelFactor;
        category = 'TAXONOMY_PARTIAL';
        matchedViaSkillId = candidate.skill.skillId;
        matchedViaSkillName = candidate.skillName;
      }
    }

    totalMaxWeight += maxWeight;
    totalEarnedWeight += earnedWeight;

    if (req.requirementType === SkillRequirementType.MUST_HAVE) {
      mustHaveMaxWeight += maxWeight;
      mustHaveEarnedWeight += earnedWeight;
    }

    details.push({
      skillId: req.skillId,
      skillName,
      requirementType: req.requirementType,
      requiredLevel: req.minLevel,
      studentLevel,
      matchedViaSkillId,
      matchedViaSkillName,
      category,
      earnedWeight: roundToOneDecimal(earnedWeight),
      maxWeight,
    });
  }

  // Sắp xếp ưu tiên MUST_HAVE trước, trong cùng nhóm ưu tiên MISSING lên đầu để làm lộ trình bù đắp
  const categoryOrder: Record<MatchCategory, number> = {
    MISSING: 0,
    TAXONOMY_PARTIAL: 1,
    LEVEL_PARTIAL: 2,
    EXACT: 3,
  };

  details.sort((a, b) => {
    if (a.requirementType !== b.requirementType) {
      return a.requirementType === SkillRequirementType.MUST_HAVE ? -1 : 1;
    }
    return categoryOrder[a.category] - categoryOrder[b.category];
  });

  const matchedMustHave = details.filter(
    (d) =>
      d.requirementType === SkillRequirementType.MUST_HAVE &&
      d.category !== 'MISSING',
  );
  const missingMustHave = details.filter(
    (d) =>
      d.requirementType === SkillRequirementType.MUST_HAVE &&
      d.category === 'MISSING',
  );
  const matchedNiceToHave = details.filter(
    (d) =>
      d.requirementType === SkillRequirementType.NICE_TO_HAVE &&
      d.category !== 'MISSING',
  );
  const missingNiceToHave = details.filter(
    (d) =>
      d.requirementType === SkillRequirementType.NICE_TO_HAVE &&
      d.category === 'MISSING',
  );
  const partialMatches = details.filter(
    (d) => d.category === 'LEVEL_PARTIAL' || d.category === 'TAXONOMY_PARTIAL',
  );

  const totalScore =
    totalMaxWeight > 0
      ? roundToOneDecimal((totalEarnedWeight / totalMaxWeight) * 100)
      : 0;

  const mustHaveCoverage =
    mustHaveMaxWeight > 0
      ? roundToOneDecimal((mustHaveEarnedWeight / mustHaveMaxWeight) * 100)
      : 100;

  return {
    totalScore,
    mustHaveCoverage,
    matchedMustHave,
    missingMustHave,
    matchedNiceToHave,
    missingNiceToHave,
    partialMatches,
    details,
  };
}

export interface JobWithRequirements<TJobId extends string = string> {
  jobId: TJobId;
  requirements: readonly JobSkillInput[];
}

export interface RankedJobMatch<TJobId extends string = string> {
  jobId: TJobId;
  match: MatchResult;
}

/**
 * Xếp hạng danh sách tin tuyển dụng cho một sinh viên theo totalScore giảm dần,
 * tie-break bằng mustHaveCoverage giảm dần.
 */
export function rankJobsForStudent<TJobId extends string>(
  studentSkills: readonly StudentSkillInput[],
  jobs: readonly JobWithRequirements<TJobId>[],
  skillTaxonomy: readonly SkillNode[],
  options?: MatchOptions,
): RankedJobMatch<TJobId>[] {
  return jobs
    .map((job) => ({
      jobId: job.jobId,
      match: evaluateSkillMatch(
        studentSkills,
        job.requirements,
        skillTaxonomy,
        options,
      ),
    }))
    .sort((a, b) => {
      if (b.match.totalScore !== a.match.totalScore) {
        return b.match.totalScore - a.match.totalScore;
      }
      return b.match.mustHaveCoverage - a.match.mustHaveCoverage;
    });
}

export interface StudentWithSkills<TStudentId extends string = string> {
  studentId: TStudentId;
  skills: readonly StudentSkillInput[];
}

export interface RankedStudentMatch<TStudentId extends string = string> {
  studentId: TStudentId;
  match: MatchResult;
}

/**
 * Xếp hạng danh sách sinh viên cho một tin tuyển dụng theo totalScore giảm dần,
 * tie-break bằng mustHaveCoverage giảm dần.
 */
export function rankStudentsForJob<TStudentId extends string>(
  jobRequirements: readonly JobSkillInput[],
  students: readonly StudentWithSkills<TStudentId>[],
  skillTaxonomy: readonly SkillNode[],
  options?: MatchOptions,
): RankedStudentMatch<TStudentId>[] {
  return students
    .map((student) => ({
      studentId: student.studentId,
      match: evaluateSkillMatch(
        student.skills,
        jobRequirements,
        skillTaxonomy,
        options,
      ),
    }))
    .sort((a, b) => {
      if (b.match.totalScore !== a.match.totalScore) {
        return b.match.totalScore - a.match.totalScore;
      }
      return b.match.mustHaveCoverage - a.match.mustHaveCoverage;
    });
}
