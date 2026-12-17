import { CheckCircle2, AlertCircle, Loader2, Circle, RefreshCw } from 'lucide-react';

export type ProcessingPhase =
  | 'idle'
  | 'uploading'
  | 'server_processing'
  | 'generating'
  | 'done'
  | 'error';

interface ProcessingPanelProps {
  phase: ProcessingPhase;
  uploadPercent: number;
  errorMessage: string | null;
  onRetry: () => void;
}

interface StageItem {
  id: string;
  label: string;
  detail: string;
}

const STAGES: StageItem[] = [
  {
    id: 'upload',
    label: 'Uploading Resume',
    detail: 'Transferring PDF document to backend API',
  },
  {
    id: 'extract',
    label: 'Extracting PDF Text',
    detail: 'Validating PDF signature and reading pages with PyMuPDF',
  },
  {
    id: 'sections',
    label: 'Detecting Resume Sections',
    detail: 'Cleaning text and identifying heading boundaries',
  },
  {
    id: 'organize',
    label: 'Organizing Profile Information',
    detail: 'Running rule-based extraction & Pydantic validation',
  },
  {
    id: 'generate',
    label: 'Generating Portfolio',
    detail: 'Preparing structured profile for dynamic rendering',
  },
];

function getStageStatus(
  index: number,
  phase: ProcessingPhase
): 'pending' | 'active' | 'done' | 'error' {
  if (phase === 'done') return 'done';
  if (phase === 'error') {
    if (index === 0) return 'error';
    return 'pending';
  }
  if (phase === 'uploading') {
    return index === 0 ? 'active' : 'pending';
  }
  if (phase === 'server_processing') {
    if (index === 0) return 'done';
    if (index >= 1 && index <= 3) return 'active';
    return 'pending';
  }
  if (phase === 'generating') {
    if (index <= 3) return 'done';
    return 'active';
  }
  return 'pending';
}

export function ProcessingPanel({
  phase,
  uploadPercent,
  errorMessage,
  onRetry,
}: ProcessingPanelProps) {
  if (phase === 'idle') return null;

  return (
    <div
      className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
      aria-live="polite"
    >
      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
        <h3 className="font-display text-sm font-bold text-[#111827]">
          {phase === 'error'
            ? 'Processing Failed'
            : phase === 'done'
              ? 'Portfolio Ready'
              : 'Processing Your Resume'}
        </h3>
        {phase === 'uploading' && (
          <span className="rounded bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
            {uploadPercent}% uploaded
          </span>
        )}
        {phase === 'server_processing' && (
          <span className="rounded bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
            Analyzing on server
          </span>
        )}
      </div>

      <ul className="mt-4 space-y-3">
        {STAGES.map((stage, idx) => {
          const status = getStageStatus(idx, phase);
          return (
            <li key={stage.id} className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {status === 'done' && (
                  <CheckCircle2 className="h-5 w-5 text-[#16A34A]" />
                )}
                {status === 'active' && (
                  <Loader2 className="h-5 w-5 animate-spin text-[#2563EB]" />
                )}
                {status === 'error' && (
                  <AlertCircle className="h-5 w-5 text-[#DC2626]" />
                )}
                {status === 'pending' && (
                  <Circle className="h-5 w-5 text-[#CBD5E1]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm font-semibold ${
                    status === 'pending' ? 'text-[#64748B]' : 'text-[#111827]'
                  }`}
                >
                  {stage.label}
                </p>
                <p className="text-xs text-[#64748B]">{stage.detail}</p>
              </div>
            </li>
          );
        })}
      </ul>

      {phase === 'error' && errorMessage && (
        <div className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-4">
          <p className="text-sm font-medium text-[#991B1B]">{errorMessage}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B91C1C] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry Upload
          </button>
        </div>
      )}
    </div>
  );
}
