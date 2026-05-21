export interface UploadBaseFilesInput {
  resumeBuffer: Buffer;
  resumeMimeType: string;
  coverLetterBuffer: Buffer;
  coverLetterMimeType: string;
}

export interface UploadBaseFilesOutput {
  sessionId: string;
  expiresAt: string;
}

export interface IUploadBaseFilesUseCase {
  execute(input: UploadBaseFilesInput): Promise<UploadBaseFilesOutput>;
}
