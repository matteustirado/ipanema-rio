import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  AtSign,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { PasswordStrengthMeter } from '../../components/ui/PasswordStrengthMeter';
import {
  COUNTRY_DIAL_CODES,
  createRegisterSchema,
  evaluatePasswordStrength,
  formatBirthDateInput,
  formatCpfInput,
  formatPhoneByCountry,
  sanitizeUsernameInput,
} from '../../utils/authValidation';

export function RegisterForm({ locale, copy, onSuccess }) {
  const registerAction = useAuthStore((state) => state.register);
  const checkUsernameAvailable = useAuthStore(
    (state) => state.checkUsernameAvailable
  );

  const [registerStep, setRegisterStep] = useState(1);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isCheckingStep, setIsCheckingStep] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const schema = useMemo(() => createRegisterSchema(locale), [locale]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    getValues,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      fullName: '',
      username: '',
      isForeigner: false,
      cpf: '',
      birthDate: '',
      email: '',
      phoneCountryCode: '+55',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const errorsRef = useRef(errors);
  errorsRef.current = errors;

  useEffect(() => {
    const errorKeys = Object.keys(errorsRef.current);
    if (errorKeys.length > 0) {
      trigger(errorKeys);
    }
  }, [locale, trigger]);

  const usernameValue = watch('username') || '';
  const isForeigner = Boolean(watch('isForeigner'));
  const cpfValue = watch('cpf') || '';
  const birthDateValue = watch('birthDate') || '';
  const phoneCountryCode = watch('phoneCountryCode') || '+55';
  const phoneValue = watch('phone') || '';
  const regPasswordValue = watch('password') || '';

  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(regPasswordValue),
    [regPasswordValue]
  );

  const usernameField = register('username');
  const cpfField = register('cpf');
  const birthDateField = register('birthDate');
  const phoneField = register('phone');

  const handleUsernameBlur = async (event) => {
    usernameField.onBlur(event);
    const validFormat = await trigger('username');
    if (!validFormat) return;

    const currentUsername = getValues('username');
    const available = await checkUsernameAvailable(currentUsername);
    if (!available) {
      setError('username', {
        type: 'manual',
        message: copy.errors.USERNAME_TAKEN,
      });
    }
  };

  const handleForeignerToggle = (checked) => {
    setValue('isForeigner', checked, { shouldDirty: true });
    if (checked) {
      setValue('cpf', '', { shouldValidate: false });
      clearErrors('cpf');
    }
  };

  const handleCountryCodeChange = (nextDial) => {
    setValue('phoneCountryCode', nextDial, { shouldDirty: true });
    const currentPhone = getValues('phone') || '';
    if (currentPhone) {
      setValue('phone', formatPhoneByCountry(currentPhone, nextDial), {
        shouldDirty: true,
      });
    }
    if (errors.phone) {
      trigger('phone');
    }
  };

  const handleNextStep = async () => {
    setAuthError('');
    const fieldsToValidate = isForeigner
      ? ['fullName', 'username', 'birthDate']
      : ['fullName', 'username', 'cpf', 'birthDate'];

    const valid = await trigger(fieldsToValidate);
    if (!valid) return;

    setIsCheckingStep(true);
    try {
      const currentUsername = getValues('username');
      const available = await checkUsernameAvailable(currentUsername);
      if (!available) {
        setError('username', {
          type: 'manual',
          message: copy.errors.USERNAME_TAKEN,
        });
        return;
      }
      setRegisterStep(2);
    } finally {
      setIsCheckingStep(false);
    }
  };

  const onSubmit = async (values) => {
    setAuthError('');
    setIsSubmitting(true);
    try {
      await registerAction(values);
      onSuccess?.();
    } catch (err) {
      const code = err?.code || err?.message;
      if (code === 'USERNAME_TAKEN') {
        setRegisterStep(1);
        setError('username', {
          type: 'manual',
          message: copy.errors.USERNAME_TAKEN,
        });
        return;
      }
      if (code === 'CPF_TAKEN') {
        setRegisterStep(1);
        setError('cpf', {
          type: 'manual',
          message: copy.errors.CPF_TAKEN,
        });
        return;
      }
      setAuthError(copy.errors[code] || copy.errors.REGISTER_FAILED);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex min-h-0 flex-1 flex-col justify-between gap-3.5 lg:min-h-88 lg:flex-none lg:justify-between lg:gap-4"
    >
      <div className="no-scrollbar min-h-0 flex-1 space-y-3.5 overflow-y-auto overscroll-contain lg:flex-none lg:overflow-visible lg:space-y-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10.5px] font-medium tracking-[0.16em] text-gold-soft uppercase">
            {registerStep === 1
              ? copy.register.step1Label
              : copy.register.step2Label}
          </p>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span
              className={`h-1 w-7 ${
                registerStep === 1 ? 'bg-gold-soft' : 'bg-gold-accent/40'
              }`}
            />
            <span
              className={`h-1 w-7 ${
                registerStep === 2 ? 'bg-gold-soft' : 'bg-alabaster/15'
              }`}
            />
          </div>
        </div>

        {registerStep === 1 ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <div className="min-w-0">
              <label
                htmlFor="auth-reg-fullName"
                className="block truncate text-xs text-[#C8C1B4]"
              >
                {copy.register.fullNameLabel}
              </label>
              <input
                id="auth-reg-fullName"
                type="text"
                autoComplete="name"
                placeholder={copy.register.fullNamePlaceholder}
                aria-invalid={Boolean(errors.fullName)}
                className="input-glass mt-1.5"
                {...register('fullName')}
              />
              {errors.fullName && (
                <p
                  role="alert"
                  className="mt-1 flex items-center gap-1 text-[11px] text-danger-soft"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{errors.fullName.message}</span>
                </p>
              )}
            </div>

            <div className="min-w-0">
              <label
                htmlFor="auth-reg-username"
                className="block truncate text-xs text-[#C8C1B4]"
              >
                {copy.register.usernameLabel}
              </label>
              <div className="relative mt-1.5">
                <AtSign
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-gold-accent"
                  aria-hidden="true"
                />
                <input
                  id="auth-reg-username"
                  name={usernameField.name}
                  ref={usernameField.ref}
                  onBlur={handleUsernameBlur}
                  type="text"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  placeholder={copy.register.usernamePlaceholder}
                  value={usernameValue}
                  aria-invalid={Boolean(errors.username)}
                  onChange={(e) => {
                    if (errors.username) clearErrors('username');
                    setValue('username', sanitizeUsernameInput(e.target.value), {
                      shouldDirty: true,
                    });
                  }}
                  className="input-glass pl-8.5"
                />
              </div>
              {errors.username && (
                <p
                  role="alert"
                  className="mt-1 flex items-center gap-1 text-[11px] text-danger-soft"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{errors.username.message}</span>
                </p>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="auth-reg-cpf"
                  className="shrink-0 text-xs text-[#C8C1B4]"
                >
                  {copy.register.cpfLabel}
                </label>
                <label
                  htmlFor="auth-reg-foreigner"
                  className="inline-flex min-w-0 items-center gap-1.5 text-[10.5px] text-[#A7A092] transition-colors hover:text-gold-soft cursor-pointer"
                >
                  <input
                    id="auth-reg-foreigner"
                    type="checkbox"
                    checked={isForeigner}
                    onChange={(e) => handleForeignerToggle(e.target.checked)}
                    className="h-3.5 w-3.5 shrink-0 accent-gold-accent cursor-pointer"
                  />
                  <span className="truncate">{copy.register.foreignerLabel}</span>
                </label>
              </div>

              <input
                id="auth-reg-cpf"
                name={cpfField.name}
                ref={cpfField.ref}
                onBlur={cpfField.onBlur}
                type="text"
                inputMode="numeric"
                maxLength={14}
                disabled={isForeigner}
                placeholder={
                  isForeigner
                    ? copy.register.cpfForeignerPlaceholder
                    : copy.register.cpfPlaceholder
                }
                value={cpfValue}
                aria-invalid={Boolean(errors.cpf)}
                onChange={(e) =>
                  setValue('cpf', formatCpfInput(e.target.value), {
                    shouldDirty: true,
                  })
                }
                className={`input-glass mt-1.5 tabular-nums ${
                  isForeigner ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              />
              {errors.cpf && !isForeigner && (
                <p
                  role="alert"
                  className="mt-1 flex items-center gap-1 text-[11px] text-danger-soft"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{errors.cpf.message}</span>
                </p>
              )}
            </div>

            <div className="min-w-0">
              <label
                htmlFor="auth-reg-birthDate"
                className="block truncate text-xs text-[#C8C1B4]"
              >
                {copy.register.birthLabel}
              </label>
              <input
                id="auth-reg-birthDate"
                name={birthDateField.name}
                ref={birthDateField.ref}
                onBlur={birthDateField.onBlur}
                type="text"
                inputMode="numeric"
                autoComplete="bday"
                maxLength={10}
                placeholder={copy.register.birthPlaceholder}
                value={birthDateValue}
                aria-invalid={Boolean(errors.birthDate)}
                onChange={(e) =>
                  setValue('birthDate', formatBirthDateInput(e.target.value), {
                    shouldDirty: true,
                  })
                }
                className="input-glass mt-1.5 tabular-nums"
              />
              {errors.birthDate && (
                <p
                  role="alert"
                  className="mt-1 flex items-center gap-1 text-[11px] text-danger-soft"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{errors.birthDate.message}</span>
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <div className="min-w-0">
              <label
                htmlFor="auth-reg-email"
                className="block truncate text-xs text-[#C8C1B4]"
              >
                {copy.register.emailLabel}
              </label>
              <input
                id="auth-reg-email"
                type="email"
                autoComplete="email"
                placeholder={copy.register.emailPlaceholder}
                aria-invalid={Boolean(errors.email)}
                className="input-glass mt-1.5"
                {...register('email')}
              />
              {errors.email && (
                <p
                  role="alert"
                  className="mt-1 flex items-center gap-1 text-[11px] text-danger-soft"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{errors.email.message}</span>
                </p>
              )}
            </div>

            <div className="min-w-0">
              <label
                htmlFor="auth-reg-phone"
                className="block truncate text-xs text-[#C8C1B4]"
              >
                {copy.register.phoneLabel}
              </label>
              <div className="mt-1.5 flex items-stretch gap-1.5">
                <div className="w-23 shrink-0">
                  <select
                    id="auth-reg-phone-country"
                    aria-label={copy.register.phoneCountryAria}
                    value={phoneCountryCode}
                    onChange={(e) => handleCountryCodeChange(e.target.value)}
                    className="input-glass h-full px-2 text-xs tabular-nums cursor-pointer"
                  >
                    {COUNTRY_DIAL_CODES.map((item) => (
                      <option
                        key={item.iso}
                        value={item.dial}
                        className="bg-[#07120E] text-alabaster-bright"
                      >
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-0 flex-1">
                  <input
                    id="auth-reg-phone"
                    name={phoneField.name}
                    ref={phoneField.ref}
                    onBlur={phoneField.onBlur}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    maxLength={phoneCountryCode === '+55' ? 15 : 18}
                    placeholder={
                      phoneCountryCode === '+55'
                        ? copy.register.phonePlaceholderBr
                        : copy.register.phonePlaceholderIntl
                    }
                    value={phoneValue}
                    aria-invalid={Boolean(errors.phone)}
                    onChange={(e) =>
                      setValue(
                        'phone',
                        formatPhoneByCountry(e.target.value, phoneCountryCode),
                        { shouldDirty: true }
                      )
                    }
                    className="input-glass tabular-nums"
                  />
                </div>
              </div>
              {errors.phone && (
                <p
                  role="alert"
                  className="mt-1 flex items-center gap-1 text-[11px] text-danger-soft"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{errors.phone.message}</span>
                </p>
              )}
            </div>

            <div className="min-w-0">
              <label
                htmlFor="auth-reg-password"
                className="block truncate text-xs text-[#C8C1B4]"
              >
                {copy.register.passwordLabel}
              </label>
              <div className="relative mt-1.5">
                <input
                  id="auth-reg-password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder={copy.register.passwordPlaceholder}
                  aria-invalid={Boolean(errors.password)}
                  className="input-glass pr-9"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((prev) => !prev)}
                  aria-label={
                    showPass
                      ? copy.login.hidePasswordAria
                      : copy.login.showPasswordAria
                  }
                  className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#9C9689] transition-colors hover:text-gold-soft cursor-pointer"
                >
                  {showPass ? (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <PasswordStrengthMeter
                strength={passwordStrength}
                ariaLabel={copy.register.passwordStrengthAria}
                labels={copy.register.strengthLabels}
              />

              {errors.password && (
                <p
                  role="alert"
                  className="mt-1 flex items-center gap-1 text-[11px] text-danger-soft"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{errors.password.message}</span>
                </p>
              )}
            </div>

            <div className="min-w-0">
              <label
                htmlFor="auth-reg-confirmPassword"
                className="block truncate text-xs text-[#C8C1B4]"
              >
                {copy.register.confirmPasswordLabel}
              </label>
              <div className="relative mt-1.5">
                <input
                  id="auth-reg-confirmPassword"
                  type={showConfirmPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder={copy.register.confirmPasswordPlaceholder}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  className="input-glass pr-9"
                  {...register('confirmPassword')}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass((prev) => !prev)}
                  aria-label={
                    showConfirmPass
                      ? copy.login.hidePasswordAria
                      : copy.login.showPasswordAria
                  }
                  className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#9C9689] transition-colors hover:text-gold-soft cursor-pointer"
                >
                  {showConfirmPass ? (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p
                  role="alert"
                  className="mt-1 flex items-center gap-1 text-[11px] text-danger-soft"
                >
                  <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{errors.confirmPassword.message}</span>
                </p>
              )}
            </div>
          </div>
        )}

        {authError && (
          <div
            role="alert"
            className="flex items-start gap-2 border border-danger-soft/35 bg-[#2A1412]/70 p-2.5 text-xs text-danger-soft"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{authError}</span>
          </div>
        )}
      </div>

      <div className="shrink-0 space-y-2.5 pt-1">
        {registerStep === 1 ? (
          <button
            type="button"
            disabled={isCheckingStep}
            onClick={handleNextStep}
            className="btn-gold h-11 min-h-0 w-full justify-center px-6 py-0 text-xs sm:w-auto"
          >
            <span>
              {isCheckingStep
                ? copy.register.checkingStep
                : copy.register.nextStep}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : (
          <div className="grid grid-cols-[auto_1fr] gap-2.5 sm:flex sm:items-center">
            <button
              type="button"
              onClick={() => {
                setAuthError('');
                setRegisterStep(1);
              }}
              className="button-glass h-11 min-h-0 gap-1.5 px-4 py-0 text-xs uppercase"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.register.prevStep}</span>
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-gold h-11 min-h-0 w-full justify-center px-6 py-0 text-xs sm:w-auto"
            >
              <span>
                {isSubmitting ? copy.register.submitting : copy.register.submit}
              </span>
            </button>
          </div>
        )}

        <p className="min-h-8 text-[10.5px] leading-snug text-stone">
          {registerStep === 1
            ? copy.register.step1Disclaimer
            : copy.register.step2Disclaimer}
        </p>
      </div>
    </form>
  );
}