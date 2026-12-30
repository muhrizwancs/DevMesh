import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  type ForgotPasswordFormValues,
  type LoginFormValues,
  type RegisterFormValues,
  type ResetPasswordFormValues,
} from '@/src/validations/auth';
import { authService } from '@/src/services/auth-service';

function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const { navigate, mode } = useApp();

  return (
    <div className="min-h-screen bg-[#0B1020] flex flex-col justify-between px-6 py-8">
      <div className="mx-auto w-full max-w-md flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-2 text-sm text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to DevMesh
        </button>
        <span className="text-xs text-[#94A3B8]">
          {mode === 'live' ? 'Live C# API' : 'Local Preview Sandbox'}
        </span>
      </div>

      <div className="mx-auto w-full max-w-md my-10">
        <div className="rounded-2xl border border-[#263449] bg-[#161F32] p-8">
          <p className="font-display text-lg font-bold tracking-tight text-[#F8FAFC]">DevMesh</p>
          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#F8FAFC]">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-[#94A3B8] leading-relaxed">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>

      <p className="text-center text-xs text-[#94A3B8]">
        {mode === 'live'
          ? 'Authenticated via ASP.NET Core JWT Bearer tokens.'
          : 'Local preview hashes passwords in-browser with SHA-256. Connect DevMesh.API for SQL Server + PBKDF2-SHA512.'}
      </p>
    </div>
  );
}

const inputClass =
  'mt-1.5 w-full rounded-lg border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#8B5CF6] focus:outline-none transition-colors';

function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs text-[#FCA5A5]">
      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#EF4444]" />
      <span>{message}</span>
    </div>
  );
}

