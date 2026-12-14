import { AlertCircle, ChevronDown } from 'lucide-react';
import {
  COUNTRY_DIAL_CODES,
  formatPhoneByDdi,
  getDialPlaceholder,
} from '../../utils/phoneMask';
import { useCopy } from '../../i18n/useTranslation';
import { CONTACT_COPY } from './contactCopy';

export function PhoneFieldGroup({ register, watch, setValue, errors, idPrefix }) {
  const copy = useCopy(CONTACT_COPY).phone;
  const currentDdi = watch('ddi') || '+55';
  const currentPhone = watch('phone') || '';
  const ddiField = register('ddi');
  const phoneField = register('phone');
  const errorId = `${idPrefix}-phone-error`;

  const handleDdiChange = (event) => {
    const nextDdi = event.target.value;
    setValue('ddi', nextDdi, { shouldValidate: true, shouldDirty: true });
    if (currentPhone) {
      setValue('phone', formatPhoneByDdi(currentPhone, nextDdi), {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  const handlePhoneChange = (event) => {
    const formatted = formatPhoneByDdi(event.target.value, currentDdi);
    setValue('phone', formatted, { shouldValidate: true, shouldDirty: true });
  };

  return (
    <div className="min-w-0">
      <label htmlFor={`${idPrefix}-phone`} className="block text-xs text-[#C8C1B4]">
        {copy.label}
      </label>

      <div className="input-group-glass mt-1">
        <div className="relative flex w-24 shrink-0 items-center border-r border-alabaster/12">
          <select
            id={`${idPrefix}-ddi`}
            name={ddiField.name}
            ref={ddiField.ref}
            onBlur={ddiField.onBlur}
            aria-label={copy.ddiAria}
            value={currentDdi}
            onChange={handleDdiChange}
            className="h-full w-full appearance-none bg-transparent pl-2.5 pr-6 text-xs font-medium text-gold-soft tabular-nums focus:outline-none cursor-pointer"
          >
            {COUNTRY_DIAL_CODES.map((country) => (
              <option
                key={country.code}
                value={country.code}
                className="bg-[#07120E] text-alabaster-bright"
              >
                {country.iso} {country.code}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-gold-accent/80"
            aria-hidden="true"
          />
        </div>

        <input
          id={`${idPrefix}-phone`}
          name={phoneField.name}
          ref={phoneField.ref}
          onBlur={phoneField.onBlur}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={getDialPlaceholder(currentDdi)}
          value={currentPhone}
          onChange={handlePhoneChange}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? errorId : undefined}
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base text-alabaster-bright placeholder:text-[#6B675E] tabular-nums focus:outline-none sm:text-sm"
        />
      </div>

      {errors.phone && (
        <p
          id={errorId}
          role="alert"
          className="mt-1 flex items-center gap-1.5 text-xs text-danger-soft"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{errors.phone.message}</span>
        </p>
      )}
    </div>
  );
}