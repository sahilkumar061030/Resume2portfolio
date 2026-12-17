# Resume2Portfolio

**Turn Your Resume Into Your Digital Identity.**

Resume2Portfolio is a full-stack web application that transforms an uploaded PDF resume into a structured, responsive personal portfolio website—**with zero external AI APIs and zero manual data entry**.

---

## Problem Statement

Candidates traditionally rely on static PDF resumes to present their education, experience, skills, and projects. Resume2Portfolio automates the conversion of a PDF resume into a clean, modern, recruiter-ready personal portfolio web application using deterministic PDF text extraction and rule-based parsing.

---

## Key Features

- **Real PDF Upload & Validation**: Drag-and-drop or browse PDFs with client- and server-side validation (`.pdf` extension, MIME type, `%PDF-` signature, configurable 10 MB size limit, empty/malformed/encrypted PDF detection).
- **In-Memory PyMuPDF Extraction**: Multi-page text extraction using PyMuPDF (`pymupdf`) without permanently storing uploaded resumes on disk.
- **Rule-Based Resume Parsing**: Custom text cleaner, heading-based section detector, regex extractors (email, phone, dates, URLs, GitHub, LinkedIn, GPA), and an extensible categorized skills dictionary—no OpenAI/Gemini/Claude/LLM APIs required.
- **Pydantic v2 Structured Output**: Strict schema validation before returning structured JSON to the frontend.
- **Honest Processing Experience**: Real upload progress and server-processing stage indicators with clear error messages and retry support.
- **Dynamic Portfolio Rendering**: Dedicated `/portfolio` route rendering Hero, About Me, Technical Skills, Professional Experience, Projects, Education, Certifications, Achievements, and Contact—automatically omitting any section absent from the resume.
- **Solid-Color SaaS Design**: Crisp high-contrast UI built with solid color blocks, clean borders, and modern typography (zero glassmorphism or backdrop blur), responsive across desktop (`1440px`), laptop (`1024px`), tablet (`768px`), and mobile (`375px`).

---

## Technology Stack

### Frontend
- **React** + **TypeScript** + **Vite**
- **Tailwind CSS** (`@tailwindcss/vite`)
- **React Router DOM**
- **Axios**
- **Lucide React**
- **Sonner** (toast notifications)
- **Vitest** + **React Testing Library**

### Backend
- **Python 3** + **FastAPI** + **Uvicorn**
- **Pydantic v2** + **Pydantic Settings**
- **PyMuPDF** (`pymupdf`)
- **Python Regular Expressions (`re`)**
- **Pytest** + **HTTPX**

---

## Architecture

```
[PDF Upload (React)]
        │  multipart/form-data
        ▼
[POST /api/resume/generate (FastAPI)]
        │
        ├─► 1. validate_pdf_upload()       (extension, MIME, size, %PDF- header)
        ├─► 2. extract_pages_from_pdf()    (PyMuPDF in-memory extraction)
        ├─► 3. clean_resume_text()         (Unicode NFKC, bullets, header/footer dedup)
        ├─► 4. detect_sections()           (heading alias matching)
        ├─► 5. extraction_service          (regex + skills catalog extraction)
        └─► 6. ResumeProfile               (Pydantic v2 validation)
        │
        ▼  JSON Response
[PortfolioContext (React) ──► /portfolio Dynamic Renderer]
```

---

## Folder Structure

```
work2hire/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── api/routes/
│   │   │   ├── health.py
│   │   │   └── resume.py
│   │   ├── core/config.py
│   │   ├── schemas/profile.py
│   │   ├── services/
│   │   │   ├── pdf_service.py
│   │   │   ├── section_detector.py
│   │   │   ├── extraction_service.py
│   │   │   └── resume_parser.py
│   │   └── utils/
│   │       ├── errors.py
│   │       ├── regex_patterns.py
│   │       └── text_cleaner.py
│   ├── tests/
│   │   ├── conftest.py
│   │   ├── test_pdf_service.py
│   │   ├── test_resume_parser.py
│   │   └── test_api.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/resumeApi.ts
│   │   ├── components/
│   │   │   ├── layout/ (Navbar.tsx, Footer.tsx)
│   │   │   ├── landing/ (HeroSection.tsx, UploadSection.tsx, ProcessingPanel.tsx, ...)
│   │   │   └── portfolio/ (PortfolioHero.tsx, SkillsSection.tsx, ExperienceSection.tsx, ...)
│   │   ├── context/PortfolioContext.tsx
│   │   ├── pages/ (LandingPage.tsx, PortfolioPage.tsx)
│   │   ├── types/profile.ts
│   │   └── test/ (UploadSection.test.tsx, PortfolioPage.test.tsx)
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## Installation & Execution

### 1. Backend Setup & Run

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Backend API will be available at `http://localhost:8000` (Swagger docs at `http://localhost:8000/api/docs`).

### 2. Frontend Setup & Run

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend will be available at `http://localhost:5173`.

---

## API Documentation

### `GET /api/health`
Returns service health metadata:
```json
{
  "status": "ok",
  "app_name": "Resume2Portfolio API",
  "version": "1.0.0"
}
```

### `POST /api/resume/generate`
Accepts `multipart/form-data` with field `file` (`.pdf`, max 10 MB).

**Success (`200 OK`):**
```json
{
  "success": true,
  "message": "Portfolio generated successfully",
  "profile": {
    "personal_info": { "name": "...", "headline": "...", "email": "...", "phone": "...", "location": "...", "about": "..." },
    "social_links": [],
    "education": [],
    "experience": [],
    "skills": [],
    "projects": [],
    "certifications": [],
    "achievements": []
  }
}
```

**Error (`400` / `413` / `422`):**
```json
{
  "success": false,
  "error_code": "NO_TEXT_FOUND",
  "message": "No readable text could be extracted from this PDF. Scanned image-only PDFs are not supported."
}
```

---

## Testing

### Backend Tests (Pytest)
```bash
cd backend
.venv\Scripts\python.exe -m pytest -v
```

### Frontend Tests (Vitest + React Testing Library)
```bash
cd frontend
npm test
npm run build
```

---

## Parsing Limitations

- **Scanned / Image-Only PDFs**: Because Resume2Portfolio uses PyMuPDF text extraction without OCR or external AI APIs, image-only PDFs without selectable text will return a `NO_TEXT_FOUND` error.
- **Unconventional Layouts**: Heavily stylized multi-column or graphic-heavy resumes may interleave text lines across columns, reducing section-detection accuracy compared to standard single-column ATS-friendly resumes.
- **Deterministic Extraction**: Unlisted niche tools outside the skills section may not be categorized automatically unless present under a recognized `Skills` heading.
