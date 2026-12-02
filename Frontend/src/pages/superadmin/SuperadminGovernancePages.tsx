import { useEffect, useState } from 'react';
import { CheckCircle2, Cpu, Lock, Plug, RefreshCw, ScrollText, ShieldAlert } from 'lucide-react';
import {
  useGetActivityHistoryQuery,
  useGetAiConfigQuery,
  useGetAuditLogsQuery,
  useGetHealthQuery,
  useGetPlatformSettingsQuery,
  useGetReadyQuery,
  useGetSecurityConfigQuery,
  useUpdateAiConfigMutation,
  useUpdatePlatformSettingsMutation,
  useUpdateSecurityConfigMutation,
} from '@/services/api/systemApi';
import {
  useGetSubscriptionPlansQuery,
  useGetSuperadminPaymentsQuery,
  useSaveSubscriptionPlanMutation,
} from '@/services/api/platformOpsApi';
import { SAMPLE_AUDIT_LOGS, SAMPLE_SUBSCRIPTION_PLANS } from '@/fixtures/publicDemoData';
import type { AuditLogEntry, SuperadminPaymentRecord } from '@/types/ielts.types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  EndpointStatusBanner,
  FormCardSkeleton,
  PricingGridSkeleton,
  StatsGridSkeleton,
} from '@/components/common';
import { DataTable, type DataTableColumn } from '@/components/tables/DataTable';
import { SelectField, TextField } from '@/components/forms/FormFields';
import { normalizeApiError } from '@/utils/apiError';
import { useToast } from '@/hooks/useToast';

const BACKEND_ENDPOINT_INVENTORY = [
  { group: 'Auth & Profile (Live)', endpoint: '/api/v1/auth/*', status: 'LIVE' },
  { group: 'Users & Hierarchy (Live)', endpoint: '/api/v1/users/*', status: 'LIVE' },
  { group: 'Roles (Live)', endpoint: '/api/v1/roles', status: 'LIVE' },
  { group: 'Health & Readiness (Live)', endpoint: '/health · /ready', status: 'LIVE' },
  { group: 'Tests, Attempts & Results', endpoint: '/api/v1/tests · /attempts · /results', status: 'CONTRACT_READY' },
  { group: 'Writing & AI Rewriter', endpoint: '/api/v1/writing/prompts · /evaluate · /rewrite', status: 'CONTRACT_READY' },
  { group: 'Speaking & AI Examiner', endpoint: '/api/v1/speaking/topics · /evaluate · /ai-examiner/turn', status: 'CONTRACT_READY' },
  { group: 'Study Plan, Library, Grammar, Vocab', endpoint: '/api/v1/study-plan · /library · /grammar · /vocabulary', status: 'CONTRACT_READY' },
  { group: 'AI Tutor & Typing Practice', endpoint: '/api/v1/ai-tutor/* · /typing/sessions', status: 'CONTRACT_READY' },
  { group: 'Subscriptions, Audit & Settings', endpoint: '/api/v1/subscriptions/* · /superadmin/*', status: 'CONTRACT_READY' },
];

