import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { UseFormRegister, UseFormSetValue } from 'react-hook-form';
import { ExpirationSelector } from './ExpirationSelector';
import { useConfig } from '@shared/hooks/useConfig';

// FilmOrbit Safe: the decryption key is always generated, so the form has no
// generate-key toggle and no custom password field.
type SecretFormFields = {
  expiration: string;
  oneTime: boolean;
};

interface SecretOptionsProps<T extends SecretFormFields> {
  register: UseFormRegister<T>;
  setValue: UseFormSetValue<T>;
  oneTime: boolean;
  setOneTime: (value: boolean) => void;
  requireAuth: boolean;
  setRequireAuth: (value: boolean) => void;
  readReceipt?: boolean;
  setReadReceipt?: (value: boolean) => void;
  expirationLabel?: string;
  expiration: string;
}

export function SecretOptions<T extends SecretFormFields>({
  register: registerProp,
  setValue: setValueProp,
  oneTime,
  setOneTime,
  requireAuth,
  setRequireAuth,
  readReceipt,
  setReadReceipt,
  expirationLabel,
  expiration,
}: SecretOptionsProps<T>) {
  const register = registerProp as unknown as UseFormRegister<SecretFormFields>;
  const setValue = setValueProp as unknown as UseFormSetValue<SecretFormFields>;
  const { t } = useTranslation();
  const config = useConfig();
  // FilmOrbit Safe: ids for the short explanations under each option.
  const helpId = useId();
  const helpClass = 'ps-11 pe-2 -mt-1 text-sm text-base-content/70';

  return (
    <>
      <ExpirationSelector
        value={expiration}
        onChange={value => setValue('expiration', value)}
        legend={expirationLabel}
      />
      <p className="mt-2 text-sm text-base-content/70">
        {t('filmorbit.helpExpiration')}
      </p>

      <div className="mt-6 space-y-3">
        {!config?.FORCE_ONETIME_SECRETS && (
          <div>
            <label className="cursor-pointer flex items-center space-x-3 p-2 rounded-field hover:bg-base-200 transition-colors">
              <input
                type="checkbox"
                className="checkbox checkbox-primary"
                aria-describedby={`${helpId}-oneTime`}
                {...register('oneTime')}
                checked={oneTime}
                onChange={() => setOneTime(!oneTime)}
              />
              <span className="label-text font-medium">
                {t('create.inputOneTimeLabel')}
              </span>
            </label>
            <p id={`${helpId}-oneTime`} className={helpClass}>
              {t('filmorbit.helpOneTime')}
            </p>
          </div>
        )}
        {config?.OIDC_ENABLED && (
          <label className="cursor-pointer flex items-center space-x-3 p-2 rounded-field hover:bg-base-200 transition-colors">
            <input
              type="checkbox"
              className="checkbox checkbox-primary"
              checked={requireAuth}
              onChange={() => setRequireAuth(!requireAuth)}
            />
            <span className="label-text font-medium">
              {t('create.inputRequireAuthLabel')}
            </span>
          </label>
        )}
        {config?.READ_RECEIPTS && setReadReceipt && (
          <label className="cursor-pointer flex items-center space-x-3 p-2 rounded-field hover:bg-base-200 transition-colors">
            <input
              type="checkbox"
              className="checkbox checkbox-primary"
              checked={readReceipt}
              onChange={() => setReadReceipt(!readReceipt)}
            />
            <span className="label-text font-medium">
              {t('create.inputReadReceiptLabel')}
            </span>
          </label>
        )}
      </div>
    </>
  );
}
