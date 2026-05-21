import { TailoredApplication } from '../../entities/TailoredApplication';

export interface TailorResumeInput {
  sessionId: string;
  jobPosting: string;
  companyName: string;
  jobTitle: string;
}

export interface ITailorResumeUseCase {
  execute(input: TailorResumeInput): Promise<TailoredApplication>;
}
