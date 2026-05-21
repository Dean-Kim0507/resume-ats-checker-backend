import { ATSScoreResult } from '../output/IAIServicePort';

export interface GetATSScoreInput {
  sessionId: string;
  jobPosting: string;
  companyName: string;
  jobTitle: string;
}

export interface IGetATSScoreUseCase {
  execute(input: GetATSScoreInput): Promise<ATSScoreResult>;
}
