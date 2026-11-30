import type { HTMLAttributes, ReactNode } from 'react';
import {
  Card as ShadcnCard,
  CardHeader as ShadcnCardHeader,
  CardContent as ShadcnCardContent,
} from '@/components/ui/card';
import { Badge as ShadcnBadge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <ShadcnCard className={cn('shadow-soft border-border/80', className)} {...props}>
      {children}
    </ShadcnCard>
  );
}

export function CardHeader({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <ShadcnCardHeader className={cn('px-5 py-4 border-b border-border/60 space-y-0', className)}>
      {children}
    </ShadcnCardHeader>
  );
}

export function CardContent({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <ShadcnCardContent className={cn('p-5', className)}>{children}</ShadcnCardContent>;
}

type BadgeTone = 'neutral' | 'brand' | 'mint' | 'amber' | 'red' | 'slate';

const badgeVariantMap: Record<
  BadgeTone,
  'secondary' | 'brand' | 'mint' | 'amber' | 'destructive' | 'default'
> = {
  neutral: 'secondary',
  brand: 'brand',
  mint: 'mint',
  amber: 'amber',
  red: 'destructive',
  slate: 'default',
};

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <ShadcnBadge
      variant={badgeVariantMap[tone]}
      className={cn(
        'rounded-full font-medium',
        tone === 'slate' && 'bg-slate-900 text-white hover:bg-slate-900',
        className
      )}
    >
      {children}
    </ShadcnBadge>
  );
}
