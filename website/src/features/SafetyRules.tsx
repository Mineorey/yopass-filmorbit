import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { InfoIcon } from '@shared/components/icons';

// FilmOrbit Safe: short ground rules on the create pages (text and file).
// Rendered by the create forms only, so the access gate, the result page and
// the display pages never show it.
const RULES = [
  'filmorbit.safetyRuleData',
  'filmorbit.safetyRulePurpose',
  'filmorbit.safetyRuleRecipient',
  'filmorbit.safetyRuleCompromised',
] as const;

export default function SafetyRules() {
  const { t } = useTranslation();
  const titleId = useId();

  return (
    <aside
      aria-labelledby={titleId}
      data-testid="safety-rules"
      className="mb-5 flex gap-3 rounded-box border border-info/30 bg-info/10 p-4 text-sm text-base-content"
    >
      <InfoIcon className="mt-0.5 size-5 shrink-0 text-info" />
      <div className="min-w-0">
        <h3 id={titleId} className="mb-1.5 font-semibold">
          {t('filmorbit.safetyTitle')}
        </h3>
        <ul className="list-disc space-y-1 ps-4 text-base-content/80">
          {RULES.map(rule => (
            <li key={rule}>{t(rule)}</li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
