
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

import BrandLogo from '../components/BrandLogo';
import AuthFooter from '../components/AuthFooter';

function Login() {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(formData.username, formData.password);
      navigate('/dashboard');
    } catch (err) {
      setError('Invalid username or password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-white transition-colors duration-200 dark:bg-slate-950">

      {/* Theme toggle */}
      <div className="absolute top-5 right-5 z-10">
        <ThemeToggle />
      </div>

      <main className="flex flex-1 items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-5xl min-h-[600px] grid md:grid-cols-2 overflow-hidden rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm">

          {/* Left branding panel */}
          <section className="hidden md:flex flex-col justify-between bg-slate-950 text-white p-10 lg:p-12">
            
            <BrandLogo light />

            <div className="max-w-sm">
              <p className="text-sm font-medium text-blue-400 mb-4">
                YOUR WORK. YOUR FUTURE.
              </p>

              <h1 className="text-4xl lg:text-5xl font-semibold tracking-tight leading-tight">
                Find meaningful work.
                <br />
                Build your future.
              </h1>

              <p className="mt-6 text-slate-400 leading-relaxed">
                Discover projects, connect with clients and
                take the next step in your freelance career.
              </p>
            </div>

            <p className="text-xs text-slate-500">
              A better way to work independently.
            </p>

          </section>

          {/* Right login section */}
          <section className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-16 bg-white dark:bg-slate-900 transition-colors duration-200">

            {/* Mobile brand */}
            <div className="mb-12 md:hidden">
              <BrandLogo compact />
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                Welcome back
              </h2>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Sign in to access your account.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"            >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label
                  htmlFor="username"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2"
                >
                  Username
                </label>

                <input
                  id="username"
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                  autoComplete="username"
                  placeholder="Enter your username"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 px-4 py-3 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2"
                >
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 px-4 py-3 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? 'Signing in...' : 'Sign in'}
              </button>

            </form>

            <p className="mt-8 text-sm text-slate-500 dark:text-slate-400">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Create an account
              </Link>
            </p>

          </section>

        </div>
      </main>
      <AuthFooter />
    </div>
  );
}

export default Login;
