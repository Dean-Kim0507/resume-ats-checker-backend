import { injectable } from 'tsyringe';
import mammoth from 'mammoth';
import { IDocumentParserPort } from '../../../../domain/ports/output/IDocumentParserPort';

const SUPPORTED_MIME_TYPES = {
  PDF: 'application/pdf',
  DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  DOC: 'application/msword',
};

@injectable()
export class DocumentParserAdapter implements IDocumentParserPort {
  async extractText(buffer: Buffer, mimeType: string): Promise<string> {
    if (mimeType === SUPPORTED_MIME_TYPES.PDF) {
      return this.extractFromPdf(buffer);
    }

    if (
      mimeType === SUPPORTED_MIME_TYPES.DOCX ||
      mimeType === SUPPORTED_MIME_TYPES.DOC
    ) {
      return this.extractFromDocx(buffer);
    }

    throw new Error(
      `Unsupported file type: ${mimeType}. Only PDF and DOCX are accepted.`,
    );
  }

  private async extractFromPdf(buffer: Buffer): Promise<string> {
    // Dynamic require avoids the pdf-parse test-file side effect on import
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse = require('pdf-parse');
    const data = await pdfParse(buffer);
    return data.text as string;
  }

  private async extractFromDocx(buffer: Buffer): Promise<string> {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }
}
