import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, CheckCircle2, KeyRound, Mail, ShieldCheck } from 'lucide-react';
import {
  useForgotPasswordMutation,
  useLoginMutation,
  useRegisterMutation,
  useResendVerificationMutation,
  useResetPasswordMutation,
  useSendOtpMutation,
  useVerifyEmailMutation,
  useVerifyOtpMutation,
} from '@/services/api/authApi';
import { BrandLogo, Button, Card, CardContent } from '@/components/common';
import { PasswordField, TextField } from '@/components/forms/FormFields';
import { Checkbox, Input } from '@/components/ui';
import { normalizeApiError } from '@/utils/apiError';
import { getHomeRouteForRole } from '@/utils/format';
import { useToast } from '@/hooks/useToast';

const passwordRule = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[A-Z]/, 'Must include at least one uppercase letter')
  .regex(/[a-z]/, 'Must include at least one lowercase letter')
  .regex(/[0-9]/, 'Must include at least one number')
  .regex(/[^A-Za-z0-9]/, 'Must include at least one special character');

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
    username: z
      .string()
      .trim()
      .regex(/^[a-zA-Z0-9_]{3,50}$/, '3–50 chars: letters, numbers, underscores')
      .optional()
      .or(z.literal('')),
    email: z.string().trim().email('Enter a valid email address'),
    phone: z
      .string()
      .trim()
      .regex(/^\+[1-9]\d{7,14}$/, 'Use E.164 format e.g. +8801712345678')
      .optional()
      .or(z.literal('')),
    password: passwordRule,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

function AuthFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex">
            <BrandLogo />
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-600">{subtitle}</p>
        </div>
        <Card className="shadow-card">
          <CardContent className="p-6 space-y-5">{children}</CardContent>
        </Card>
      </div>
    </div>
  );
}

