import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { createLoginSchema } from '../../utils/authValidation';

export function LoginForm({ locale, copy, onSuccess, onSwitchToRegister }) {
  const loginAction = useAuthStore((state) => state.login);

  const [showPassword, setShowPassword] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const schema = useMemo(() => createLoginSchema(locale), [locale]);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: { identifier: '', password: '' },
  });

  const errorsRef = useRef(errors);
  errorsRef.current = errors;

  useEffect(() => {
    const errorKeys = Object.keys(errorsRef.current);
    if (errorKeys.length > 0) {
      trigger(errorKeys);
    }
  }, [locale, trigger]);

  const onSubmit = async (values) => {
    setAuthError('');
    setIsSubmitting(true);
    try {
      await loginAction(values);
      onSuccess?.();
    } catch (err) {
      const code = err?.code || err?.message;
      setAuthError(copy.errors[code] || copy.errors.LOGIN_FAILED);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex min-h-0 flex-1 flex-col justify-between gap-4 lg:flex-none lg:space-y-5"
    >
      <div className="no-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain lg:flex-none lg:overflow-visible">
        <div>
          <label
            htmlFor="auth-login-identifier"
            className="block text-xs text-[#C8C1B4]"
          >
            {copy.login.identifierLabel}
          </label>
          <input
            id="auth-login-identifier"
            type="text"
            autoComplete="username"
            placeholder={copy.login.identifierPlaceholder}
            aria-invalid={Boolean(errors.identifier)}
            className="input-glass mt-1.5"
            {...register('identifier')}
          />
          {errors.identifier && (
            <p
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-danger-soft"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.identifier.message}</span>
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="auth-login-password"
              className="block text-xs text-[#C8C1B4]"
            >
              {copy.login.passwordLabel}
            </label>
            <button
              type="button"
              aria-expanded={forgotPasswordOpen}
              onClick={() => setForgotPasswordOpen((prev) => !prev)}
              className="text-[11px] text-gold-soft underline decoration-gold-accent/60 underline-offset-2 transition-colors hover:text-alabaster-bright cursor-pointer"
            >
              {copy.login.forgotPassword}
            </button>
          </div>

          <div className="relative mt-1.5">
            <input
              id="auth-login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder={copy.login.passwordPlaceholder}
              aria-invalid={Boolean(errors.password)}
              className="input-glass pr-11"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword
                  ? copy.login.hidePasswordAria
                  : copy.login.showPasswordAria
              }
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#9C9689] transition-colors hover:text-gold-soft cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {errors.password && (
            <p
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs text-danger-soft"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.password.message}</span>
            </p>
          )}

          {forgotPasswordOpen && (
            <div
              role="note"
              className="mt-2.5 flex items-start gap-2 border-l-2 border-gold-accent bg-gold-accent/[0.07] px-3 py-2 text-[11.5px] leading-relaxed text-[#DFD8CA]"
            >
              <ShieldCheck
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-soft"
                aria-hidden="true"
              />
              <span>{copy.login.forgotPasswordGuidance}</span>
            </div>
          )}
        </div>

        {authError && (
          <div
            role="alert"
            className="flex items-start gap-2 border border-danger-soft/35 bg-[#2A1412]/70 p-3 text-xs text-danger-soft"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{authError}</span>
          </div>
        )}
      </div>

      <div className="shrink-0 space-y-3 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-gold h-11 min-h-0 w-full justify-center px-6 py-0 text-xs sm:w-auto"
        >
          <span>{isSubmitting ? copy.login.submitting : copy.login.submit}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <p className="text-xs text-[#9C9689]">
          {copy.login.switchPrefix}{' '}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-medium text-gold-soft underline decoration-gold-accent/60 underline-offset-2 hover:text-alabaster-bright cursor-pointer"
          >
            {copy.login.switchAction}
          </button>
        </p>
      </div>
    </form>
  );
}