
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

function Profile() {
  const { logout, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    username: '',
    email: '',
    role: '',
    first_name: '',
    last_name: '',
    bio: '',
    location: '',
    company_name: '',
    skills: '',
    experience: '',
    website: '',
  });

  const [savedProfile, setSavedProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState(null);

  const formRef = useRef(null);

  const isDirty =
    savedProfile !== null &&
    JSON.stringify(profile) !== JSON.stringify(savedProfile);

  // Fetch profile information
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/users/profile/');

        setProfile(response.data);
        setSavedProfile(response.data);
      } catch (error) {
        setNotification({
          type: 'error',
          message: 'Unable to load your profile. Please try again.',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Automatically dismiss notifications
  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 3500);

    return () => clearTimeout(timer);
  }, [notification]);

  // Warn before browser refresh or closing the page
  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isDirty]);

  // Handle internal navigation
  const handleNavigation = (event) => {
    if (isDirty) {
      const confirmed = window.confirm(
        'You have unsaved changes. Are you sure you want to leave this page?'
      );

      if (!confirmed) {
        event.preventDefault();
      }
    }
  };

  // Handle form changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Calculate profile completion
  const completionFields =
    profile.role === 'client'
      ? [
          profile.first_name,
          profile.last_name,
          profile.bio,
          profile.location,
          profile.company_name,
          profile.website,
        ]
      : [
          profile.first_name,
          profile.last_name,
          profile.bio,
          profile.location,
          profile.skills,
          profile.experience,
          profile.website,
        ];

  const completedFields = completionFields.filter(
    (value) => value?.trim()
  ).length;

  const totalFields = completionFields.length;

  // Save profile information
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setNotification(null);

      const updatedData = {
        first_name: profile.first_name,
        last_name: profile.last_name,
        bio: profile.bio,
        location: profile.location,
        company_name: profile.company_name,
        skills: profile.skills,
        experience: profile.experience,
        website: profile.website,
      };

      const response = await api.patch(
        '/users/profile/',
        updatedData
      );

      setProfile(response.data);
      setSavedProfile(response.data);

      // Synchronize the authenticated user
      updateUser({
        first_name: response.data.first_name,
        last_name: response.data.last_name,
      });

      setNotification({
        type: 'success',
        message: 'Your profile was updated successfully.',
      });
    } catch (error) {
      const responseData = error.response?.data;

      const message =
        responseData?.detail ||
        (typeof responseData === 'object' && responseData !== null
          ? Object.values(responseData).flat()[0]
          : null) ||
        'Unable to update your profile. Please try again.';

      setNotification({
        type: 'error',
        message:
          typeof message === 'string'
            ? message
            : 'Unable to update your profile. Please check your information.',
      });
    } finally {
      setSaving(false);
    }
  };

  const displayName =
    [profile.first_name, profile.last_name]
      .filter(Boolean)
      .join(' ') ||
    profile.username ||
    'Your Profile';

  const initials =
    [profile.first_name, profile.last_name]
      .filter(Boolean)
      .map((name) => name.charAt(0).toUpperCase())
      .join('') ||
    profile.username?.charAt(0).toUpperCase() ||
    'U';

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-900';

  const readOnlyClass =
    'w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500 outline-none dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-400';

  const labelClass =
    'mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300';

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600 dark:border-slate-700 dark:border-t-blue-400" />
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-white">

      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">

          <Link
            to="/dashboard"
            onClick={handleNavigation}
            className="flex shrink-0 items-center gap-2.5"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white shadow-sm">
              FH
            </span>

            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
              Freelance<span className="text-blue-600 dark:text-blue-400">Hub</span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <ThemeToggle />

            <Link
              to="/dashboard"
              onClick={handleNavigation}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Dashboard
            </Link>

            <button
              type="button"
              onClick={() => {
                if (isDirty && !window.confirm(
                  'You have unsaved changes. Are you sure you want to log out?'
                )) {
                  return;
                }

                logout();
              }}
              className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/60"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">

        {/* Page Heading */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
            Account Settings
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Manage your personal and professional information.
          </p>
        </div>

        {/* Profile Header */}
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center gap-4 sm:gap-5">

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-2xl font-bold text-white shadow-sm sm:h-20 sm:w-20 sm:text-3xl">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="truncate text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                {displayName}
              </h2>

              <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400">
                {profile.email}
              </p>

              <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                {profile.role === 'client' ? 'Client Account' : 'Freelancer Account'}
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Profile details completed: {completedFields} of {totalFields}
            </p>

            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
              Adding more information helps others understand your profile. All profile details are optional.
            </p>
          </div>
        </div>

        {/* Profile Form */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="space-y-6"
        >

          {/* Account Details */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">

            <div className="mb-6">
              <h3 className="text-lg font-bold">
                Account Details
              </h3>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Your basic account information.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label htmlFor="username" className={labelClass}>
                  Username
                </label>

                <input
                  id="username"
                  type="text"
                  value={profile.username || ''}
                  readOnly
                  className={readOnlyClass}
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  Username cannot be changed.
                </p>
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  value={profile.email || ''}
                  readOnly
                  className={readOnlyClass}
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  Email address cannot be changed here.
                </p>
              </div>

              <div>
                <label htmlFor="first_name" className={labelClass}>
                  First Name
                </label>

                <input
                  id="first_name"
                  type="text"
                  name="first_name"
                  value={profile.first_name || ''}
                  onChange={handleChange}
                  maxLength={150}
                  placeholder="Enter your first name"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="last_name" className={labelClass}>
                  Last Name
                </label>

                <input
                  id="last_name"
                  type="text"
                  name="last_name"
                  value={profile.last_name || ''}
                  onChange={handleChange}
                  maxLength={150}
                  placeholder="Enter your last name"
                  className={inputClass}
                />
              </div>

            </div>
          </section>

          {/* Personal Information */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">

            <div className="mb-6">
              <h3 className="text-lg font-bold">
                Personal Information
              </h3>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Tell others a little more about yourself.
              </p>
            </div>

            <div className="space-y-5">

              <div>
                <label htmlFor="location" className={labelClass}>
                  Location
                </label>

                <input
                  id="location"
                  type="text"
                  name="location"
                  value={profile.location || ''}
                  onChange={handleChange}
                  maxLength={150}
                  placeholder="City, Country"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="bio" className={labelClass}>
                  About You
                </label>

                <textarea
                  id="bio"
                  name="bio"
                  value={profile.bio || ''}
                  onChange={handleChange}
                  rows={4}
                  maxLength={1000}
                  placeholder="Write a short introduction about yourself..."
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-1.5 text-right text-xs text-slate-400">
                  {(profile.bio || '').length}/1000 characters
                </p>
              </div>

              {/* Client-specific field */}
              {profile.role === 'client' && (
                <div>
                  <label htmlFor="company_name" className={labelClass}>
                    Company Name
                  </label>

                  <input
                    id="company_name"
                    type="text"
                    name="company_name"
                    value={profile.company_name || ''}
                    onChange={handleChange}
                    maxLength={150}
                    placeholder="Enter your company name"
                    className={inputClass}
                  />
                </div>
              )}

              {/* Freelancer-specific fields */}
              {profile.role === 'freelancer' && (
                <>
                  <div>
                    <label htmlFor="skills" className={labelClass}>
                      Skills
                    </label>

                    <textarea
                      id="skills"
                      name="skills"
                      value={profile.skills || ''}
                      onChange={handleChange}
                      rows={3}
                      maxLength={1000}
                      placeholder="E.g. React, Django, Python, UI Design..."
                      className={`${inputClass} resize-y`}
                    />

                    <p className="mt-1.5 text-right text-xs text-slate-400">
                      {(profile.skills || '').length}/1000 characters
                    </p>
                  </div>

                  <div>
                    <label htmlFor="experience" className={labelClass}>
                      Professional Experience
                    </label>

                    <textarea
                      id="experience"
                      name="experience"
                      value={profile.experience || ''}
                      onChange={handleChange}
                      rows={4}
                      maxLength={2000}
                      placeholder="Describe your professional experience..."
                      className={`${inputClass} resize-y`}
                    />

                    <p className="mt-1.5 text-right text-xs text-slate-400">
                      {(profile.experience || '').length}/2000 characters
                    </p>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="website" className={labelClass}>
                  Website / Portfolio URL
                </label>

                <input
                  id="website"
                  type="url"
                  name="website"
                  value={profile.website || ''}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  className={inputClass}
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  Add your website or portfolio if you have one.
                </p>

                {profile.website?.trim() && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block break-all text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Visit your website
                  </a>
                )}
              </div>

            </div>
          </section>

          {/* Empty Profile Guidance */}
          {completedFields === 0 && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
              <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
                Your profile is currently empty.
              </p>

              <p className="mt-1 text-sm text-blue-700 dark:text-blue-400">
                You can add your details whenever you are ready. Completing your profile is optional.
              </p>
            </div>
          )}

          {/* Save Actions */}
          <div className="flex flex-col-reverse gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between sm:p-6">

            <div>
              {isDirty && (
                <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                  You have unsaved changes.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              <Link
                to="/dashboard"
                onClick={handleNavigation}
                className="rounded-lg border border-slate-300 px-6 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving || !isDirty}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? 'Saving Changes...' : 'Save Changes'}
              </button>

            </div>
          </div>

        </form>

        {/* Footer */}
        <footer className="mt-8 border-t border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          FreelanceHub · Profile Settings
        </footer>

      </main>

      {/* Toast Notification */}
      {notification && (
        <div
          key={`${notification.type}-${notification.message}`}
          role={notification.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`fixed bottom-5 right-4 z-50 flex max-w-sm items-start gap-3 rounded-xl border p-4 shadow-xl sm:right-6 ${
            notification.type === 'success'
              ? 'border-green-200 bg-white text-green-700 dark:border-green-900 dark:bg-slate-900 dark:text-green-300'
              : 'border-red-200 bg-white text-red-700 dark:border-red-900 dark:bg-slate-900 dark:text-red-300'
          }`}
        >
          <span className="text-lg font-bold">
            {notification.type === 'success' ? '✓' : '!'}
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">
              {notification.type === 'success' ? 'Success' : 'Error'}
            </p>

            <p className="mt-1 text-sm">
              {notification.message}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNotification(null)}
            aria-label="Dismiss notification"
            className="text-lg leading-none text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            ×
          </button>
        </div>
      )}

    </div>
  );
}

export default Profile;