function ApiErrorAlert({ error }: { error: unknown }) {
  if (!error) return null;
  const parsed = normalizeApiError(error);
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 space-y-1">
      <div className="flex items-start gap-2 font-semibold">
        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
        <span>{parsed.message}</span>
      </div>
      {parsed.errors && parsed.errors.length > 0 && (
        <ul className="list-disc pl-6 space-y-0.5">
          {parsed.errors.map((e, i) => (
            <li key={i}>
              {e.field ? `${e.field}: ` : ''}
              {e.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [login, { isLoading, error }] = useLoginMutation();

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { rememberMe: false },
  });
  const rememberMe = Boolean(watch('rememberMe'));

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    try {
      const response = await login(values).unwrap();
      toast.success('Signed in successfully');
      const from = (location.state as { from?: string } | null)?.from;
      const roleHome = getHomeRouteForRole(response.data?.user?.role);
      navigate(from || roleHome, { replace: true });
    } catch {
      // handled by ApiErrorAlert
    }
  };

  return (
    <AuthFrame
      title="Sign in to ScholarBand"
      subtitle="Access your IELTS study workspace, mock tests, or administrative console."
    >
      <ApiErrorAlert error={error} />
      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-4">
        <TextField
          label="Email Address"
          type="email"
          placeholder="student@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordField
          label="Password"
          placeholder="Enter your password"
          error={errors.password?.message}
          {...register('password')}
        />
        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex items-center gap-2 text-muted-foreground cursor-pointer">
            <Checkbox
              checked={rememberMe}
              onCheckedChange={(checked) => setValue('rememberMe', Boolean(checked))}
            />
            Keep session for 30 days
          </label>
          <Link to="/forgot-password" className="text-brand-600 font-medium hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" isLoading={isLoading} className="w-full" size="lg">
          Sign In
        </Button>
      </form>

      <div className="pt-4 border-t border-slate-100 flex flex-col gap-2 text-center text-xs text-slate-600">
        <span>
          New to ScholarBand?{' '}
          <Link to="/register" className="text-brand-600 font-semibold hover:underline">
            Create an account
          </Link>
        </span>
        <div className="flex justify-center gap-4">
          <Link to="/verify-email" className="hover:underline">Verify Email</Link>
          <Link to="/verify-otp" className="hover:underline">Verify via OTP</Link>
        </div>
      </div>
    </AuthFrame>
  );
}

export function RegisterPage() {
  const toast = useToast();
  const [registerUser, { isLoading, error }] = useRegisterMutation();
  const [devToken, setDevToken] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    try {
      const payload = {
        name: values.name,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
        ...(values.username ? { username: values.username } : {}),
        ...(values.phone ? { phone: values.phone } : {}),
      };
      const res = await registerUser(payload).unwrap();
      setRegisteredEmail(values.email);
      setDevToken(res.data?.developmentToken ?? null);
      toast.success('Registration submitted', res.message);
    } catch {
      // handled by ApiErrorAlert
    }
  };

  if (registeredEmail) {
    return (
      <AuthFrame
        title="Verify Your Email"
        subtitle={`Account created for ${registeredEmail}.`}
      >
        <div className="rounded-xl border border-mint-200 bg-mint-50 p-4 text-xs text-mint-900 space-y-2">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4 text-mint-600" />
            Registration completed on PostgreSQL backend
          </div>
          <p>
            Your account status starts as <strong>PENDING</strong> until email verification or OTP
            verification completes.
          </p>
          {devToken && (
            <div className="pt-2 space-y-2">
              <p className="font-semibold">Development Verification Token Returned by Backend:</p>
              <code className="block break-all rounded bg-white p-2 border border-mint-200 font-mono text-[11px]">
                {devToken}
              </code>
              <Link to={`/verify-email?token=${encodeURIComponent(devToken)}`}>
                <Button size="sm" variant="mint" className="w-full">
                  Verify Now with Token
                </Button>
              </Link>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Link to="/verify-email">
            <Button variant="outline" className="w-full">
              Go to Email Verification Page
            </Button>
          </Link>
          <Link to="/login">
            <Button variant="ghost" className="w-full">
              Back to Sign In
            </Button>
          </Link>
        </div>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      title="Create Student Account"
      subtitle="Register once to unlock practice tracking, study plans, and test history."
    >
      <ApiErrorAlert error={error} />
      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-3.5">
        <TextField
          label="Full Name"
          placeholder="Tariq Rahman"
          error={errors.name?.message}
          {...register('name')}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <TextField
            label="Username (Optional)"
            placeholder="tariq_ielts"
            error={errors.username?.message}
            {...register('username')}
          />
          <TextField
            label="Phone E.164 (Optional)"
            placeholder="+8801712345678"
            error={errors.phone?.message}
            {...register('phone')}
          />
        </div>
        <TextField
          label="Email Address"
          type="email"
          placeholder="tariq@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordField
          label="Password"
          placeholder="Min 8 chars, upper/lower/number/symbol"
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordField
          label="Confirm Password"
          placeholder="Repeat password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" isLoading={isLoading} className="w-full" size="lg">
          Register Account
        </Button>
      </form>
      <p className="text-center text-xs text-slate-600 pt-2 border-t border-slate-100">
        Already registered?{' '}
        <Link to="/login" className="text-brand-600 font-semibold hover:underline">
          Sign In
        </Link>
      </p>
    </AuthFrame>
  );
}

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [token, setToken] = useState(params.get('token') || '');
  const [resendEmail, setResendEmail] = useState('');
  const [verifyEmail, { isLoading, error }] = useVerifyEmailMutation();
  const [resend, { isLoading: resending, data: resendData, error: resendError }] =
    useResendVerificationMutation();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await verifyEmail({ token: token.trim() }).unwrap();
      toast.success('Email Verified', res.message);
      navigate('/login');
    } catch {
      // handled by ApiErrorAlert
    }
  };

  return (
    <AuthFrame
      title="Email Verification"
      subtitle="Enter the 64-character verification token sent to your email."
    >
      <ApiErrorAlert error={error || resendError} />
      <form onSubmit={(e) => void handleVerify(e)} className="space-y-4">
        <TextField
          label="Verification Token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="64-character hex verification token"
          required
        />
        <Button type="submit" isLoading={isLoading} className="w-full" leftIcon={<Mail className="h-4 w-4" />}>
          Verify Email
        </Button>
      </form>

      <div className="pt-4 border-t border-border/70 space-y-3">
        <p className="text-xs font-semibold text-foreground">Need a fresh verification token?</p>
        <div className="flex gap-2">
          <Input
            type="email"
            value={resendEmail}
            onChange={(e) => setResendEmail(e.target.value)}
            placeholder="Your registered email"
            className="flex-1 text-xs"
          />
          <Button
            size="sm"
            variant="outline"
            isLoading={resending}
            onClick={() => void resend({ email: resendEmail })}
          >
            Resend
          </Button>
        </div>
        {resendData?.data?.developmentToken && (
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => setToken(resendData.data!.developmentToken!)}
            className="h-auto p-0 text-xs"
          >
            Fill returned development token
          </Button>
        )}
      </div>
    </AuthFrame>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [forgot, { isLoading, data, error, isSuccess }] = useForgotPasswordMutation();

  return (
    <AuthFrame
      title="Reset Your Password"
      subtitle="Request a single-use password reset token via POST /api/v1/auth/forgot-password."
    >
      <ApiErrorAlert error={error} />
      {isSuccess && (
        <div className="rounded-lg border border-mint-200 bg-mint-50 p-3 text-xs text-mint-900 space-y-2">
          <p className="font-semibold">{data?.message}</p>
          {data?.data?.developmentToken && (
            <Link to={`/reset-password?token=${encodeURIComponent(data.data.developmentToken)}`}>
              <Button size="sm" variant="mint" className="w-full">
                Continue to Reset Password (Dev Token)
              </Button>
            </Link>
          )}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void forgot({ email });
        }}
        className="space-y-4"
      >
        <TextField
          label="Account Email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="student@example.com"
        />
        <Button type="submit" isLoading={isLoading} className="w-full" leftIcon={<KeyRound className="h-4 w-4" />}>
          Send Reset Challenge
        </Button>
      </form>
      <Link to="/login" className="block text-center text-xs text-brand-600 hover:underline">
        Return to Sign In
      </Link>
    </AuthFrame>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [token, setToken] = useState(params.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [reset, { isLoading, error }] = useResetPasswordMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await reset({ token, password, confirmPassword }).unwrap();
      toast.success('Password Reset', res.message);
      navigate('/login');
    } catch {
      // handled by alert
    }
  };

  return (
    <AuthFrame
      title="Set New Password"
      subtitle="Submit your reset token and strong replacement password."
    >
      <ApiErrorAlert error={error} />
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <TextField
          label="Reset Token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          required
        />
        <PasswordField
          label="New Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <PasswordField
          label="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
        <Button type="submit" isLoading={isLoading} className="w-full">
          Update Password
        </Button>
      </form>
    </AuthFrame>
  );
}

export function VerifyOtpPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [sendOtp, { isLoading: sending, data: sendData, error: sendError }] = useSendOtpMutation();
  const [verifyOtp, { isLoading: verifying, error: verifyError }] = useVerifyOtpMutation();

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await verifyOtp({ email, otp }).unwrap();
      toast.success('OTP Verified', res.message);
      navigate('/login');
    } catch {
      // handled by alert
    }
  };

  return (
    <AuthFrame
      title="OTP Verification"
      subtitle="Request and verify a 6-digit email OTP code."
    >
      <ApiErrorAlert error={sendError || verifyError} />
      <div className="space-y-4">
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <TextField
              label="Registered Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
            />
          </div>
          <Button
            variant="outline"
            isLoading={sending}
            onClick={() => void sendOtp({ email })}
          >
            Send OTP
          </Button>
        </div>

        {sendData?.data?.developmentToken && (
          <p className="text-xs text-mint-700 bg-mint-50 border border-mint-200 rounded-lg p-2.5">
            Dev OTP code: <strong className="font-mono">{sendData.data.developmentToken}</strong>
          </p>
        )}

        <form onSubmit={(e) => void handleVerify(e)} className="space-y-4">
          <TextField
            label="6-Digit OTP"
            value={otp}
            maxLength={6}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="123456"
            required
          />
          <Button
            type="submit"
            isLoading={verifying}
            className="w-full"
            leftIcon={<ShieldCheck className="h-4 w-4" />}
          >
            Verify OTP
          </Button>
        </form>
      </div>
    </AuthFrame>
  );
}
