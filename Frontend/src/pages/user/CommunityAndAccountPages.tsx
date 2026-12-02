import { useState } from 'react';
import { Award, Bell, Check, CreditCard, Flame, Trophy } from 'lucide-react';
import {
  useGetAchievementsQuery,
  useGetAnnouncementsQuery,
  useGetCurrentSubscriptionQuery,
  useGetLeaderboardQuery,
  useGetNotificationsQuery,
  useGetPaymentHistoryQuery,
  useGetSubscriptionPlansQuery,
  useInitiateSubscriptionUpgradeMutation,
  useMarkNotificationReadMutation,
} from '@/services/api/platformOpsApi';
import {
  SAMPLE_ACHIEVEMENTS,
  SAMPLE_ANNOUNCEMENTS,
  SAMPLE_LEADERBOARD,
  SAMPLE_SUBSCRIPTION_PLANS,
} from '@/fixtures/publicDemoData';
import { useAppDispatch, useAppSelector } from '@/app/hooks/redux';
import { setCurrency } from '@/app/store/uiSlice';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardGridSkeleton,
  CardHeader,
  EndpointStatusBanner,
  ListRowsSkeleton,
  PricingGridSkeleton,
} from '@/components/common';
import { NativeSelect, NativeSelectOption } from '@/components/ui';
import { normalizeApiError } from '@/utils/apiError';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/utils/format';

