'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Eye, EyeOff, Lock, ShieldAlert } from 'lucide-react';
import { DEALERSHIP_CONFIG } from '@/config/dealership';
import { getFirebaseClientServices } from '@/lib/firebase/client';

interface AdminLoginFormProps {
  nextPath?: string;
  emulatorMode: boolean;
}

export function AdminLoginForm({
  nextPath = '/admin',
  emulatorMode,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState(
    emulatorMode ? 'admin@saifcanadaauto.com' : ''
  );
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const form = event.currentTarget;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(':invalid');
      firstInvalid?.focus();
      form.reportValidity();
      return;
    }

    setSubmitting(true);
    try {
      const { auth } = getFirebaseClientServices();
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const idToken = await credential.user.getIdToken(true);

      const sessionRes = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });

      const payload = await sessionRes.json();
      if (!sessionRes.ok) {
        setError(
          payload?.error ||
            'Your account is not authorized to access the dealership admin panel.'
        );
        return;
      }

      const safeNext =
        nextPath.startsWith('/admin') && !nextPath.startsWith('/admin/login')
          ? nextPath
          : '/admin';
      router.replace(safeNext);
      router.refresh();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setError('Invalid email or password. Please verify your dealer credentials.');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please wait a moment and try again.');
      } else {
        setError('Unable to sign in right now. Verify Firebase Auth connectivity.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
      noValidate
    >
      <div className="flex flex-col items-center space-y-2 text-center">
        <img
          src={DEALERSHIP_CONFIG.logoPath}
          alt={DEALERSHIP_CONFIG.brandName}
          width={800}
          height={872}
          className="h-24 w-auto"
        />
        <p className="inline-flex items-center gap-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C4161C]">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Authorized Staff Access</span>
        </p>
        <h1 className="font-display text-2xl font-bold text-slate-950">
          Dealership Admin Sign In
        </h1>
        <p className="text-sm text-slate-600">
          Restricted to authorized Saif Canada Auto staff accounts.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-900"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-1">
        <label
          htmlFor="admin-email"
          className="block text-sm font-semibold text-slate-800"
        >
          Dealer Email <span aria-hidden="true" className="text-red-700">*</span>
        </label>
        <p id="admin-email-hint" className="text-xs text-slate-500">
          Format: name@saifcanadaauto.com
        </p>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          autoComplete="username"
          spellCheck={false}
          enterKeyHint="next"
          aria-describedby="admin-email-hint"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="form-control w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-950"
        />
        <p className="field-error-msg">
          Error: Enter a valid authorized dealer email address.
        </p>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="current-password"
            className="block text-sm font-semibold text-slate-800"
          >
            Password <span aria-hidden="true" className="text-red-700">*</span>
          </label>
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-pressed={showPassword}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-950"
          >
            {showPassword ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show</span>
              </>
            )}
          </button>
        </div>

        <input
          id="current-password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          required
          minLength={6}
          autoComplete="current-password"
          enterKeyHint="done"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="form-control w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-950"
        />
        <p className="field-error-msg">Error: Enter your account password.</p>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-md bg-[#C4161C] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-xs hover:bg-[#9E1116] disabled:opacity-60 transition-colors"
      >
        {submitting ? 'Signing In…' : 'Sign In'}
      </button>

      {emulatorMode && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
          <p className="font-semibold">Local Firebase Emulator Mode Active</p>
          <p className="mt-1">
            After running <code>npm run seed:emulator</code>, sign in with{' '}
            <code>admin@saifcanadaauto.com</code> / <code>SaifAdmin2026!</code>.
          </p>
        </div>
      )}
    </form>
  );
}
