export interface IDocumentParserPort {
  extractText(buffer: Buffer, mimeType: string): Promise<string>;
}
