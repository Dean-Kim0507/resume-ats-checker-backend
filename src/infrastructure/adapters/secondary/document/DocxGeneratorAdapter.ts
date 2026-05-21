import { injectable } from 'tsyringe';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  BorderStyle,
  AlignmentType,
} from 'docx';
import { IDocumentGeneratorPort } from '../../../../domain/ports/output/IDocumentGeneratorPort';

const SECTION_HEADERS = new Set([
  'summary',
  'experience',
  'education',
  'skills',
  'certificate',
  'certifications',
  'achievements',
  'projects',
]);

@injectable()
export class DocxGeneratorAdapter implements IDocumentGeneratorPort {
  async generateDocx(content: string): Promise<Buffer> {
    const lines = content.split('\n');
    const paragraphs: Paragraph[] = [];

    for (const line of lines) {
      const trimmed = line.trim();

      if (!trimmed) {
        paragraphs.push(new Paragraph({ spacing: { after: 80 } }));
        continue;
      }

      if (this.isSectionHeader(trimmed)) {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun({ text: trimmed, bold: true, size: 24 })],
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 240, after: 80 },
            border: {
              bottom: {
                color: '333333',
                size: 6,
                space: 4,
                style: BorderStyle.SINGLE,
              },
            },
          }),
        );
      } else if (this.isNameLine(trimmed, paragraphs.length)) {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun({ text: trimmed, bold: true, size: 32 })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 40 },
          }),
        );
      } else {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun({ text: trimmed, size: 22 })],
            spacing: { after: 60 },
          }),
        );
      }
    }

    const doc = new Document({
      sections: [{ properties: {}, children: paragraphs }],
    });

    return Packer.toBuffer(doc);
  }

  private isSectionHeader(line: string): boolean {
    return (
      SECTION_HEADERS.has(line.toLowerCase()) ||
      (line === line.toUpperCase() && line.length < 40 && !/[.!?,]$/.test(line) && line.length > 2)
    );
  }

  private isNameLine(line: string, paragraphIndex: number): boolean {
    // Heuristic: the very first non-empty line is the candidate's name
    return paragraphIndex === 0;
  }
}