export function SuperadminIntegrationsPage({ aiOnly = false }: { aiOnly?: boolean }) {
  const toast = useToast();
  const { data: aiData, error: aiErr, isLoading: loadingAi, refetch } = useGetAiConfigQuery();
  const [updateAi, { isLoading: saving }] = useUpdateAiConfigMutation();

  const [provider, setProvider] = useState(aiData?.data?.provider || 'Gemini / OpenAI Compatible');
  const [writingModel, setWritingModel] = useState(aiData?.data?.writingModel || 'gemini-2.5-pro');
  const [speakingModel, setSpeakingModel] = useState(aiData?.data?.speakingModel || 'gemini-2.5-flash');
  const [tutorModel, setTutorModel] = useState(aiData?.data?.tutorModel || 'gemini-2.5-flash');

  useEffect(() => {
    if (!aiData?.data) return;
    if (aiData.data.provider) setProvider(aiData.data.provider);
    if (aiData.data.writingModel) setWritingModel(aiData.data.writingModel);
    if (aiData.data.speakingModel) setSpeakingModel(aiData.data.speakingModel);
    if (aiData.data.tutorModel) setTutorModel(aiData.data.tutorModel);
  }, [aiData?.data]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {aiOnly ? 'AI Service Configuration' : 'API & Integration Settings'}
        </h1>
        <p className="text-sm text-slate-600">
          Review integrated backend REST endpoints and configure backend AI model routing.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="GET / PATCH /api/v1/superadmin/settings/ai"
        isLiveConnected={Boolean(aiData?.data)}
        error={aiErr}
        onRetry={() => void refetch()}
      />

      {!aiOnly && (
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Plug className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">Backend REST API Integration Matrix</h2>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 p-0">
            {BACKEND_ENDPOINT_INVENTORY.map((item) => (
              <div key={item.endpoint} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-semibold text-slate-900">{item.group}</p>
                  <code className="font-mono text-slate-500">{item.endpoint}</code>
                </div>
                <Badge tone={item.status === 'LIVE' ? 'mint' : 'amber'}>
                  {item.status === 'LIVE' ? 'Live in Backend' : 'Frontend Contract Ready'}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {loadingAi && !aiData ? (
        <FormCardSkeleton fields={4} />
      ) : (
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-slate-900">AI Evaluation &amp; Tutor Model Settings</h2>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextField label="AI Gateway Provider" value={provider} onChange={(e) => setProvider(e.target.value)} />
            <TextField label="Writing Evaluator Model" value={writingModel} onChange={(e) => setWritingModel(e.target.value)} />
            <TextField label="Speaking Evaluator Model" value={speakingModel} onChange={(e) => setSpeakingModel(e.target.value)} />
            <TextField label="Bilingual AI Tutor Model" value={tutorModel} onChange={(e) => setTutorModel(e.target.value)} />
            <div className="md:col-span-2">
              <Button
                isLoading={saving}
                onClick={() =>
                  void updateAi({ provider, writingModel, speakingModel, tutorModel })
                    .unwrap()
                    .then(() => toast.success('AI settings updated'))
                    .catch((err) => toast.error('Backend config endpoint pending', normalizeApiError(err).message))
                }
              >
                Save AI Configuration
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function SuperadminMonitoringAndAuditPage({
  mode,
}: {
  mode: 'monitoring' | 'audit' | 'activity' | 'analytics';
}) {
  const [previewSample, setPreviewSample] = useState(false);
  const { data: health, isLoading: loadingHealth, refetch: refetchHealth } = useGetHealthQuery();
  const { data: ready, isLoading: loadingReady, refetch: refetchReady } = useGetReadyQuery();
  const {
    data: auditData,
    error: auditErr,
    isLoading: loadingAudit,
    isFetching: fetchingAudit,
    refetch: refetchAudit,
  } = useGetAuditLogsQuery(undefined, { skip: mode === 'monitoring' || mode === 'activity' });
  const {
    data: actData,
    error: actErr,
    isLoading: loadingAct,
    isFetching: fetchingAct,
  } = useGetActivityHistoryQuery(undefined, {
    skip: mode !== 'activity',
  });

  const logs =
    (mode === 'activity' ? actData?.data : auditData?.data) ??
    (previewSample ? SAMPLE_AUDIT_LOGS : []);

  const columns: DataTableColumn<AuditLogEntry>[] = [
    { key: 'actorEmail', header: 'Actor', render: (l) => <span className="font-semibold text-xs">{l.actorEmail} ({l.actorRole})</span> },
    { key: 'action', header: 'Action', render: (l) => <Badge tone="brand">{l.action}</Badge> },
    { key: 'resource', header: 'Resource', render: (l) => <code className="font-mono text-xs">{l.resource}{l.resourceId ? `#${l.resourceId}` : ''}</code> },
    { key: 'status', header: 'Status', render: (l) => <Badge tone={l.status === 'SUCCESS' ? 'mint' : 'red'}>{l.status}</Badge> },
    { key: 'createdAt', header: 'Timestamp', render: (l) => <span className="text-xs text-slate-500">{new Date(l.createdAt).toLocaleString()}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-slate-900">
          {mode === 'monitoring'
            ? 'System Monitoring & Health Probes'
            : mode === 'audit'
              ? 'Audit Logs'
              : mode === 'activity'
                ? 'Platform Activity History'
                : 'Platform Analytics'}
        </h1>
        <Button
          size="sm"
          variant="outline"
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          onClick={() => {
            void refetchHealth();
            void refetchReady();
          }}
        >
          Probe Backend Now
        </Button>
      </div>

      {mode === 'monitoring' || mode === 'analytics' ? (
        (loadingHealth || loadingReady) && !health && !ready ? (
          <StatsGridSkeleton count={2} colsClassName="grid-cols-1 md:grid-cols-2" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">GET /health (Express Liveness)</p>
                  <p className="text-xl font-bold font-mono text-slate-900 mt-1">
                    {health?.status || 'Unavailable'}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{health?.timestamp || '—'}</p>
                </div>
                <CheckCircle2 className={`h-7 w-7 ${health?.success ? 'text-mint-600' : 'text-red-500'}`} />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">GET /ready (Prisma PostgreSQL Check)</p>
                  <p className="text-xl font-bold font-mono text-slate-900 mt-1">
                    {ready?.status || 'Unavailable'}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{ready?.timestamp || '—'}</p>
                </div>
                <ShieldAlert className={`h-7 w-7 ${ready?.success ? 'text-mint-600' : 'text-amber-500'}`} />
              </CardContent>
            </Card>
          </div>
        )
      ) : null}

      <EndpointStatusBanner
        endpoint={
          mode === 'activity'
            ? 'GET /api/v1/superadmin/activity-history'
            : 'GET /api/v1/superadmin/audit-logs'
        }
        isLiveConnected={Boolean(auditData?.data || actData?.data)}
        error={auditErr || actErr}
        onRetry={() => void refetchAudit()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      {(mode === 'audit' || mode === 'activity') && (
        <DataTable
          data={logs}
          columns={columns}
          rowKey={(l) => l.id}
          isLoading={loadingAudit || fetchingAudit || loadingAct || fetchingAct}
          emptyTitle="No audit events loaded"
          emptyDescription="Administrative actions will appear here once audit logging endpoints are connected."
        />
      )}
    </div>
  );
}

export function SuperadminPricingAndPaymentsPage({ mode }: { mode: 'pricing' | 'payments' }) {
  const toast = useToast();
  const [previewSample, setPreviewSample] = useState(false);
  const {
    data,
    error,
    isLoading: loadingPlans,
    isFetching: fetchingPlans,
    refetch,
  } = useGetSubscriptionPlansQuery(undefined, { skip: mode !== 'pricing' });
  const {
    data: paymentsData,
    error: paymentsErr,
    isLoading: loadingPayments,
    isFetching: fetchingPayments,
    refetch: refetchPayments,
  } = useGetSuperadminPaymentsQuery(undefined, { skip: mode !== 'payments' });
  const [savePlan, { isLoading }] = useSaveSubscriptionPlanMutation();
  const [name, setName] = useState('');
  const [priceBdt, setPriceBdt] = useState(1490);
  const [priceUsd, setPriceUsd] = useState(12.99);

  const plans = data?.data ?? (previewSample ? SAMPLE_SUBSCRIPTION_PLANS : []);
  const paymentColumns: DataTableColumn<SuperadminPaymentRecord>[] = [
    {
      key: 'reference',
      header: 'Reference',
      render: (t) => <code className="font-mono text-xs">{t.reference}</code>,
    },
    {
      key: 'userEmail',
      header: 'Learner',
      render: (t) => (
        <div>
          <p className="font-semibold text-xs text-slate-900">{t.userName}</p>
          <p className="text-[11px] text-slate-500">{t.userEmail}</p>
        </div>
      ),
    },
    { key: 'planName', header: 'Plan', render: (t) => <Badge tone="brand">{t.planName}</Badge> },
    {
      key: 'amount',
      header: 'Amount',
      render: (t) => (
        <span className="font-mono text-xs font-bold">
          {t.currency} {t.amount.toLocaleString()}
        </span>
      ),
    },
    { key: 'provider', header: 'Gateway', render: (t) => <span className="text-xs">{t.provider}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (t) => <Badge tone={t.status === 'COMPLETED' ? 'mint' : 'neutral'}>{t.status}</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">
        {mode === 'pricing' ? 'Subscription & Pricing Configuration' : 'Payment Gateway Configuration'}
      </h1>
      <EndpointStatusBanner
        endpoint={
          mode === 'pricing'
            ? 'GET /api/v1/subscriptions/plans · POST /superadmin/plans'
            : 'GET /api/v1/superadmin/payments'
        }
        isLiveConnected={Boolean(mode === 'pricing' ? data?.data : paymentsData?.data)}
        error={mode === 'pricing' ? error : paymentsErr}
        onRetry={() => void (mode === 'pricing' ? refetch() : refetchPayments())}
        samplePreviewEnabled={mode === 'pricing' ? previewSample : false}
        onToggleSamplePreview={mode === 'pricing' ? () => setPreviewSample((p) => !p) : undefined}
      />

      {mode === 'pricing' ? (
        <>
          <Card>
            <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
              <TextField label="Plan Name" value={name} onChange={(e) => setName(e.target.value)} />
              <TextField label="Price (BDT)" type="number" value={priceBdt} onChange={(e) => setPriceBdt(Number(e.target.value))} />
              <TextField label="Price (USD)" type="number" step="0.01" value={priceUsd} onChange={(e) => setPriceUsd(Number(e.target.value))} />
              <Button
                isLoading={isLoading}
                onClick={() =>
                  void savePlan({ name, priceBdt, priceUsd, billingCycleDays: 30, isActive: true })
                    .unwrap()
                    .then(() => {
                      toast.success('Plan saved');
                      setName('');
                    })
                    .catch((err) => toast.error('Save failed', normalizeApiError(err).message))
                }
              >
                Create / Update Plan
              </Button>
            </CardContent>
          </Card>
          {(loadingPlans || fetchingPlans) && plans.length === 0 ? (
            <PricingGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {plans.map((p) => (
                <Card key={p.id}><CardContent className="p-4"><p className="font-bold">{p.name}</p><p className="font-mono text-sm">৳{p.priceBdt} / ${p.priceUsd}</p></CardContent></Card>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-6">
          {(loadingPayments || fetchingPayments) && !paymentsData?.data ? (
            <StatsGridSkeleton count={3} colsClassName="grid-cols-1 sm:grid-cols-3" />
          ) : paymentsData?.data ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-slate-500">Total Transactions</p>
                  <p className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
                    {paymentsData.data.summary.totalTransactions}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-slate-500">Settled Paid Orders</p>
                  <p className="text-2xl font-extrabold font-mono text-mint-700 mt-1">
                    {paymentsData.data.summary.paidCount}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-slate-500">Settled Revenue</p>
                  <p className="text-2xl font-extrabold font-mono text-brand-700 mt-1">
                    ৳{paymentsData.data.summary.totalRevenueBdt.toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            </div>
          ) : null}

          <Card>
            <CardContent className="p-5 space-y-3 text-xs text-slate-600">
              <p className="font-bold text-sm text-slate-900">Supported Payment Provider Adapters</p>
              <p>All provider secrets stay exclusively on the Node.js backend. Frontend initiates checkout strictly via <code className="font-mono">POST /api/v1/subscriptions/checkout</code>.</p>
              <div className="flex flex-wrap gap-2">
                {(paymentsData?.data?.summary.gateways ?? [
                  { provider: 'bKash Tokenized Checkout', status: 'CONFIGURED', currency: 'BDT' },
                  { provider: 'Nagad Merchant Gateway', status: 'CONFIGURED', currency: 'BDT' },
                  { provider: 'SSLCommerz / Card', status: 'CONFIGURED', currency: 'BDT' },
                  { provider: 'Paddle Global Billing', status: 'STANDBY', currency: 'USD' },
                ]).map((g) => (
                  <Badge key={g.provider} tone={g.status === 'CONFIGURED' ? 'mint' : 'neutral'}>
                    {g.provider} ({g.status})
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <DataTable
            data={paymentsData?.data?.transactions ?? []}
            columns={paymentColumns}
            rowKey={(t) => t.id}
            isLoading={loadingPayments || fetchingPayments}
            emptyTitle="No payment transactions yet"
            emptyDescription="Completed and pending subscription checkout transactions will appear here."
          />
        </div>
      )}
    </div>
  );
}

export function SuperadminGovernanceSettingsPage({
  section,
}: {
  section: 'platform' | 'security' | 'notifications' | 'announcements';
}) {
  const toast = useToast();
  const { data: platData, error: platErr, isLoading: loadingPlat } = useGetPlatformSettingsQuery(undefined, { skip: section !== 'platform' });
  const { data: secData, error: secErr, isLoading: loadingSec } = useGetSecurityConfigQuery(undefined, { skip: section !== 'security' });
  const [updatePlat, { isLoading: savingPlat }] = useUpdatePlatformSettingsMutation();
  const [updateSec, { isLoading: savingSec }] = useUpdateSecurityConfigMutation();

  const [brandName, setBrandName] = useState(platData?.data?.brandName || 'ScholarBand IELTS');
  const [defaultLanguage, setDefaultLanguage] = useState<'en' | 'bn' | 'bilingual'>('bilingual');
  const [xpPerMockTest, setXpPerMockTest] = useState(250);
  const [sessionTimeoutMinutes, setSessionTimeoutMinutes] = useState(secData?.data?.sessionTimeoutMinutes || 15);

  useEffect(() => {
    if (platData?.data) {
      if (platData.data.brandName) setBrandName(platData.data.brandName);
      if (platData.data.defaultLanguage) setDefaultLanguage(platData.data.defaultLanguage);
      if (typeof platData.data.xpPerMockTest === 'number') setXpPerMockTest(platData.data.xpPerMockTest);
    }
  }, [platData?.data]);

  useEffect(() => {
    if (secData?.data?.sessionTimeoutMinutes) {
      setSessionTimeoutMinutes(secData.data.sessionTimeoutMinutes);
    }
  }, [secData?.data]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">
        {section === 'platform'
          ? 'Platform Branding & Settings'
          : section === 'security'
            ? 'Security Settings'
            : section === 'notifications'
              ? 'Notification Configuration'
              : 'Global Announcements'}
      </h1>

      <EndpointStatusBanner
        endpoint={`/api/v1/superadmin/settings/${section}`}
        isLiveConnected={Boolean(platData?.data || secData?.data)}
        error={platErr || secErr}
      />

      {section === 'platform' && (
        loadingPlat && !platData ? (
          <FormCardSkeleton fields={3} />
        ) : (
          <Card>
            <CardHeader><h2 className="text-sm font-bold text-slate-900">Branding, Language &amp; Gamification Rules</h2></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <TextField label="Brand Name" value={brandName} onChange={(e) => setBrandName(e.target.value)} />
              <SelectField
                label="Default Learning Language"
                value={defaultLanguage}
                onChange={(e) => setDefaultLanguage(e.target.value as typeof defaultLanguage)}
                options={[
                  { value: 'bilingual', label: 'English + বাংলা' },
                  { value: 'en', label: 'English Only' },
                  { value: 'bn', label: 'বাংলা Only' },
                ]}
              />
              <TextField label="XP Reward per Full Mock" type="number" value={xpPerMockTest} onChange={(e) => setXpPerMockTest(Number(e.target.value))} />
              <div>
                <Button
                  isLoading={savingPlat}
                  onClick={() =>
                    void updatePlat({ brandName, defaultLanguage, xpPerMockTest })
                      .unwrap()
                      .then(() => toast.success('Platform settings saved'))
                      .catch((err) => toast.error('Backend endpoint pending', normalizeApiError(err).message))
                  }
                >
                  Save Platform Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        )
      )}

      {section === 'security' && (
        loadingSec && !secData ? (
          <FormCardSkeleton fields={2} />
        ) : (
          <Card>
            <CardHeader className="flex items-center gap-2"><Lock className="h-4 w-4 text-brand-600" /><h2 className="text-sm font-bold text-slate-900">Session &amp; Challenge Policies</h2></CardHeader>
            <CardContent className="space-y-4">
              <TextField label="Access Token Lifetime (minutes)" type="number" value={sessionTimeoutMinutes} onChange={(e) => setSessionTimeoutMinutes(Number(e.target.value))} />
              <Button
                isLoading={savingSec}
                onClick={() =>
                  void updateSec({ sessionTimeoutMinutes, enforceEmailVerification: true, requireStrongPasswords: true })
                    .unwrap()
                    .then(() => toast.success('Security configuration updated'))
                    .catch((err) => toast.error('Backend endpoint pending', normalizeApiError(err).message))
                }
              >
                Update Security Config
              </Button>
            </CardContent>
          </Card>
        )
      )}

      {(section === 'notifications' || section === 'announcements') && (
        <Card>
          <CardContent className="p-6 text-xs text-slate-600 flex items-center gap-3">
            <ScrollText className="h-5 w-5 text-brand-600 shrink-0" />
            <span>
              Configure global webhook delivery channels, push digests, and system-wide announcements once the corresponding superadmin backend endpoints are deployed.
            </span>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