export function LeaderboardPage() {
  const [scope, setScope] = useState<'weekly' | 'global'>('weekly');
  const [previewSample, setPreviewSample] = useState(false);
  const { data, error, isLoading, isFetching, refetch } = useGetLeaderboardQuery({ scope });
  const rows = data?.data ?? (previewSample ? SAMPLE_LEADERBOARD : []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Leaderboard &amp; Leagues</h1>
          <p className="text-sm text-slate-600">
            Compete fairly on backend-verified XP earned from tests, drills, and study consistency.
          </p>
        </div>
        <div className="flex gap-2">
          {(['weekly', 'global'] as const).map((sc) => (
            <Button
              key={sc}
              size="sm"
              variant={scope === sc ? 'primary' : 'outline'}
              onClick={() => setScope(sc)}
            >
              {sc === 'weekly' ? 'Weekly League' : 'Global All-Time'}
            </Button>
          ))}
        </div>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/leaderboard"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      {(isLoading || isFetching) && rows.length === 0 ? (
        <ListRowsSkeleton rows={5} />
      ) : (
        <Card>
          <CardContent className="p-0 divide-y divide-slate-100">
            {rows.map((entry) => (
              <div key={entry.userId} className="px-4 sm:px-5 py-4 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-3">
                  <span className="h-8 w-8 rounded-full bg-slate-900 text-white font-mono text-xs font-bold flex items-center justify-center">
                    #{entry.rank}
                  </span>
                  <div>
                    <p className="font-bold text-sm text-slate-900">{entry.name}</p>
                    <p className="text-xs text-slate-500">
                      {entry.league} · Est. Band {entry.estimatedBand.toFixed(1)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1 text-amber-600">
                    <Flame className="h-3.5 w-3.5" /> {entry.streakDays}d
                  </span>
                  <Badge tone="brand">
                    <Trophy className="h-3 w-3" /> {entry.xp.toLocaleString()} XP
                  </Badge>
                </div>
              </div>
            ))}
            {rows.length === 0 && (
              <div className="p-8 text-center text-xs text-slate-500">
                No leaderboard rankings loaded from server yet.
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function AchievementsPage() {
  const [previewSample, setPreviewSample] = useState(false);
  const { data, error, isLoading, isFetching, refetch } = useGetAchievementsQuery();
  const badges = data?.data ?? (previewSample ? SAMPLE_ACHIEVEMENTS : []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Achievements &amp; Milestones</h1>
        <p className="text-sm text-slate-600">
          Unlock badges by hitting study streaks, mock exam targets, and vocabulary goals.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/achievements"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      {(isLoading || isFetching) && badges.length === 0 ? (
        <CardGridSkeleton count={6} showFooter={false} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {badges.map((b) => (
            <Card key={b.id} className={b.unlocked ? 'border-mint-200 bg-mint-50/20' : ''}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge tone={b.unlocked ? 'mint' : 'neutral'}>
                    {b.unlocked ? 'Unlocked' : 'In Progress'}
                  </Badge>
                  <span className="font-mono text-xs font-bold text-brand-700">+{b.xpReward} XP</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-amber-600" />
                  <h2 className="font-bold text-slate-900 text-sm">{b.title}</h2>
                </div>
                <p className="text-xs text-slate-600">{b.description}</p>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-mint-600 rounded-full"
                    style={{
                      width: `${Math.min(100, Math.round((b.progressCurrent / Math.max(1, b.progressTarget)) * 100))}%`,
                    }}
                  />
                </div>
                <p className="text-[11px] font-mono text-slate-500">
                  {b.progressCurrent} / {b.progressTarget}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function SubscriptionPage() {
  const dispatch = useAppDispatch();
  const currency = useAppSelector((state) => state.ui.currency);
  const toast = useToast();
  const [provider, setProvider] = useState<'bkash' | 'nagad' | 'card' | 'paddle'>('bkash');
  const [previewSample, setPreviewSample] = useState(false);

  const {
    data: plansData,
    error: plansError,
    isLoading: loadingPlans,
    isFetching: fetchingPlans,
    refetch,
  } = useGetSubscriptionPlansQuery();
  const { data: currentSub } = useGetCurrentSubscriptionQuery();
  const {
    data: payments,
    isLoading: loadingPayments,
    isFetching: fetchingPayments,
  } = useGetPaymentHistoryQuery();
  const [checkout, { isLoading: upgrading }] = useInitiateSubscriptionUpgradeMutation();

  const plans = plansData?.data ?? (previewSample ? SAMPLE_SUBSCRIPTION_PLANS : []);

  const handleUpgrade = async (planId: string) => {
    try {
      const res = await checkout({ planId, paymentProvider: provider, currency }).unwrap();
      if (res.data?.checkoutUrl) {
        window.location.assign(res.data.checkoutUrl);
      } else {
        toast.info('Payment initiated', `Transaction ${res.data?.transactionId} status: ${res.data?.status}`);
      }
    } catch (err) {
      toast.error('Checkout endpoint unavailable', normalizeApiError(err).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Subscription &amp; Plans</h1>
          <p className="text-sm text-slate-600">
            Compare plans, select bKash/Nagad/Card/Paddle provider, and view verified payment history.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <div className="w-full sm:w-44">
            <NativeSelect
              value={provider}
              onChange={(e) => setProvider(e.target.value as typeof provider)}
              aria-label="Payment provider"
              className="text-xs font-medium"
            >
              <NativeSelectOption value="bkash">bKash (BDT Pass)</NativeSelectOption>
              <NativeSelectOption value="nagad">Nagad (BDT Pass)</NativeSelectOption>
              <NativeSelectOption value="card">Card Gateway</NativeSelectOption>
              <NativeSelectOption value="paddle">Paddle (Global USD)</NativeSelectOption>
            </NativeSelect>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => dispatch(setCurrency(currency === 'BDT' ? 'USD' : 'BDT'))}
          >
            Currency: {currency}
          </Button>
        </div>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/subscriptions/plans · GET /subscriptions/me · POST /subscriptions/checkout"
        isLiveConnected={Boolean(plansData?.data)}
        error={plansError}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      {currentSub?.data && (
        <Card className="border-mint-200 bg-mint-50/40">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <CreditCard className="h-5 w-5 text-mint-700" />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Active Plan: {currentSub.data.planName}
                </p>
                <p className="text-xs text-slate-600">
                  Expires: {currentSub.data.expiresAt ? new Date(currentSub.data.expiresAt).toLocaleDateString() : 'Never'}
                </p>
              </div>
            </div>
            <Badge tone="mint">{currentSub.data.status}</Badge>
          </CardContent>
        </Card>
      )}

      {(loadingPlans || fetchingPlans) && plans.length === 0 ? (
        <PricingGridSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((plan) => (
            <Card key={plan.id} className={cn('flex flex-col justify-between', plan.isPopular && 'border-brand-500')}>
              <CardContent className="p-5 space-y-3">
                <h2 className="font-bold text-slate-900">{plan.name}</h2>
                <p className="text-2xl font-extrabold font-mono">
                  {currency === 'BDT' ? `৳${plan.priceBdt.toLocaleString()}` : `$${plan.priceUsd}`}
                </p>
                {plan.limits && (
                  <p className="text-[11px] font-mono text-slate-500">
                    Mocks/mo: {plan.limits.mockTestsPerMonth ?? 'UNLIMITED'} · AI Writing:{' '}
                    {plan.limits.aiWritingEvaluations ?? 'UNLIMITED'}
                  </p>
                )}
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {plan.features.map((f) => (
                    <li key={f} className="flex gap-1.5">
                      <Check className="h-3.5 w-3.5 text-mint-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <div className="p-5 pt-0">
                <Button
                  className="w-full"
                  isLoading={upgrading}
                  variant={plan.isPopular ? 'primary' : 'outline'}
                  onClick={() => void handleUpgrade(plan.id)}
                >
                  {plan.priceUsd === 0 ? 'Current Free Tier' : 'Proceed to Checkout'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card>
        <CardHeader><h2 className="text-sm font-bold text-slate-900">Payment History</h2></CardHeader>
        <CardContent className="text-xs text-slate-600">
          {(loadingPayments || fetchingPayments) && !payments?.data ? (
            <ListRowsSkeleton rows={3} />
          ) : payments?.data?.length ? (
            <div className="space-y-2">
              {payments.data.map((tx) => (
                <div key={tx.id} className="flex justify-between border-b border-slate-100 pb-2">
                  <span>{tx.planName} ({tx.provider})</span>
                  <span className="font-mono">{tx.currency} {tx.amount} · {tx.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <p>No backend payment transactions found.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function NotificationsPage() {
  const toast = useToast();
  const [previewSample, setPreviewSample] = useState(false);
  const { data, error, isLoading, isFetching, refetch } = useGetNotificationsQuery();
  const { data: annData, isLoading: loadingAnnouncements } = useGetAnnouncementsQuery();
  const [markRead] = useMarkNotificationReadMutation();

  const announcements = annData?.data ?? (previewSample ? SAMPLE_ANNOUNCEMENTS : []);
  const notifications = data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Notifications &amp; Announcements</h1>
        <p className="text-sm text-slate-600">
          Platform notices, test evaluation alerts, and study reminders.
        </p>
      </div>

      <EndpointStatusBanner
        endpoint="GET /api/v1/notifications · GET /api/v1/announcements"
        isLiveConnected={Boolean(data?.data)}
        error={error}
        onRetry={() => void refetch()}
        samplePreviewEnabled={previewSample}
        onToggleSamplePreview={() => setPreviewSample((p) => !p)}
      />

      {announcements.length > 0 && (
        <div className="space-y-2">
          {announcements.map((a) => (
            <div key={a.id} className="rounded-xl border border-brand-200 bg-brand-50/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-brand-900">{a.title}</p>
                <Badge tone="brand">{a.severity}</Badge>
              </div>
              <p className="text-xs text-brand-800 mt-1">{a.message}</p>
            </div>
          ))}
        </div>
      )}

      <Card>
        <CardContent className="p-5 space-y-3">
          {(isLoading || isFetching || loadingAnnouncements) && notifications.length === 0 ? (
            <ListRowsSkeleton rows={4} />
          ) : notifications.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500 space-y-2">
              <Bell className="h-6 w-6 mx-auto text-slate-400" />
              <p>No personal notifications returned from server.</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div key={n.id} className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                  <p className="text-xs text-slate-600">{n.body}</p>
                </div>
                {!n.isRead && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      void markRead(n.id)
                        .unwrap()
                        .catch((err) => toast.error('Action failed', normalizeApiError(err).message))
                    }
                  >
                    Mark Read
                  </Button>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
