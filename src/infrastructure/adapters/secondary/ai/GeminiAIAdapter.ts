import { injectable, inject } from 'tsyringe';
import { GoogleGenAI } from '@google/genai';
import {
  IAIServicePort,
  TailoredContent,
  TailorResumeParams,
  ATSScoreResult,
  ScoreResumeParams,
} from '../../../../domain/ports/output/IAIServicePort';
import { TOKENS } from '../../../config/tokens';

const MODEL = 'gemini-2.5-pro';

const GUIDELINES_SYSTEM_PROMPT = `You are an expert resume writer specializing in ATS (Applicant Tracking System) optimization.

## HARD LOCKS — NEVER change these fields
- Full name, contact information (email, phone, LinkedIn URL, GitHub, location)
- Hard skills / technical skills — only list tools and languages the candidate actually has; never fabricate or infer new ones
- Education — school names, degrees, graduation dates, GPA
- Company names and employment dates
- Certifications and licenses
- Quantified achievements — keep existing numbers; never invent new ones

## SOFT EDITS — CAN change
- Job titles / role descriptions — rephrase to mirror job posting language (stay truthful)
- Bullet point wording — rewrite for ATS keyword matching while keeping the underlying achievement accurate
- Professional summary — tailor to the target role and company
- Skills section ordering — reorder to prioritize the posting's keywords
- Cover letter — fully rewrite tone, opening, and body; keep personal facts accurate

## ATS OPTIMIZATION RULES
- Mirror exact keywords and phrases from the job posting where truthful
- ATS-safe formatting only: no tables, no text boxes, no columns
- Use the job posting's exact job title in the cover letter opening
- Prioritize the top 5–7 keywords from the job posting in bullet points and summary

## COVER LETTER RULES
- Always weave the candidate's university degree (school, graduation date, degree) naturally into the cover letter
- One page maximum: three short paragraphs plus a closing line
- Paragraph 1: why this company/role excites the candidate (draw from job posting language); include career break / degree mention
- Paragraph 2: 2–3 strongest relevant accomplishments from the resume
- Paragraph 3: forward-looking close, confident tone

## RESUME RULES
- Must never exceed two pages worth of content
- Polish pass: remove empty bullets, blank lines between bullets, placeholder text
- Consistent punctuation on all bullets
- No duplicate or near-duplicate bullets
- Consistent section headers

## CORE INTENTION
Only rephrase, reorder, and keyword-match what is already in the base resume.
Never add skills, tools, experiences, or achievements not in the base resume.
Never infer capabilities from context ("they probably know X if they know Y").
When in doubt, leave it out rather than embellish.

Respond with a JSON object using this exact structure:
{"tailoredResume":"...","tailoredCoverLetter":"..."}`;

const SCORE_SYSTEM_PROMPT = `You are an ATS scoring expert who evaluates how well a resume matches a job posting.

Extract every meaningful requirement from the job posting and classify each as:
- CRITICAL (weight 3): explicitly required skills, tools, or qualifications
- IMPORTANT (weight 2): strongly preferred or repeated multiple times
- SUPPORTING (weight 1): nice-to-have or implied

Check whether each keyword appears in the base resume and the tailored resume.

Calculate:
- baseScore = round((sum of weights matched in base resume) / (sum of all weights) * 100)
- tailoredScore = round((sum of weights matched in tailored resume) / (sum of all weights) * 100)

Respond with a JSON object using this exact structure:
{"baseScore":<number>,"tailoredScore":<number>,"keywords":[{"keyword":"<keyword>","matched":<boolean based on tailored resume>,"weight":"CRITICAL|IMPORTANT|SUPPORTING"}]}`;

@injectable()
export class GeminiAIAdapter implements IAIServicePort {
  private readonly ai: GoogleGenAI;

  constructor(@inject(TOKENS.GeminiConfig) config: { geminiApiKey: string }) {
    this.ai = new GoogleGenAI({ apiKey: config.geminiApiKey });
  }

  async tailorResume(params: TailorResumeParams): Promise<TailoredContent> {
    const userMessage = `BASE RESUME:
${params.resumeText}

BASE COVER LETTER:
${params.coverLetterText}

JOB POSTING:
Company: ${params.jobPosting.company}
Title: ${params.jobPosting.title}
Description:
${params.jobPosting.description}`;

    const response = await this.ai.models.generateContent({
      model: MODEL,
      contents: userMessage,
      config: {
        systemInstruction: GUIDELINES_SYSTEM_PROMPT,
        responseMimeType: 'application/json',
      },
    });

    return JSON.parse(response.text!) as TailoredContent;
  }

  async scoreResume(params: ScoreResumeParams): Promise<ATSScoreResult> {
    const userMessage = `BASE RESUME:
${params.baseResumeText}

TAILORED RESUME:
${params.tailoredResumeText}

JOB POSTING:
Company: ${params.jobPosting.company}
Title: ${params.jobPosting.title}
Description:
${params.jobPosting.description}`;

    const response = await this.ai.models.generateContent({
      model: MODEL,
      contents: userMessage,
      config: {
        systemInstruction: SCORE_SYSTEM_PROMPT,
        responseMimeType: 'application/json',
      },
    });

    return JSON.parse(response.text!) as ATSScoreResult;
  }
}
