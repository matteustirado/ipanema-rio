import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Trash2,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { PasswordStrengthMeter } from '../../components/ui/PasswordStrengthMeter';
import { validateAvatarFile } from '../../utils/avatarValidator';
import {
  COUNTRY_DIAL_CODES,
  createPasswordChangeSchema,
  createProfileEditSchema,
  evaluatePasswordStrength,
  formatPhoneByCountry,
} from '../../utils/authValidation';
import { AvatarCropModal } from './AvatarCropModal';

export function AccountProfileTab({ user, initials, locale, copy, onLogout }) {
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const uploadAvatar = useAuthStore((state) => state.uploadAvatar);
  const removeAvatar = useAuthStore((state) => state.removeAvatar);
  const changePassword = useAuthStore((state) => state.changePassword);

  const fileInputRef = useRef(null);

  const [pendingAvatarFile, setPendingAvatarFile] = useState(null);
  const [avatarError, setAvatarError] = useState('');
  const [avatarRemoving, setAvatarRemoving] = useState(false);

  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState('');
  const [profileError, setProfileError] = useState('');

  const [passwordSectionOpen, setPasswordSectionOpen] = useState(false);
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmNewPass, setShowConfirmNewPass] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const profileSchema = useMemo(() => createProfileEditSchema(locale), [locale]);
  const passwordSchema = useMemo(() => createPasswordChangeSchema(locale), [locale]);

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    mode: 'onBlur',
    defaultValues: {
      email: user.email || '',
      phoneCountryCode: user.phoneCountryCode || '+55',
      phone: user.phone || '',
    },
  });

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    mode: 'onBlur',
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  const profileReset = profileForm.reset;
  useEffect(() => {
    profileReset({
      email: user.email || '',
      phoneCountryCode: user.phoneCountryCode || '+55',
      phone: user.phone || '',
    });
  }, [user.id, user.email, user.phoneCountryCode, user.phone, profileReset]);

  const phoneCountryCode = profileForm.watch('phoneCountryCode') || '+55';
  const phoneValue = profileForm.watch('phone') || '';
  const phoneField = profileForm.register('phone');

  const newPasswordValue = passwordForm.watch('newPassword') || '';
  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(newPasswordValue),
    [newPasswordValue]
  );

  const resolveErrorText = (err, fallbackKey) => {
    const code = err?.code || err?.message;
    return copy.errors[code] || copy.errors[fallbackKey];
  };

  const handleAvatarFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setAvatarError('');
    const check = await validateAvatarFile(file, locale);
    if (!check.valid) {
      setAvatarError(check.message);
      return;
    }

    setPendingAvatarFile(file);
  };

  const handleSaveCroppedAvatar = async (blob, filename) => {
    try {
      await uploadAvatar(blob, filename);
      setPendingAvatarFile(null);
    } catch (err) {
      throw new Error(resolveErrorText(err, 'INVALID_AVATAR'));
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarError('');
    setAvatarRemoving(true);
    try {
      await removeAvatar();
    } catch (err) {
      setAvatarError(resolveErrorText(err, 'UPDATE_FAILED'));
    } finally {
      setAvatarRemoving(false);
    }
  };

  const handleCountryCodeChange = (nextDial) => {
    profileForm.setValue('phoneCountryCode', nextDial, { shouldDirty: true });
    const currentPhone = profileForm.getValues('phone') || '';
    if (currentPhone) {
      profileForm.setValue(
        'phone',
        formatPhoneByCountry(currentPhone, nextDial),
        { shouldDirty: true }
      );
    }
  };

  const onSubmitProfile = async (values) => {
    setProfileError('');
    setProfileFeedback('');
    setProfileSaving(true);
    try {
      await updateProfile({
        email: values.email,
        phoneCountryCode: values.phoneCountryCode,
        phone: values.phone,
      });
      setProfileFeedback(copy.profile.profileSaved);
    } catch (err) {
      setProfileError(resolveErrorText(err, 'UPDATE_FAILED'));
    } finally {
      setProfileSaving(false);
    }
  };

  const onSubmitPassword = async (values) => {
    setPasswordError('');
    setPasswordFeedback('');
    setPasswordSaving(true);
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      passwordForm.reset();
      setPasswordFeedback(copy.profile.passwordSaved);
      setPasswordSectionOpen(false);
    } catch (err) {
      setPasswordError(resolveErrorText(err, 'PASSWORD_CHANGE_FAILED'));
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-2">
      <section className="flex flex-wrap items-center justify-between gap-4 border-b border-alabaster/10 pb-5">
        <div className="flex items-center gap-4">
          <div className="relative">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.fullName}
                className="h-16 w-16 rounded-full border border-gold-accent/65 object-cover"
              />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold-accent/55 bg-[#152E24]/85 font-editorial text-xl tracking-wider text-gold-soft">
                {initials}
              </span>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label={copy.profile.uploadPhoto}
              className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full border border-gold-accent bg-[#07120E] text-gold-soft transition-colors hover:bg-emerald-elevated cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-medium text-alabaster-bright">
              {copy.profile.photoTitle}
            </p>
            <p className="mt-0.5 text-[11px] text-[#9C9689]">
              {copy.profile.photoHint}
            </p>
            {avatarError && (
              <p className="mt-1 text-[11px] text-danger-soft">{avatarError}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleAvatarFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="button-glass h-9 min-h-0 px-3.5 py-0 text-[10.5px] uppercase"
          >
            {copy.profile.uploadPhoto}
          </button>
          {user.avatarUrl && (
            <button
              type="button"
              disabled={avatarRemoving}
              onClick={handleRemoveAvatar}
              className="inline-flex h-9 items-center gap-1 px-2 text-[10.5px] tracking-widest text-[#A7A092] uppercase transition-colors hover:text-danger-soft cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {avatarRemoving
                  ? copy.profile.removingPhoto
                  : copy.profile.removePhoto}
              </span>
            </button>
          )}
        </div>
      </section>

      <form
        onSubmit={profileForm.handleSubmit(onSubmitProfile)}
        noValidate
        className="space-y-4 border-b border-alabaster/10 pb-5"
      >
        <p className="text-[10.5px] font-medium tracking-[0.18em] text-gold-accent uppercase">
          {copy.profile.contactSection}
        </p>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="account-email" className="block text-xs text-[#C8C1B4]">
              {copy.profile.emailLabel}
            </label>
            <input
              id="account-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(profileForm.formState.errors.email)}
              className="input-glass mt-1.5"
              {...profileForm.register('email')}
            />
            {profileForm.formState.errors.email && (
              <p
                role="alert"
                className="mt-1 flex items-center gap-1 text-[11px] text-danger-soft"
              >
                <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{profileForm.formState.errors.email.message}</span>
              </p>
            )}
          </div>

          <div className="min-w-0">
            <label htmlFor="account-phone" className="block text-xs text-[#C8C1B4]">
              {copy.profile.phoneLabel}
            </label>
            <div className="mt-1.5 flex items-stretch gap-1.5">
              <div className="w-23 shrink-0">
                <select
                  aria-label={copy.profile.phoneCountryAria}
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
                  id="account-phone"
                  name={phoneField.name}
                  ref={phoneField.ref}
                  onBlur={phoneField.onBlur}
                  type="tel"
                  inputMode="tel"
                  maxLength={phoneCountryCode === '+55' ? 15 : 18}
                  placeholder={
                    phoneCountryCode === '+55'
                      ? copy.profile.phonePlaceholderBr
                      : copy.profile.phonePlaceholderIntl
                  }
                  value={phoneValue}
                  aria-invalid={Boolean(profileForm.formState.errors.phone)}
                  onChange={(e) =>
                    profileForm.setValue(
                      'phone',
                      formatPhoneByCountry(e.target.value, phoneCountryCode),
                      { shouldDirty: true }
                    )
                  }
                  className="input-glass tabular-nums"
                />
              </div>
            </div>
            {profileForm.formState.errors.phone && (
              <p
                role="alert"
                className="mt-1 flex items-center gap-1 text-[11px] text-danger-soft"
              >
                <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{profileForm.formState.errors.phone.message}</span>
              </p>
            )}
          </div>
        </div>

        {profileError && (
          <p role="alert" className="flex items-center gap-1.5 text-xs text-danger-soft">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{profileError}</span>
          </p>
        )}

        {profileFeedback && (
          <p role="status" className="flex items-center gap-1.5 text-xs text-[#6BD0A2]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{profileFeedback}</span>
          </p>
        )}

        <div>
          <button
            type="submit"
            disabled={profileSaving}
            className="btn-gold h-10 min-h-0 w-full justify-center px-5 py-0 text-xs sm:w-auto"
          >
            {profileSaving ? copy.profile.savingProfile : copy.profile.saveProfile}
          </button>
        </div>
      </form>

      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="hidden items-center gap-1.5 text-[10.5px] font-medium tracking-[0.18em] text-gold-accent uppercase lg:inline-flex">
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.profile.passwordSection}</span>
          </p>

          <button
            type="button"
            onClick={() => {
              setPasswordSectionOpen((prev) => !prev);
              setPasswordError('');
              setPasswordFeedback('');
              passwordForm.reset();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.12em] text-gold-soft uppercase transition-colors hover:text-alabaster-bright cursor-pointer lg:text-[11px] lg:tracking-widest lg:underline lg:decoration-gold-accent/60 lg:underline-offset-2"
          >
            <KeyRound className="h-3.5 w-3.5 shrink-0 lg:hidden" aria-hidden="true" />
            <span className="lg:hidden">
              {passwordSectionOpen
                ? copy.profile.passwordToggleClose
                : copy.profile.passwordSection}
            </span>
            <span className="hidden lg:inline">
              {passwordSectionOpen
                ? copy.profile.passwordToggleClose
                : copy.profile.passwordToggleOpen}
            </span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.12em] text-danger-soft uppercase transition-colors hover:text-alabaster-bright cursor-pointer lg:hidden"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.logoutBtn}</span>
          </button>
        </div>

        {passwordFeedback && !passwordSectionOpen && (
          <p role="status" className="flex items-center gap-1.5 text-xs text-[#6BD0A2]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{passwordFeedback}</span>
          </p>
        )}

        {passwordSectionOpen && (
          <form
            onSubmit={passwordForm.handleSubmit(onSubmitPassword)}
            noValidate
            className="space-y-3.5 pt-1"
          >
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div className="min-w-0">
                <label
                  htmlFor="account-current-pass"
                  className="block truncate text-xs text-[#C8C1B4]"
                >
                  {copy.profile.currentPasswordLabel}
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="account-current-pass"
                    type={showCurrentPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder={copy.profile.currentPasswordPlaceholder}
                    className="input-glass pr-9"
                    {...passwordForm.register('currentPassword')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPass((p) => !p)}
                    aria-label={
                      showCurrentPass
                        ? copy.profile.hidePasswordAria
                        : copy.profile.showPasswordAria
                    }
                    className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#9C9689] hover:text-gold-soft cursor-pointer"
                  >
                    {showCurrentPass ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {passwordForm.formState.errors.currentPassword && (
                  <p className="mt-1 text-[11px] text-danger-soft">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                )}
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="account-new-pass"
                  className="block truncate text-xs text-[#C8C1B4]"
                >
                  {copy.profile.newPasswordLabel}
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="account-new-pass"
                    type={showNewPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={copy.profile.newPasswordPlaceholder}
                    className="input-glass pr-9"
                    {...passwordForm.register('newPassword')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass((p) => !p)}
                    aria-label={
                      showNewPass
                        ? copy.profile.hidePasswordAria
                        : copy.profile.showPasswordAria
                    }
                    className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#9C9689] hover:text-gold-soft cursor-pointer"
                  >
                    {showNewPass ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <PasswordStrengthMeter
                  strength={passwordStrength}
                  ariaLabel={copy.profile.passwordStrengthAria}
                  labels={copy.profile.strengthLabels}
                  compact
                />

                {passwordForm.formState.errors.newPassword && (
                  <p className="mt-1 text-[11px] text-danger-soft">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="account-confirm-new-pass"
                  className="block truncate text-xs text-[#C8C1B4]"
                >
                  {copy.profile.confirmNewPasswordLabel}
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="account-confirm-new-pass"
                    type={showConfirmNewPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={copy.profile.confirmNewPasswordPlaceholder}
                    className="input-glass pr-9"
                    {...passwordForm.register('confirmNewPassword')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmNewPass((p) => !p)}
                    aria-label={
                      showConfirmNewPass
                        ? copy.profile.hidePasswordAria
                        : copy.profile.showPasswordAria
                    }
                    className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-[#9C9689] hover:text-gold-soft cursor-pointer"
                  >
                    {showConfirmNewPass ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {passwordForm.formState.errors.confirmNewPassword && (
                  <p className="mt-1 text-[11px] text-danger-soft">
                    {passwordForm.formState.errors.confirmNewPassword.message}
                  </p>
                )}
              </div>
            </div>

            {passwordError && (
              <p role="alert" className="flex items-center gap-1.5 text-xs text-danger-soft">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{passwordError}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={passwordSaving}
              className="btn-gold h-10 min-h-0 w-full justify-center px-5 py-0 text-xs sm:w-auto"
            >
              {passwordSaving
                ? copy.profile.savingPassword
                : copy.profile.savePassword}
            </button>
          </form>
        )}
      </section>

      {pendingAvatarFile && (
        <AvatarCropModal
          file={pendingAvatarFile}
          copy={copy.avatarCrop}
          onCancel={() => setPendingAvatarFile(null)}
          onSaveBlob={handleSaveCroppedAvatar}
        />
      )}
    </div>
  );
}
  