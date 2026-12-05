import { Lock, Shield, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { api, setAuthToken } from '../lib/api.ts';
import type { AuthUser, PageView } from '../types.ts';

interface AuthPageProps {
  onAuthenticated: (user: AuthUser) => void;
  onNavigate: (page: PageView) => void;
  redirectTarget?: PageView;
}

const ACADEMIC_DEPARTMENTS = [
  'Computer Science',
  'Software Engineering',
  'Artificial Intelligence',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Management Sciences',
];

export function AuthPage({
  onAuthenticated,
  onNavigate,
  redirectTarget = 'dashboard',
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [departmentName, setDepartmentName] = useState(ACADEMIC_DEPARTMENTS[0]);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login({ email: email.trim(), password })
          : await api.register({
              fullName: fullName.trim(),
              email: email.trim(),
              studentId: studentId.trim(),
              departmentName,
              password,
            });
      setAuthToken(res.token);
      onAuthenticated(res.user);
      onNavigate(res.user.role === 'admin' ? 'admin' : redirectTarget);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101B35]">
          {mode === 'login' ? 'Sign In to CAMPUS PULSE' : 'Create Student Account'}
        </h1>
        <p className="text-sm text-[#526079]">
          {mode === 'login'
            ? 'Access your student dashboard, vote on campus priorities, and submit reports.'
            : 'Register your NUTECH student profile to report and track campus issues.'}
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#101B35]/10 p-6 sm:p-8 space-y-6">
        {/* Segmented toggle */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F5F7FB]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-white text-[#101B35] shadow-xs'
                : 'text-[#526079] hover:text-[#101B35]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-white text-[#101B35] shadow-xs'
                : 'text-[#526079] hover:text-[#101B35]'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-fullname"
                  className="block text-xs font-semibold text-[#101B35]"
                >
                  Full Name
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Zainab Fatima"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm text-[#101B35]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-student-id"
                    className="block text-xs font-semibold text-[#101B35]"
                  >
                    Student ID
                  </label>
                  <input
                    id="auth-student-id"
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g., NUTECH-24-CS-018"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm text-[#101B35]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-dept"
                    className="block text-xs font-semibold text-[#101B35]"
                  >
                    Academic Program
                  </label>
                  <select
                    id="auth-dept"
                    value={departmentName}
                    onChange={(e) => setDepartmentName(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm text-[#101B35]"
                  >
                    {ACADEMIC_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-[#101B35]"
            >
              University Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@nutech.edu.pk"
              className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm text-[#101B35]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="auth-password"
              className="block text-xs font-semibold text-[#101B35]"
            >
              Password (minimum 8 characters)
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full h-11 px-3.5 rounded-xl border border-[#101B35]/15 bg-[#F5F7FB] focus:bg-white text-sm text-[#101B35]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-[#356DFF] hover:bg-[#2557DB] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {mode === 'login' ? (
              <Lock className="w-4 h-4" aria-hidden="true" />
            ) : (
              <UserPlus className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {loading
                ? 'Authenticating...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Student Account'}
            </span>
          </button>
        </form>

        <div className="pt-4 border-t border-[#101B35]/10 flex items-center justify-between text-xs text-[#526079]">
          <span>Are you a Campus Administrator?</span>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-1 font-semibold text-[#101B35] hover:text-[#356DFF] cursor-pointer"
          >
            <Shield className="w-3.5 h-3.5 text-[#356DFF]" aria-hidden="true" />
            <span>Open Admin Console</span>
          </button>
        </div>
      </div>
    </div>
  );
}