export function LoginPage() {
  const { login, navigate } = useApp();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login(values.email, values.password);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  };

  return (
    <AuthShell
      title="Sign in to your studio"
      subtitle="Access your API projects, workflows, and execution history."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && <ErrorAlert message={serverError} />}
        <div>
          <label htmlFor="login-email" className="block text-xs font-medium text-[#F8FAFC]">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="developer@company.com"
            className={inputClass}
            {...register('email')}
          />
          {errors.email && <p className="mt-1 text-xs text-[#EF4444]">{errors.email.message}</p>}
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="block text-xs font-medium text-[#F8FAFC]">
              Password
            </label>
            <button
              type="button"
              onClick={() => navigate('forgot-password')}
              className="text-xs text-[#8B5CF6] hover:text-[#A78BFA] transition-colors"
            >
              Forgot password?
            </button>
          </div>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            className={inputClass}
            {...register('password')}
          />
          {errors.password && <p className="mt-1 text-xs text-[#EF4444]">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#7C3AED] transition-colors disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="pt-2 text-center text-xs text-[#94A3B8]">
          New to DevMesh?{' '}
          <button
            type="button"
            onClick={() => navigate('register')}
            className="font-medium text-[#8B5CF6] hover:text-[#A78BFA]"
          >
            Create an account
          </button>
        </p>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register: registerUser, navigate } = useApp();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await registerUser(values.fullName, values.email, values.password);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Registration failed.');
    }
  };

  return (
    <AuthShell
      title="Create your workspace"
      subtitle="Register to start organizing API projects and building integrations."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && <ErrorAlert message={serverError} />}
        <div>
          <label htmlFor="reg-name" className="block text-xs font-medium text-[#F8FAFC]">
            Full name
          </label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            placeholder="Alex Rivera"
            className={inputClass}
            {...register('fullName')}
          />
          {errors.fullName && <p className="mt-1 text-xs text-[#EF4444]">{errors.fullName.message}</p>}
        </div>
        <div>
          <label htmlFor="reg-email" className="block text-xs font-medium text-[#F8FAFC]">
            Email address
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="alex@company.com"
            className={inputClass}
            {...register('email')}
          />
          {errors.email && <p className="mt-1 text-xs text-[#EF4444]">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="reg-password" className="block text-xs font-medium text-[#F8FAFC]">
            Password
          </label>
          <input
            id="reg-password"
            type="password"
            autoComplete="new-password"
            placeholder="Min 8 chars, 1 uppercase, 1 number"
            className={inputClass}
            {...register('password')}
          />
          {errors.password && <p className="mt-1 text-xs text-[#EF4444]">{errors.password.message}</p>}
        </div>
        <div>
          <label htmlFor="reg-confirm" className="block text-xs font-medium text-[#F8FAFC]">
            Confirm password
          </label>
          <input
            id="reg-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter password"
            className={inputClass}
            {...register('confirmPassword')}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-[#EF4444]">{errors.confirmPassword.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#7C3AED] transition-colors disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>

        <p className="pt-2 text-center text-xs text-[#94A3B8]">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => navigate('login')}
            className="font-medium text-[#8B5CF6] hover:text-[#A78BFA]"
          >
            Sign in
          </button>
        </p>
      </form>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const { mode, navigate } = useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const [result, setResult] = useState<{ message: string; previewToken?: string } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError(null);
    try {
      const res = await authService.forgotPassword(values.email, mode);
      setResult(res);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to process reset request.');
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your account email and we will generate password reset instructions."
    >
      {result ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-[#22C55E]/40 bg-[#22C55E]/10 px-3.5 py-3 text-xs text-[#BBF7D0]">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#22C55E]" />
            <div>
              <p>{result.message}</p>
              {result.previewToken && (
                <p className="mt-2 font-mono text-[#F8FAFC]">
                  Preview token: {result.previewToken}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('reset-password')}
            className="w-full rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#7C3AED] transition-colors"
          >
            Enter reset token
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {serverError && <ErrorAlert message={serverError} />}
          <div>
            <label htmlFor="forgot-email" className="block text-xs font-medium text-[#F8FAFC]">
              Email address
            </label>
            <input
              id="forgot-email"
              type="email"
              placeholder="developer@company.com"
              className={inputClass}
              {...register('email')}
            />
            {errors.email && <p className="mt-1 text-xs text-[#EF4444]">{errors.email.message}</p>}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#7C3AED] transition-colors disabled:opacity-60"
          >
            {isSubmitting ? 'Sending…' : 'Send reset instructions'}
          </button>
        </form>
      )}
      <p className="mt-5 text-center text-xs text-[#94A3B8]">
        <button
          type="button"
          onClick={() => navigate('login')}
          className="font-medium text-[#8B5CF6] hover:text-[#A78BFA]"
        >
          Return to sign in
        </button>
      </p>
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const { mode, navigate } = useApp();
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setServerError(null);
    try {
      const res = await authService.resetPassword(values.token, values.newPassword, mode);
      setDone(res.message);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to reset password.');
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Provide your reset token and choose a strong new password."
    >
      {done ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-[#22C55E]/40 bg-[#22C55E]/10 px-3.5 py-3 text-xs text-[#BBF7D0]">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#22C55E]" />
            <span>{done}</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('login')}
            className="w-full rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#7C3AED] transition-colors"
          >
            Sign in
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {serverError && <ErrorAlert message={serverError} />}
          <div>
            <label htmlFor="reset-token" className="block text-xs font-medium text-[#F8FAFC]">
              Reset token
            </label>
            <input
              id="reset-token"
              type="text"
              placeholder="DM-RESET-482910"
              className={`${inputClass} font-mono`}
              {...register('token')}
            />
            {errors.token && <p className="mt-1 text-xs text-[#EF4444]">{errors.token.message}</p>}
          </div>
          <div>
            <label htmlFor="reset-pw" className="block text-xs font-medium text-[#F8FAFC]">
              New password
            </label>
            <input
              id="reset-pw"
              type="password"
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              className={inputClass}
              {...register('newPassword')}
            />
            {errors.newPassword && (
              <p className="mt-1 text-xs text-[#EF4444]">{errors.newPassword.message}</p>
            )}
          </div>
          <div>
            <label htmlFor="reset-confirm" className="block text-xs font-medium text-[#F8FAFC]">
              Confirm new password
            </label>
            <input
              id="reset-confirm"
              type="password"
              placeholder="Re-enter password"
              className={inputClass}
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-[#EF4444]">{errors.confirmPassword.message}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#7C3AED] transition-colors disabled:opacity-60"
          >
            {isSubmitting ? 'Updating…' : 'Update password'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
