import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { createDeleteAccountSchema } from '../../utils/authValidation';

const CRITICAL_FIELDS = ['fullName', 'username', 'cpf', 'birthDate'];

export function AccountCriticalTab({ user, locale, copy, onAccountDeleted }) {
  const deleteAccount = useAuthStore((state) => state.deleteAccount);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const schema = useMemo(() => createDeleteAccountSchema(locale), [locale]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: { password: '' },
  });

  const getDisplayValue = (field) => {
    if (field === 'username') return `@${user.username}`;
    if (field === 'cpf') {
      return user.isForeigner || !user.cpf
        ? copy.critical.foreignerCpfLabel
        : user.cpf;
    }
    return user[field] || '—';
  };

  const onSubmitDelete = async (values) => {
    setDeleteError('');
    setDeleting(true);
    try {
      await deleteAccount({ password: values.password });
      onAccountDeleted?.();
    } catch (err) {
      const code = err?.code || err?.message;
      setDeleteError(copy.errors[code] || copy.errors.DELETE_ACCOUNT_FAILED);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 pb-2">
      <div className="flex items-start gap-2.5 border-l-2 border-gold-accent/70 bg-gold-accent/6 px-3.5 py-2.5 text-xs leading-relaxed text-[#D7D1C5]">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft"
          aria-hidden="true"
        />
        <p>{copy.critical.intro}</p>
      </div>

      <dl className="grid grid-cols-1 divide-y divide-alabaster/10 border-y border-alabaster/10 sm:grid-cols-2 sm:divide-y-0">
        {CRITICAL_FIELDS.map((field, idx) => (
          <div
            key={field}
            className={`py-3.5 ${
              idx >= 2 ? 'sm:border-t sm:border-alabaster/10' : ''
            } ${idx % 2 === 1 ? 'sm:border-l sm:border-alabaster/10 sm:pl-5' : 'sm:pr-5'}`}
          >
            <dt className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.16em] text-stone uppercase">
              <Lock className="h-3 w-3 text-gold-accent/80" aria-hidden="true" />
              <span>{copy.critical.fields[field]}</span>
            </dt>
            <dd className="mt-1 truncate font-editorial text-xl leading-tight text-alabaster-bright tabular-nums">
              {getDisplayValue(field)}
            </dd>
          </div>
        ))}
      </dl>

      <section>
        {!deleteOpen ? (
          <button
            type="button"
            onClick={() => {
              setDeleteOpen(true);
              setDeleteError('');
              reset();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.12em] text-danger-soft uppercase transition-colors hover:text-alabaster-bright cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.critical.deleteToggleOpen}</span>
          </button>
        ) : (
          <div className="space-y-3 border border-danger-soft/25 bg-[#2A1412]/28 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-[10.5px] font-medium tracking-[0.18em] text-danger-soft uppercase">
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.critical.deleteToggleOpen}</span>
              </p>

              <button
                type="button"
                onClick={() => {
                  setDeleteOpen(false);
                  setDeleteError('');
                  reset();
                }}
                className="text-[11px] font-medium tracking-widest text-[#C8C1B4] uppercase underline decoration-alabaster/30 underline-offset-2 hover:text-alabaster-bright cursor-pointer"
              >
                {copy.critical.deleteToggleClose}
              </button>
            </div>

            <p className="text-xs leading-relaxed text-[#C8C1B4]">
              {copy.critical.deleteSectionNote}
            </p>

            <form
              onSubmit={handleSubmit(onSubmitDelete)}
              noValidate
              className="space-y-3 border-t border-danger-soft/20 pt-3"
            >
              <div className="max-w-sm">
                <label
                  htmlFor="account-delete-password"
                  className="block text-xs text-[#E7E1D6]"
                >
                  {copy.critical.deletePasswordLabel}
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="account-delete-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder={copy.critical.deletePasswordPlaceholder}
                    aria-invalid={Boolean(errors.password)}
                    className="input-glass pr-9"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? copy.profile.hidePasswordAria
                        : copy.profile.showPasswordAria
                    }
                    className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#9C9689] hover:text-gold-soft cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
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

              {deleteError && (
                <p
                  role="alert"
                  className="flex items-center gap-1.5 text-xs text-danger-soft"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{deleteError}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={deleting}
                className="inline-flex h-10 items-center justify-center gap-2 border border-danger-soft/60 bg-[#5C231E]/85 px-4 text-xs font-medium tracking-[0.12em] text-alabaster-bright uppercase transition-colors hover:bg-[#7A2D26] disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {deleting
                    ? copy.critical.deletingBtn
                    : copy.critical.deleteConfirmBtn}
                </span>
              </button>
            </form>
          </div>
        )}
      </section>
    </div>
  );
}
