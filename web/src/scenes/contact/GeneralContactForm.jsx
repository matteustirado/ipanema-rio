import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useContactMessage } from '../../hooks/useSiteMutations';
import { useAuthStore } from '../../store/useAuthStore';
import {
  GENERAL_CONTACT_TOPICS,
  createGeneralContactSchema,
} from '../../utils/schemas';
import { useCopy, useLocale } from '../../i18n/useTranslation';
import { CONTACT_COPY } from './contactCopy';
import { PhoneFieldGroup } from './PhoneFieldGroup';

export function GeneralContactForm() {
  const contactMutation = useContactMessage();
  const user = useAuthStore((state) => state.user);
  const { locale } = useLocale();
  const copy = useCopy(CONTACT_COPY).general;
  const [submitted, setSubmitted] = useState(null);

  const schema = useMemo(() => createGeneralContactSchema(locale), [locale]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    trigger,
    formState: { errors, dirtyFields },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      fullName: user?.fullName || '',
      email: user?.email || '',
      ddi: user?.phoneCountryCode || '+55',
      phone: user?.phone || '',
      topic: 'Dúvidas Gerais',
      message: '',
    },
  });

  const errorsRef = useRef(errors);
  errorsRef.current = errors;

  const dirtyFieldsRef = useRef(dirtyFields);
  dirtyFieldsRef.current = dirtyFields;

  useEffect(() => {
    const errorFields = Object.keys(errorsRef.current);
    if (errorFields.length > 0) {
      trigger(errorFields);
    }
  }, [locale, trigger]);

  useEffect(() => {
    if (!user) return;
    if (!dirtyFieldsRef.current.fullName && user.fullName) {
      setValue('fullName', user.fullName);
    }
    if (!dirtyFieldsRef.current.email && user.email) {
      setValue('email', user.email);
    }
    if (!dirtyFieldsRef.current.ddi && user.phoneCountryCode) {
      setValue('ddi', user.phoneCountryCode);
    }
    if (!dirtyFieldsRef.current.phone && user.phone) {
      setValue('phone', user.phone);
    }
  }, [user, setValue]);

  const messageValue = watch('message') || '';

  const onSubmit = async (values) => {
    try {
      const response = await contactMutation.mutateAsync({
        ...values,
        locale,
        clientId: user?.id ?? null,
        username: user?.username ?? null,
      });
      setSubmitted({
        ...response,
        fullName: values.fullName,
        email: values.email,
      });
    } catch {
      return;
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-1 flex-col justify-center gap-5 py-3">
        <div className="flex items-start gap-3 border-y border-gold-accent/35 py-5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-soft" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[11px] tracking-[0.2em] text-gold-accent uppercase">
              {copy.sentEyebrow}
            </p>
            <h3 className="mt-1 font-editorial text-2xl text-alabaster-bright">
              {copy.protocolLabel}{' '}
              <span className="tabular-nums text-gold-soft">{submitted.protocol}</span>
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#C8C1B4] wrap-break-word">
              {copy.sentBody(submitted.fullName, submitted.email)}
            </p>
          </div>
        </div>
        <div>
          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              contactMutation.reset();
              reset({
                fullName: user?.fullName || '',
                email: user?.email || '',
                ddi: user?.phoneCountryCode || '+55',
                phone: user?.phone || '',
                topic: 'Dúvidas Gerais',
                message: '',
              });
            }}
            className="button-glass w-full px-4 py-2.5 text-xs uppercase sm:w-auto"
          >
            {copy.sendAnother}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-1 flex-col justify-between gap-4"
    >
      <div className="flex flex-1 flex-col gap-3.5 sm:gap-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <div className="min-w-0">
            <label htmlFor="general-fullName" className="block text-xs text-[#C8C1B4]">
              {copy.fullNameLabel}
            </label>
            <input
              id="general-fullName"
              type="text"
              autoComplete="name"
              placeholder={copy.fullNamePlaceholder}
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? 'general-fullName-error' : undefined}
              className="input-glass mt-1"
              {...register('fullName')}
            />
            {errors.fullName && (
              <p
                id="general-fullName-error"
                role="alert"
                className="mt-1 flex items-center gap-1.5 text-xs text-danger-soft"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.fullName.message}</span>
              </p>
            )}
          </div>

          <div className="min-w-0">
            <label htmlFor="general-topic" className="block text-xs text-[#C8C1B4]">
              {copy.topicLabel}
            </label>
            <select id="general-topic" className="input-glass mt-1" {...register('topic')}>
              {GENERAL_CONTACT_TOPICS.map((topic) => (
                <option
                  key={topic}
                  value={topic}
                  className="bg-[#07120E] text-alabaster-bright"
                >
                  {copy.topics[topic] || topic}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label htmlFor="general-email" className="block text-xs text-[#C8C1B4]">
              {copy.emailLabel}
            </label>
            <input
              id="general-email"
              type="email"
              autoComplete="email"
              placeholder={copy.emailPlaceholder}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'general-email-error' : undefined}
              className="input-glass mt-1"
              {...register('email')}
            />
            {errors.email && (
              <p
                id="general-email-error"
                role="alert"
                className="mt-1 flex items-center gap-1.5 text-xs text-danger-soft"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.email.message}</span>
              </p>
            )}
          </div>

          <PhoneFieldGroup
            register={register}
            watch={watch}
            setValue={setValue}
            errors={errors}
            idPrefix="general"
          />
        </div>

        <div className="flex flex-col lg:flex-1">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="general-message" className="block text-xs text-[#C8C1B4]">
              {copy.messageLabel}
            </label>
            <span className="text-[10px] text-stone tabular-nums">
              {messageValue.length}/600
            </span>
          </div>
          <textarea
            id="general-message"
            rows={2}
            maxLength={600}
            placeholder={copy.messagePlaceholder}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'general-message-error' : undefined}
            className="input-glass textarea-fixed mt-1 min-h-14 sm:min-h-24 lg:min-h-35 lg:flex-1"
            {...register('message')}
          />
          {errors.message && (
            <p
              id="general-message-error"
              role="alert"
              className="mt-1 flex items-center gap-1.5 text-xs text-danger-soft"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.message.message}</span>
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3 pt-1">
        {contactMutation.isError && (
          <div
            role="alert"
            className="flex items-start gap-2 border border-danger-soft/35 bg-[#2A1412]/70 p-3 text-xs text-danger-soft"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {locale === 'pt'
                ? contactMutation.error?.message || copy.submitErrorFallback
                : copy.submitErrorFallback}
            </span>
          </div>
        )}

        <button
          type="submit"
          disabled={contactMutation.isPending}
          className="btn-gold w-full px-6 py-2.5 text-xs sm:w-auto"
        >
          {contactMutation.isPending ? copy.submitting : copy.submit}
        </button>
      </div>
    </form>
  );
}