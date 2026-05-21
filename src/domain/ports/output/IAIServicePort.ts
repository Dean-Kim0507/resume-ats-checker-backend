import { JobPosting } from '../../entities/JobPosting';

export interface TailoredContent {
  tailoredResume: string;
  tailoredCoverLetter: string;
}

export interface TailorResumeParams {
  resumeText: string;
  coverLetterText: string;
  jobPosting: JobPosting;
}

export type KeywordWeight = 'CRITICAL' | 'IMPORTANT' | 'SUPPORTING';

export interface ATSKeyword {
  keyword: string;
  matched: boolean;
  weight: KeywordWeight;
}

export interface ATSScoreResult {
  baseScore: number;
  tailoredScore: number;
  keywords: ATSKeyword[];
}

export interface ScoreResumeParams {
  baseResumeText: string;
  tailoredResumeText: string;
  jobPosting: JobPosting;
}

export interface IAIServicePort {
  tailorResume(params: TailorResumeParams): Promise<TailoredContent>;
  scoreResume(params: ScoreResumeParams): Promise<ATSScoreResult>;
}
