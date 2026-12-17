import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileText, X, ArrowRight, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

import { generatePortfolioFromPdf } from '../../api/resumeApi';
import { usePortfolio } from '../../context/PortfolioContext';
import { ProcessingPanel, type ProcessingPhase } from './ProcessingPanel';

const MAX_FILE_SIZE_MB = Number(import.meta.env.VITE_MAX_FILE_SIZE_MB || 10);
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function UploadSection() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { setPortfolioData } = usePortfolio();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [phase, setPhase] = useState<ProcessingPhase>('idle');
  const [uploadPercent, setUploadPercent] = useState(0);
  const [apiError, setApiError] = useState<string | null>(null);

  const isBusy =
    phase === 'uploading' ||
    phase === 'server_processing' ||
    phase === 'generating';

  const validateAndSelectFile = (file: File | undefined) => {
    setValidationError(null);
    setApiError(null);
    setPhase('idle');

    if (!file) return;

    const isPdfExt = file.name.toLowerCase().endsWith('.pdf');
    const isPdfMime =
      file.type === 'application/pdf' ||
      file.type === 'application/x-pdf' ||
      file.type === '';

    if (!isPdfExt || !isPdfMime) {
      setSelectedFile(null);
      const msg = 'Invalid file type. Please select a PDF (.pdf) resume.';
      setValidationError(msg);
      toast.error(msg);
      return;
    }

    if (file.size === 0) {
      setSelectedFile(null);
      const msg = 'The selected PDF file is empty.';
      setValidationError(msg);
      toast.error(msg);
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setSelectedFile(null);
      const msg = `File exceeds the ${MAX_FILE_SIZE_MB} MB size limit.`;
      setValidationError(msg);
      toast.error(msg);
      return;
    }

    setSelectedFile(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    validateAndSelectFile(file);
    // Reset input value so re-selecting the same file works after removal
    e.target.value = '';
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isBusy) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isBusy) return;
    const file = e.dataTransfer.files?.[0];
    validateAndSelectFile(file);
  };

  const handleRemoveFile = () => {
    if (isBusy) return;
    setSelectedFile(null);
    setValidationError(null);
    setApiError(null);
    setPhase('idle');
    setUploadPercent(0);
  };

  const handleSubmit = async () => {
    if (!selectedFile || isBusy) return;

    setValidationError(null);
    setApiError(null);
    setUploadPercent(0);
    setPhase('uploading');

    try {
      const response = await generatePortfolioFromPdf(selectedFile, (pct) => {
        setUploadPercent(pct);
        if (pct >= 100) {
          setPhase('server_processing');
        }
      });

      setPhase('generating');
      setPortfolioData(response.profile, selectedFile.name);
      setPhase('done');
      toast.success('Portfolio generated successfully!');
      navigate('/portfolio');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'An error occurred while generating your portfolio.';
      setApiError(message);
      setPhase('error');
      toast.error(message);
    }
  };

  return (
    <section id="upload" className="bg-[#F8FAFC] py-16 sm:py-20 border-b border-[#E2E8F0]">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-block rounded-full bg-[#EFF6FF] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Start Here
          </span>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
            Upload Your PDF Resume
          </h2>
          <p className="mt-3 text-base text-[#64748B]">
            Drop your resume below. Our backend extracts your structured profile
            in-memory without storing your document.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <div
            role="button"
            tabIndex={0}
            aria-label="Upload PDF resume dropzone"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !isBusy && fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !isBusy) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
              isDragging
                ? 'border-[#2563EB] bg-[#EFF6FF]'
                : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#2563EB] hover:bg-[#EFF6FF]'
            } ${isBusy ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              disabled={isBusy}
              className="hidden"
              data-testid="pdf-file-input"
            />
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#2563EB] text-white">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="mt-4 text-base font-semibold text-[#111827]">
              Drag and drop your PDF here, or{' '}
              <span className="text-[#2563EB] underline">browse files</span>
            </p>
            <p className="mt-1.5 text-xs text-[#64748B]">
              PDF files only &bull; Maximum size {MAX_FILE_SIZE_MB} MB
            </p>
          </div>

          {validationError && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#991B1B]"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
              <span>{validationError}</span>
            </div>
          )}

          {selectedFile && (
            <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#111827]">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    {formatBytes(selectedFile.size)} &bull; PDF Document
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRemoveFile}
                disabled={isBusy}
                aria-label="Remove selected file"
                className="rounded-lg border border-[#E2E8F0] bg-white p-2 text-[#64748B] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626] disabled:opacity-50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="mt-6">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!selectedFile || isBusy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-[#CBD5E1] disabled:text-[#64748B] cursor-pointer"
            >
              {isBusy ? 'Generating Portfolio...' : 'Upload and Generate Portfolio'}
              {!isBusy && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>

          <ProcessingPanel
            phase={phase}
            uploadPercent={uploadPercent}
            errorMessage={apiError}
            onRetry={handleSubmit}
          />
        </div>
      </div>
    </section>
  );
}
