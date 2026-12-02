import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/app/hooks/redux';
import { setCurrency } from '@/app/store/uiSlice';
import { useGetSubscriptionPlansQuery } from '@/services/api/platformOpsApi';
import { SAMPLE_SUBSCRIPTION_PLANS } from '@/fixtures/publicDemoData';
import {
  Badge,
  Button,
  Card,
  CardContent,
  EndpointStatusBanner,
  PricingGridSkeleton,
} from '@/components/common';
import { cn } from '@/utils/format';

export function PublicPricingPage() {
  const dispatch = useAppDispatch();
  const currency = useAppSelector((state) => state.ui.currency);
  const { data, error, isLoading, isFetching, refetch } = useGetSubscriptionPlansQuery();
  const plans = data?.data?.length ? data.data : SAMPLE_SUBSCRIPTION_PLANS;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <Badge tone="brand">Pricing &amp; Plans</Badge>
          <h1 className="text-3xl font-extrabold text-slate-900">
            Simple Preparation Passes in BDT &amp; USD
          </h1>
          <p className="text-sm text-slate-600">
            Prepaid fixed-term access with transparent AI evaluation quotas. Payments are processed
            strictly through configured backend payment endpoints.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-border p-1 bg-muted/60">
          {(['BDT', 'USD'] as const).map((cur) => (
            <Button
              key={cur}
              type="button"
              size="sm"
              variant={currency === cur ? 'primary' : 'ghost'}
              onClick={() => dispatch(setCurrency(cur))}
              className="px-3.5 h-8 rounded-lg text-xs"
            >
              {cur}
            </Button>
          ))}
        </div>
      </div>

      {error && (
        <EndpointStatusBanner
          endpoint="GET /api/v1/subscriptions/plans"
          error={error}
          samplePreviewEnabled
          onRetry={() => void refetch()}
          contractSummary="Returns configured SubscriptionPlan[] in data."
        />
      )}

      {(isLoading || isFetching) && !data?.data ? (
        <PricingGridSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={cn(
                'flex flex-col justify-between',
                plan.isPopular && 'border-brand-500 ring-2 ring-brand-500/20'
              )}
            >
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-slate-900">{plan.name}</h2>
                  {plan.isPopular && <Badge tone="brand">Recommended</Badge>}
                </div>
                <p className="text-2xl font-extrabold font-mono text-slate-900">
                  {currency === 'BDT' ? `৳${plan.priceBdt.toLocaleString()}` : `$${plan.priceUsd}`}
                  <span className="text-xs font-sans font-normal text-slate-500">
                    {' '}/ {plan.billingCycleDays}d
                  </span>
                </p>
                <p className="text-xs text-slate-600">{plan.description}</p>
                {plan.limits && (
                  <p className="text-[11px] font-mono text-slate-500">
                    Mocks/mo: {plan.limits.mockTestsPerMonth ?? 'UNLIMITED'} · AI Writing:{' '}
                    {plan.limits.aiWritingEvaluations ?? 'UNLIMITED'}
                  </p>
                )}
                <ul className="space-y-2 text-xs text-slate-700 border-t border-slate-100 pt-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-mint-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <div className="p-5 pt-0">
                <Link to="/register">
                  <Button variant={plan.isPopular ? 'primary' : 'outline'} className="w-full">
                    Get Started
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function LegalPage({ type }: { type: 'terms' | 'privacy' }) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <Badge tone="neutral">Legal &amp; Compliance</Badge>
      <h1 className="text-3xl font-extrabold text-slate-900">
        {type === 'terms' ? 'Terms of Service' : 'Privacy & Security Policy'}
      </h1>
      <Card>
        <CardContent className="p-6 space-y-4 text-sm text-slate-700 leading-relaxed">
          {type === 'terms' ? (
            <>
              <p>
                ScholarBand IELTS is an independent examination preparation suite. Practice tests,
                computer-delivered simulations, and AI band estimates are educational aids and do
                not replace official IELTS examinations administered by authorised partners.
              </p>
              <p>
                Account privileges, role-based access controls, and subscription entitlements are
                enforced server-side via REST API authorization policies.
              </p>
            </>
          ) : (
            <>
              <p>
                Authentication sessions use HTTP-only signed cookies or bearer tokens managed by the
                PostgreSQL-backed backend with HMAC-hashed refresh token rotation and strict input
                sanitization.
              </p>
              <p>
                Users may review their login history or permanently delete their account and profile
                assets from Account Settings.
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
