import { container } from 'tsyringe';
import { Env } from './env';
import { TOKENS } from './tokens';
import { S3StorageAdapter } from '../adapters/secondary/storage/S3StorageAdapter';
import { GeminiAIAdapter } from '../adapters/secondary/ai/GeminiAIAdapter';
import { DocumentParserAdapter } from '../adapters/secondary/document/DocumentParserAdapter';
import { DocxGeneratorAdapter } from '../adapters/secondary/document/DocxGeneratorAdapter';
import { UploadBaseFilesUseCase } from '../../application/use-cases/UploadBaseFilesUseCase';
import { TailorResumeUseCase } from '../../application/use-cases/TailorResumeUseCase';
import { GetATSScoreUseCase } from '../../application/use-cases/GetATSScoreUseCase';
import { IUploadBaseFilesUseCase } from '../../domain/ports/input/IUploadBaseFilesUseCase';
import { ITailorResumeUseCase } from '../../domain/ports/input/ITailorResumeUseCase';
import { IGetATSScoreUseCase } from '../../domain/ports/input/IGetATSScoreUseCase';

export interface Container {
  uploadBaseFilesUseCase: IUploadBaseFilesUseCase;
  tailorResumeUseCase: ITailorResumeUseCase;
  getATSScoreUseCase: IGetATSScoreUseCase;
}

export function configureContainer(env: Env): void {
  container.register(TOKENS.S3Config, {
    useValue: {
      region: env.AWS_REGION,
      accessKeyId: env.AWS_ACCESS_KEY_ID,
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
      bucketName: env.S3_BUCKET_NAME,
    },
  });

  container.register(TOKENS.GeminiConfig, {
    useValue: { geminiApiKey: env.GEMINI_API_KEY },
  });

  container.registerSingleton(TOKENS.StoragePort, S3StorageAdapter);
  container.registerSingleton(TOKENS.AIServicePort, GeminiAIAdapter);
  container.registerSingleton(TOKENS.DocumentParserPort, DocumentParserAdapter);
  container.registerSingleton(TOKENS.DocumentGeneratorPort, DocxGeneratorAdapter);
}

export function resolveContainer(): Container {
  return {
    uploadBaseFilesUseCase: container.resolve(UploadBaseFilesUseCase),
    tailorResumeUseCase: container.resolve(TailorResumeUseCase),
    getATSScoreUseCase: container.resolve(GetATSScoreUseCase),
  };
}
