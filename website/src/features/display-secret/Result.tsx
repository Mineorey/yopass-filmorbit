import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { useConfig } from '@shared/hooks/useConfig';
import { useCopy } from '@shared/hooks/useCopy';
import {
  CheckCircleIcon,
  CheckIcon,
  CopyIcon,
  InfoIcon,
} from '@shared/components/icons';
import ReceiptStatus from '@features/display-secret/ReceiptStatus';
import ValueBox from '@shared/components/ValueBox';

interface ResultProps {
  password: string;
  uuid: string;
  prefix: string;
  customPassword: boolean;
  oneTime: boolean;
  receiptToken?: string;
}

function CopyButton({
  copied,
  onClick,
  title,
  label,
  copyLabel,
  copiedLabel,
  size = 'sm',
}: {
  copied: boolean;
  onClick: () => void;
  title: string;
  label: string;
  copyLabel: string;
  copiedLabel: string;
  size?: 'sm' | 'md';
}) {
  return (
    <button
      type="button"
      className={`btn ${size === 'sm' ? 'btn-sm self-start sm:mt-1' : 'w-full sm:w-auto sm:mt-0.5'} font-medium transition-all duration-200 shrink-0 ${copied ? 'btn-success animate-copy-confirm' : 'btn-primary'}`}
      onClick={onClick}
      title={title}
      aria-label={label}
    >
      {copied ? (
        <CheckIcon className="size-4" />
      ) : (
        <CopyIcon className="size-4" />
      )}
      {copied ? copiedLabel : copyLabel}
    </button>
  );
}

// FilmOrbit Safe: the result page leads with the one-click link (all most
// customers need) and groups short link and key as the optional, safer way.
function Result({
  password,
  uuid,
  prefix,
  customPassword,
  oneTime,
  receiptToken,
}: ResultProps) {
  const { t } = useTranslation();
  const config = useConfig();
  const id = useId();
  const baseURL = config.PUBLIC_URL
    ? config.PUBLIC_URL.replace(/\/$/, '')
    : window.location.origin;
  const oneClickLink = `${baseURL}/#/${prefix}/${uuid}/${password}`;
  const shortLink = `${baseURL}/#/${prefix}/${uuid}`;
  const { copy, isCopied } = useCopy();
  // A custom password must never end up in a link, so it also hides the
  // one-click link (the form no longer offers one, upstream still might).
  const showOneClick = !config.DISABLE_ONE_CLICK_LINK && !customPassword;

  const separateSteps = [
    {
      key: 'shortLink',
      label: t('result.rowLabelShortLink'),
      value: shortLink,
      title: 'Copy short link',
      copyLabel: t('filmorbit.copyShortLink'),
    },
    {
      key: 'password',
      label: t('result.rowLabelDecryptionKey'),
      value: password,
      title: 'Copy decryption key',
      copyLabel: t('filmorbit.copyKey'),
    },
  ];

  return (
    <>
      <div className="flex items-center gap-3 mb-4">
        <CheckCircleIcon className="h-7 w-7 text-success animate-result-icon" />
        <h2 className="text-2xl font-medium tracking-tight animate-result-enter">
          {t('result.title')}
        </h2>
      </div>
      {oneTime && (
        <div
          role="note"
          className="alert alert-warning mb-6 py-3 shadow-sm animate-result-enter"
          style={{ animationDelay: '50ms' }}
        >
          <InfoIcon className="w-5 h-5 shrink-0" />
          <p className="text-sm">
            <span className="font-semibold">{t('result.reminderTitle')}:</span>{' '}
            {t('filmorbit.reminderText')}
          </p>
        </div>
      )}

      {showOneClick && (
        <section
          aria-labelledby={`${id}-send`}
          className="mb-6 p-5 sm:p-6 rounded-box border-2 border-primary bg-primary/5 shadow-sm animate-result-enter"
          style={{ animationDelay: '100ms' }}
        >
          <h3
            id={`${id}-send`}
            className="text-xl font-semibold tracking-tight text-base-content"
          >
            {t('filmorbit.sendTitle')}
          </h3>
          <p className="mt-1 mb-4 text-base-content/80">
            {t('filmorbit.sendText')}
          </p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-start">
            <CopyButton
              size="md"
              copied={isCopied('oneClick')}
              onClick={() => copy(oneClickLink, 'oneClick')}
              title="Copy one-click link"
              label={t('filmorbit.copyOneClick')}
              copyLabel={t('common.copy')}
              copiedLabel={t('common.copied')}
            />
            <ValueBox value={oneClickLink} />
          </div>
          {oneTime && (
            <p className="mt-4 text-sm text-base-content/80">
              {t('filmorbit.sendReassurance')}
            </p>
          )}
        </section>
      )}

      <section
        aria-labelledby={`${id}-separate`}
        className={`mb-4 p-5 rounded-box animate-result-enter ${
          showOneClick
            ? 'border border-base-300 bg-base-200/50'
            : 'border-2 border-primary bg-primary/5 shadow-sm'
        }`}
        style={{ animationDelay: '170ms' }}
      >
        <h3
          id={`${id}-separate`}
          className={`font-semibold tracking-tight text-base-content ${
            showOneClick ? 'text-base' : 'text-xl'
          }`}
        >
          {showOneClick
            ? t('filmorbit.separateTitle')
            : t('filmorbit.separateOnlyTitle')}
        </h3>
        <p className="mt-1 mb-4 text-sm text-base-content/80">
          {t('filmorbit.separateText')}
        </p>
        <ol className="space-y-4">
          {separateSteps.map((step, index) => (
            <li key={step.key} className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-content"
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="mb-2 text-sm font-semibold text-base-content">
                  {step.label}
                </div>
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-start sm:gap-3">
                  <CopyButton
                    copied={isCopied(step.key)}
                    onClick={() => copy(step.value, step.key)}
                    title={step.title}
                    label={step.copyLabel}
                    copyLabel={t('common.copy')}
                    copiedLabel={t('common.copied')}
                  />
                  <ValueBox value={step.value} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {receiptToken && <ReceiptStatus uuid={uuid} token={receiptToken} />}
      <div className="flex justify-center mt-8">
        <button
          className="btn btn-ghost btn-primary px-8 font-medium transition-all duration-200"
          onClick={() => {
            window.location.href = '/';
          }}
        >
          {t('result.buttonCreateAnother')}
        </button>
      </div>
    </>
  );
}

export default Result;
