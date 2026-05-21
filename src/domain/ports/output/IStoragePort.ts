export interface IStoragePort {
  upload(key: string, content: Buffer | string, contentType: string): Promise<void>;
  download(key: string): Promise<string>;
  createPresignedUrl(key: string, expiresInSeconds: number): Promise<string>;
}
