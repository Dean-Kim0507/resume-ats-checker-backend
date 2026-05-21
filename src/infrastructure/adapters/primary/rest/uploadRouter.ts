import express from 'express';
import multer from 'multer';
import { IUploadBaseFilesUseCase } from '../../../../domain/ports/input/IUploadBaseFilesUseCase';

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and DOCX files are accepted'));
    }
  },
});

export function createUploadRouter(
  uploadBaseFilesUseCase: IUploadBaseFilesUseCase,
): express.Router {
  const router = express.Router();

  router.post(
    '/upload',
    upload.fields([
      { name: 'resume', maxCount: 1 },
      { name: 'coverLetter', maxCount: 1 },
    ]),
    async (req: express.Request, res: express.Response): Promise<void> => {
      try {
        const files = req.files as {
          [fieldname: string]: Express.Multer.File[];
        };

        if (!files?.resume?.[0] || !files?.coverLetter?.[0]) {
          res.status(400).json({
            error: 'Both "resume" and "coverLetter" files are required',
          });
          return;
        }

        const result = await uploadBaseFilesUseCase.execute({
          resumeBuffer: files.resume[0].buffer,
          resumeMimeType: files.resume[0].mimetype,
          coverLetterBuffer: files.coverLetter[0].buffer,
          coverLetterMimeType: files.coverLetter[0].mimetype,
        });

        res.status(200).json(result);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Upload failed';
        res.status(500).json({ error: message });
      }
    },
  );

  return router;
}
