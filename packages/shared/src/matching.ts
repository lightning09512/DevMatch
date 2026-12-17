import type { ProficiencyLevel, SkillRequirementType } from './enums.js';

export interface SkillNode {
  id: string;
  name: string;
  slug: string;
  groupId: string;
  parentId: string | null;
}

export interface StudentSkillInput {
  skillId: string;
  level: ProficiencyLevel;
}

export interface JobSkillInput {
  skillId: string;
  requirementType: SkillRequirementType;
  minLevel: ProficiencyLevel;
}

export type MatchCategory = 'EXACT' | 'LEVEL_PARTIAL' | 'TAXONOMY_PARTIAL' | 'MISSING';

export interface SkillMatchDetail {
  skillId: string;
  skillName: string;
  requirementType: SkillRequirementType;
  requiredLevel: ProficiencyLevel;
  studentLevel: ProficiencyLevel | null;
  matchedViaSkillId: string | null;
  matchedViaSkillName: string | null;
  category: MatchCategory;
  earnedWeight: number;
  maxWeight: number;
}

export interface MatchResult {
  totalScore: number; // 0..100
  mustHaveCoverage: number; // 0..100
  matchedMustHave: SkillMatchDetail[];
  missingMustHave: SkillMatchDetail[];
  matchedNiceToHave: SkillMatchDetail[];
  missingNiceToHave: SkillMatchDetail[];
  partialMatches: SkillMatchDetail[];
  details: SkillMatchDetail[];
}
