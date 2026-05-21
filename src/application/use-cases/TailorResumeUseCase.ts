import { injectable, inject } from 'tsyringe';
import {
  ITailorResumeUseCase,
  TailorResumeInput,
} from '../../domain/ports/input/ITailorResumeUseCase';
import { TailoredApplication } from '../../domain/entities/TailoredApplication';
import { IStoragePort } from '../../domain/ports/output/IStoragePort';
import { IAIServicePort } from '../../domain/ports/output/IAIServicePort';
import { IDocumentGeneratorPort } from '../../domain/ports/output/IDocumentGeneratorPort';
import { TOKENS } from '../../infrastructure/config/tokens';

const PRESIGNED_URL_TTL_SECONDS = 300; // 5 minutes

@injectable()
export class TailorResumeUseCase implements ITailorResumeUseCase {
  constructor(
    @inject(TOKENS.StoragePort) private readonly storage: IStoragePort,
    @inject(TOKENS.AIServicePort) private readonly aiService: IAIServicePort,
    @inject(TOKENS.DocumentGeneratorPort) private readonly documentGenerator: IDocumentGeneratorPort,
  ) {}

  async execute(input: TailorResumeInput): Promise<TailoredApplication> {
    const [resumeText, coverLetterText] = await Promise.all([
      this.storage.download(`sessions/${input.sessionId}/resume.txt`),
      this.storage.download(`sessions/${input.sessionId}/cover_letter.txt`),
    ]);

    const tailored = await this.aiService.tailorResume({
      resumeText,
      coverLetterText,
      jobPosting: {
        company: input.companyName,
        title: input.jobTitle,
        description: input.jobPosting,
      },
    });

    const companySlug = input.companyName.replace(/\s+/g, '_');
    const titleSlug = input.jobTitle.replace(/\s+/g, '_');
    const folderKey = `outputs/${input.sessionId}/${companySlug}_${titleSlug}`;

    const [resumeDocx, coverLetterDocx] = await Promise.all([
      this.documentGenerator.generateDocx(tailored.tailoredResume),
      this.documentGenerator.generateDocx(tailored.tailoredCoverLetter),
    ]);

    const resumeKey = `${folderKey}/Dean_Kim_Resume_${companySlug}.docx`;
    const coverLetterKey = `${folderKey}/Dean_Kim_CoverLetter_${companySlug}.docx`;
    const tailoredResumeTextKey = `${folderKey}/tailored_resume.txt`;

    const docxContentType =
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

    await Promise.all([
      this.storage.upload(resumeKey, resumeDocx, docxContentType),
      this.storage.upload(coverLetterKey, coverLetterDocx, docxContentType),
      this.storage.upload(tailoredResumeTextKey, tailored.tailoredResume, 'text/plain'),
    ]);

    const urlExpiresAt = new Date(
      Date.now() + PRESIGNED_URL_TTL_SECONDS * 1000,
    ).toISOString();

    const [resumeDownloadUrl, coverLetterDownloadUrl] = await Promise.all([
      this.storage.createPresignedUrl(resumeKey, PRESIGNED_URL_TTL_SECONDS),
      this.storage.createPresignedUrl(coverLetterKey, PRESIGNED_URL_TTL_SECONDS),
    ]);

    return {
      tailoredResume: tailored.tailoredResume,
      tailoredCoverLetter: tailored.tailoredCoverLetter,
      resumeDownloadUrl,
      coverLetterDownloadUrl,
      urlExpiresAt,
    };
  }
}
