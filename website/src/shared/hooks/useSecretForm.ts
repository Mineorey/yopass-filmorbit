import { useState } from 'react';
import { randomString } from '@shared/lib/random';
import { useConfig } from '@shared/hooks/useConfig';
import { useAccess } from '@shared/hooks/useAccess';
import { isAccessDenied } from '@shared/lib/api';
import { useAuth } from '@shared/hooks/useAuth';

// The "email me when it is opened" option of a secret.
export interface EmailNotifyState {
  // Whether the option is offered: the mail goes to the signed-in user and
  // rides on a read receipt.
  available: boolean;
  enabled: boolean;
  setEnabled: (value: boolean) => void;
  label: string;
  setLabel: (value: string) => void;
}

// The "restrict to recipient" option of a secret.
export interface RecipientState {
  // Offered to signed-in users on a server with the feature.
  available: boolean;
  // The address as typed; empty when the option is not offered.
  value: string;
  // The address to send, trimmed; empty for no restriction.
  address: string;
  setValue: (value: string) => void;
}

export interface SecretFormState {
  recipient: RecipientState;
  readReceipt: boolean;
  setReadReceipt: (value: boolean) => void;
  emailNotify: EmailNotifyState;
  oneTime: boolean;
  setOneTime: (value: boolean) => void;
  generateKey: boolean;
  setGenerateKey: (value: boolean) => void;
  customPassword: string;
  setCustomPassword: (value: string) => void;
  result: {
    password: string;
    uuid: string;
    customPassword: boolean;
    expiresAt: number;
  };
  setResult: (result: {
    password: string;
    uuid: string;
    customPassword: boolean;
    expiresAt: number;
  }) => void;
  getPassword: () => string;
  isCustomPassword: () => boolean;
  handleAccessDenied: (status: number, message?: string) => boolean;
}

export function useSecretForm(): SecretFormState {
  const config = useConfig();
  const { revoke } = useAccess();
  const [oneTime, setOneTime] = useState(
    config.FORCE_ONETIME_SECRETS || config.DEFAULT_ONETIME_SECRETS,
  );
  const [readReceipt, setReadReceipt] = useState(
    config.READ_RECEIPTS && config.DEFAULT_READ_RECEIPT,
  );
  const { isAuthenticated } = useAuth();
  const emailAvailable =
    config.EMAIL_NOTIFICATIONS && config.READ_RECEIPTS && isAuthenticated;
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [emailLabel, setEmailLabel] = useState('');
  const recipientAvailable = config.RESTRICTED_RECIPIENTS && isAuthenticated;
  const [recipient, setRecipient] = useState('');
  const [generateKey, setGenerateKey] = useState(true);
  const [customPassword, setCustomPassword] = useState('');
  const [result, setResult] = useState({
    password: '',
    uuid: '',
    customPassword: false,
    expiresAt: 0,
  });

  function getPassword() {
    return !generateKey && customPassword ? customPassword : randomString();
  }

  function isCustomPassword() {
    return !!customPassword && !generateKey;
  }

  // Shows the access gate again when the access cookie is gone.
  function handleAccessDenied(status: number, message?: string) {
    if (!isAccessDenied(status, message)) return false;
    revoke();
    return true;
  }

  return {
    recipient: {
      available: recipientAvailable,
      value: recipientAvailable ? recipient : '',
      address: recipientAvailable ? recipient.trim() : '',
      setValue: setRecipient,
    },
    readReceipt,
    setReadReceipt,
    emailNotify: {
      available: emailAvailable,
      enabled: emailAvailable && emailEnabled,
      setEnabled: setEmailEnabled,
      label: emailLabel,
      setLabel: setEmailLabel,
    },
    oneTime,
    setOneTime,
    generateKey,
    setGenerateKey,
    customPassword,
    setCustomPassword,
    result,
    setResult,
    getPassword,
    isCustomPassword,
    handleAccessDenied,
  };
}
