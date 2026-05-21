import { injectable, inject } from 'tsyringe';
import {
  IGetATSScoreUseCase,
  GetATSScoreInput,
} from '../../domain/ports/input/IGetATSScoreUseCase';
import { ATSScoreResult } from '../../domain/ports/output/IAIServicePort';
import { IStoragePort } from '../../domain/ports/output/IStoragePort';
import { IAIServicePort } from '../../domain/ports/output/IAIServicePort';
import { TOKENS } from '../../infrastructure/config/tokens';

@injectable()
export class GetATSScoreUseCase implements IGetATSScoreUseCase {
  constructor(
    @inject(TOKENS.StoragePort) private readonly storage: IStoragePort,
    @inject(TOKENS.AIServicePort) private readonly aiService: IAIServicePort,
  ) {}

  async execute(input: GetATSScoreInput): Promise<ATSScoreResult> {
    const companySlug = input.companyName.replace(/\s+/g, '_');
    const titleSlug = input.jobTitle.replace(/\s+/g, '_');
    const folderKey = `outputs/${input.sessionId}/${companySlug}_${titleSlug}`;

    const [baseResumeText, tailoredResumeText] = await Promise.all([
      this.storage.download(`sessions/${input.sessionId}/resume.txt`),
      this.storage.download(`${folderKey}/tailored_resume.txt`),
    ]);

    return this.aiService.scoreResume({
      baseResumeText,
      tailoredResumeText,
      jobPosting: {
        company: input.companyName,
        title: input.jobTitle,
        description: input.jobPosting,
      },
    });
  }
}
