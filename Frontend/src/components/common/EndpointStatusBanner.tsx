import { useState, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Code2, Eye, RefreshCw, ServerOff } from 'lucide-react';
import { Button } from './Button';
import { Badge } from './Card';
import { normalizeApiError } from '@/utils/apiError';

interface EndpointStatusBannerProps {
  endpoint: string;
  error?: unknown;
  isLiveConnected?: boolean;
  onRetry?: () => void;
  samplePreviewEnabled?: boolean;
  onToggleSamplePreview?: () => void;
  contractSummary?: string;
  requestShape?: string;
  responseShape?: string;
}

export function EndpointStatusBanner({
  endpoint,
  error,
  isLiveConnected = false,
  onRetry,
  samplePreviewEnabled = false,
  onToggleSamplePreview,
  contractSummary,
  requestShape,
  responseShape,
}: EndpointStatusBannerProps) {
  const [showContract, setShowContract] = useState(false);

  if (isLiveConnected && !error) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-mint-200 bg-mint-50/60 px-4 py-2.5 text-xs text-mint-800">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0" />
          <span>
            Live REST integration active: <code className="font-mono font-semibold">{endpoint}</code>
          </span>
        </div>
        <Badge tone="mint">PostgreSQL / Express Connected</Badge>
      </div>
    );
  }

  if (!error) return null;

  const normalized = normalizeApiError(error, endpoint);

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-4 text-slate-800">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          {normalized.isNetworkError ? (
            <ServerOff className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-slate-900">
                {normalized.isEndpointMissing
                  ? 'Backend Endpoint Pending Implementation'
                  : normalized.isNetworkError
                    ? 'Backend Server Unreachable'
                    : `API Request Error (${normalized.status})`}
              </p>
              <code className="rounded bg-white/90 px-2 py-0.5 text-xs font-mono text-slate-700 border border-amber-200">
                {endpoint}
              </code>
              {samplePreviewEnabled && (
                <Badge tone="brand">Sample Fixture Preview (Local Only)</Badge>
              )}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {normalized.isEndpointMissing
                ? `The connected backend returned 404 for ${endpoint}. This frontend module is wired via RTK Query and awaits this REST endpoint on the backend.`
                : normalized.message}
              {contractSummary ? ` Expected contract: ${contractSummary}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {(requestShape || responseShape) && (
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Code2 className="h-3.5 w-3.5" />}
              onClick={() => setShowContract((prev) => !prev)}
            >
              {showContract ? 'Hide Contract' : 'API Contract'}
            </Button>
          )}
          {onToggleSamplePreview && (
            <Button
              size="sm"
              variant={samplePreviewEnabled ? 'secondary' : 'primary'}
              leftIcon={<Eye className="h-3.5 w-3.5" />}
              onClick={onToggleSamplePreview}
            >
              {samplePreviewEnabled ? 'Hide Sample Fixture' : 'Preview Sample Fixture'}
            </Button>
          )}
          {onRetry && (
            <Button
              size="sm"
              variant="outline"
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={onRetry}
            >
              Retry API
            </Button>
          )}
        </div>
      </div>

      {showContract && (requestShape || responseShape) && (
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-amber-200/80">
          {requestShape && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Expected Request Contract
              </p>
              <pre className="rounded-lg bg-slate-900 text-slate-100 p-3 text-xs font-mono overflow-x-auto">
                {requestShape}
              </pre>
            </div>
          )}
          {responseShape && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                Expected Backend Envelope
              </p>
              <pre className="rounded-lg bg-slate-900 text-slate-100 p-3 text-xs font-mono overflow-x-auto">
                {responseShape}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-xl border border-dashed border-slate-300 bg-white">
      {icon && (
        <div className="h-12 w-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
          {icon}
        </div>
      )}
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-slate-500 leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function PageLoader({ label = 'Loading workspace...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[260px] gap-3 text-slate-500">
      <div className="h-8 w-8 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
