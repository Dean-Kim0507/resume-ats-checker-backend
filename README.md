# Architecture — Resume Optimizer

> AI-powered ATS resume optimizer. Upload a resume, paste a job description, get a tailored resume and cover letter.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript |
| Backend | Node.js + Express + TypeScript |
| API | GraphQL + Apollo Server |
| AI | Gemini API (Google) |
| Architecture | Hexagonal (Ports & Adapters) |

---

## User & System Flow

### 1. Upload resume
```
User uploads PDF or DOCX
  → Backend extracts plain text (pdf-parse / mammoth)
  → mutation uploadResume
  → returns resumeId
```

### 2. Check for duplicate application
```
User enters company name + job title
  → query checkDuplicate
  → if exists: ask user to skip or overwrite
```

### 3. Analyze resume ← core step
```
User submits job description
  → mutation analyzeResume
      │
      ├── ① Gemini API — Analyze job description
      │     extract keywords · tone · must-haves · company name
      │
      ├── ② Gemini API — Rewrite resume
      │     mirror JD keywords · preserve hard-locked fields · ATS-safe format
      │
      └── ③ Gemini API — Rewrite cover letter
            open with exact job title · 3 paragraphs · one page max
  → returns Application (rewritten resume + cover letter + hardLockWarnings)
```

### 4. Generate document
```
mutation generateDocument
  → build DOCX
  → convert to PDF, delete DOCX
  → returns Resume.pdf + CoverLetter.pdf download URLs
```

### 5. ATS scorecard (opt-in)
```
User requests scorecard manually
  → mutation calculateAtsScore
  → Gemini API — keyword-by-keyword scoring
      CRITICAL (×3) · IMPORTANT (×2) · SUPPORTING (×1)
      score = Σ(matched weights) / Σ(all weights) × 100
  → returns base score · tailored score · missing critical keywords
```

---

## GraphQL API

### Mutations

| Operation | Description |
|---|---|
| `uploadResume(file)` | Upload PDF/DOCX → extract text → return resumeId |
| `analyzeResume(input)` | Run 3 Gemini calls sequentially → return rewritten resume + cover letter |
| `generateDocument(applicationId)` | DOCX → PDF conversion → return file URLs |
| `calculateAtsScore(applicationId)` | Opt-in ATS scoring → return keyword breakdown |

### Queries

| Operation | Description |
|---|---|
| `checkDuplicate(companyName, jobTitle)` | Check if application already exists |
| `getApplication(id)` | Fetch full application result |
| `listApplications` | List all past applications |
| `getAtsScore(applicationId)` | Fetch existing ATS score |

---

## Hexagonal Architecture — Dependency Rule

```
GraphQL Resolver
  → IAnalyzeResumeUseCase (port/in)
    → AnalyzeResumeUseCase
      → IAiService (port/out)
        → GeminiAiService (adapter)
```

> Domain and Application layers have zero knowledge of Gemini, Express, or GraphQL.  
> Swapping Gemini for another AI provider only requires a new adapter — no business logic changes.

---

## Key Design Decisions

**Gemini calls** — 3 sequential calls inside one GraphQL mutation, each with its own focused prompt. Hard-locked fields (name, education, companies) are never modified. No metrics or skills are invented — only rephrased.

**ATS scoring** — opt-in only, user-triggered. Not automatic after analysis.

**Hexagonal architecture** — ports define contracts, adapters implement them. The `IAiService` port means Gemini can be swapped for Claude or OpenAI without touching use cases or domain logic.
