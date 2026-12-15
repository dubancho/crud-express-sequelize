import { useState } from 'react';
import { ApiError } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { PRIMARY } from '../../lib/motion';
import { Accent, Rich } from '../Rich';
import { useStudio } from '../../lib/studio';
import { Field, fieldClass, fieldErrors, PillButton } from '../ui';

/** POST /api/auth/login. Create, edit and delete need the admin token it returns. */
export function LoginPanel() {
  const { login, sessionNotice } = useStudio();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(sessionNotice === 'expired' ? t.login.expired : sessionNotice);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage(null);
    try {
      await login(email, password);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(fieldErrors(err.details));
        setMessage(err.status === 429 ? t.login.tooMany : err.message);
      } else {
        setMessage(t.common.somethingWrong);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-sm space-y-4 py-2">
      <div>
        <h3 className="text-xl" style={{ color: PRIMARY }}>
          <Accent value={t.login.title} />
        </h3>
        <p className="mt-2 text-sm text-gray-400">
          <Rich text={t.login.hint} />
        </p>
      </div>

      <Field label={t.login.email} error={errors.email}>
        <input className={fieldClass} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label={t.login.password} error={errors.password}>
        <input className={fieldClass} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>

      {message && (
        <p role="alert" className="text-sm text-red-400">
          {message}
        </p>
      )}

      <PillButton type="submit" disabled={busy}>
        {busy ? t.login.submitting : t.login.submit}
      </PillButton>
    </form>
  );
}
