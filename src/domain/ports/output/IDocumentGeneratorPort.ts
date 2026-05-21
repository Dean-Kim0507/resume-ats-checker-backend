export interface IDocumentGeneratorPort {
  generateDocx(content: string): Promise<Buffer>;
}
