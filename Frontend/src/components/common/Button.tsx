import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { Button as ShadcnButton } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type ButtonVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'destructive'
  | 'mint'
  | 'link';
export type ButtonSize = 'sm' | 'md' | 'default' | 'lg' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantMap: Record<
  ButtonVariant,
  'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'mint' | 'link'
> = {
  default: 'default',
  primary: 'default',
  secondary: 'secondary',
  outline: 'outline',
  ghost: 'ghost',
  danger: 'destructive',
  destructive: 'destructive',
  mint: 'mint',
  link: 'link',
};

const sizeMap: Record<ButtonSize, 'sm' | 'default' | 'lg' | 'icon'> = {
  sm: 'sm',
  md: 'default',
  default: 'default',
  lg: 'lg',
  icon: 'icon',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  children,
  className,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <ShadcnButton
      type={type}
      variant={variantMap[variant]}
      size={sizeMap[size]}
      disabled={disabled || isLoading}
      className={cn(
        variant === 'secondary' && 'bg-slate-900 text-white hover:bg-slate-800',
        size === 'md' && 'h-10 px-4 rounded-lg',
        size === 'lg' && 'h-11 px-5 rounded-xl font-semibold',
        className
      )}
      {...props}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : leftIcon}
      {children}
      {!isLoading && rightIcon}
    </ShadcnButton>
  );
}
