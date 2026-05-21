import { injectable, inject } from 'tsyringe';
import { v4 as uuidv4 } from 'uuid';
import {
  IUploadBaseFilesUseCase,
  UploadBaseFilesInput,
  UploadBaseFilesOutput,
} from '../../domain/ports/input/IUploadBaseFilesUseCase';
import { IStoragePort } from '../../domain/ports/output/IStoragePort';
import { IDocumentParserPort } from '../../domain/ports/output/IDocumentParserPort';
import { TOKENS } from '../../infrastructure/config/tokens';

@injectable()
export class UploadBaseFilesUseCase implements IUploadBaseFilesUseCase {
  constructor(
    @inject(TOKENS.StoragePort) private readonly storage: IStoragePort,
    @inject(TOKENS.DocumentParserPort) private readonly documentParser: IDocumentParserPort,
  ) {}

  async execute(input: UploadBaseFilesInput): Promise<UploadBaseFilesOutput> {
    const sessionId = uuidv4();

    const [resumeText, coverLetterText] = await Promise.all([
      this.documentParser.extractText(input.resumeBuffer, input.resumeMimeType),
      this.documentParser.extractText(input.coverLetterBuffer, input.coverLetterMimeType),
    ]);

    await Promise.all([
      this.storage.upload(`sessions/${sessionId}/resume.txt`, resumeText, 'text/plain'),
      this.storage.upload(`sessions/${sessionId}/cover_letter.txt`, coverLetterText, 'text/plain'),
    ]);

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    return { sessionId, expiresAt };
  }
}
