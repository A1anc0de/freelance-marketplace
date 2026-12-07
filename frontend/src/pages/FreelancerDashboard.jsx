
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

function FreelancerDashboard() {
  const { user, logout } = useAuth();
  const displayName = user?.first_name || user?.username || 'Freelancer';

  const [projects, setProjects] = useState([]);
  const [applications, setApplications] = useState([]);
  const [coverLetters, setCoverLetters] = useState({});
  const [applyingProject, setApplyingProject] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(null);
  const [notification, setNotification] = useState(null);

  // Project filters
  const [searchTerm, setSearchTerm] = useState('');
  const [clientFilter, setClientFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Application filters
  const [applicationFilter, setApplicationFilter] = useState('all');

  // Notifications
  const showNotification = (type, message) => {
    setNotification({ type, message });
  };

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [notification]);

  // Fetch projects and applications
  const fetchData = async () => {
    try {
      const [projectsResponse, applicationsResponse] = await Promise.all([
        api.get('/projects/'),
        api.get('/applications/'),
      ]);

      setProjects(projectsResponse.data);
      setApplications(applicationsResponse.data);
    } catch (err) {
      showNotification(
        'error',
        'Unable to load dashboard data. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Check whether freelancer has already applied
  const hasApplied = (projectId) => {
    return applications.some(
      (application) => application.project === projectId
    );
  };

  // Only show open projects that the freelancer has not applied for
  const availableProjects = projects.filter(
    (project) =>
      project.status === 'open' && !hasApplied(project.id)
  );

  // Cover letter handling
  const handleCoverLetterChange = (projectId, value) => {
    setCoverLetters((previous) => ({
      ...previous,
      [projectId]: value,
    }));
  };

  // Submit application
  const handleApply = async (projectId) => {
    const coverLetter = coverLetters[projectId]?.trim();

    if (!coverLetter) {
      showNotification(
        'error',
        'Please enter a cover letter before applying.'
      );
      return;
    }

    try {
      setNotification(null);
      setSubmitting(projectId);

      await api.post('/applications/', {
        project: projectId,
        cover_letter: coverLetter,
      });

      setCoverLetters((previous) => ({
        ...previous,
        [projectId]: '',
      }));

      setApplyingProject(null);

      showNotification(
        'success',
        'Your application was submitted successfully.'
      );

      await fetchData();
    } catch (err) {
      const responseData = err.response?.data;

      const message =
        typeof responseData === 'string'
          ? responseData
          : responseData?.detail ||
            responseData?.non_field_errors?.[0] ||
            'Unable to submit your application. Please try again.';

      showNotification('error', message);
    } finally {
      setSubmitting(null);
    }
  };

  // Unique client list
  const clients = [
    ...new Set(
      availableProjects.map((project) => project.owner).filter(Boolean)
    ),
  ].sort((a, b) => a.localeCompare(b));

  // Filter and sort available projects
  const filteredProjects = availableProjects
    .filter((project) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (project.title || '').toLowerCase().includes(search) ||
        (project.description || '').toLowerCase().includes(search);

      const matchesClient =
        clientFilter === 'all' || project.owner === clientFilter;

      return matchesSearch && matchesClient;
    })
    .sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.created_at) - new Date(b.created_at);
      }

      if (sortBy === 'budget_low') {
        return Number(a.budget) - Number(b.budget);
      }

      if (sortBy === 'budget_high') {
        return Number(b.budget) - Number(a.budget);
      }

      return new Date(b.created_at) - new Date(a.created_at);
    });

  // Application statistics
  const totalApplications = applications.length;

  const pendingApplications = applications.filter(
    (application) => application.status === 'pending'
  ).length;

  const acceptedApplications = applications.filter(
    (application) => application.status === 'accepted'
  ).length;

  const rejectedApplications = applications.filter(
    (application) => application.status === 'rejected'
  ).length;

  // Filter and sort applications
  const filteredApplications = [...applications]
    .filter((application) => {
      return (
        applicationFilter === 'all' ||
        application.status === applicationFilter
      );
    })
    .sort(
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    );

  // Find project details belonging to an application
  const getApplicationProject = (application) => {
    return projects.find(
      (project) => project.id === application.project
    );
  };

  // Application status styling
  const getApplicationStatusStyle = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300';

      case 'accepted':
        return 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300';

      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300';

      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const formatApplicationStatus = (status) => {
    if (!status) return 'Unknown';

    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatProjectStatus = (status) => {
    switch (status) {
      case 'open':
        return 'Open';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      default:
        return status || 'Unknown';
    }
  };

  // Clear project filters
  const clearFilters = () => {
    setSearchTerm('');
    setClientFilter('all');
    setSortBy('newest');
  };

  // Dashboard statistics
  const statistics = [
    {
      label: 'Available Opportunities',
      value: availableProjects.length,
      color: 'text-blue-600 dark:text-blue-400',
      description: 'Projects you can apply for',
    },
    {
      label: 'Total Applications',
      value: totalApplications,
      color: 'text-gray-800 dark:text-white',
      description: 'Applications submitted',
    },
    {
      label: 'Pending',
      value: pendingApplications,
      color: 'text-yellow-600 dark:text-yellow-400',
      description: 'Awaiting response',
    },
    {
      label: 'Accepted',
      value: acceptedApplications,
      color: 'text-green-600 dark:text-green-400',
      description: 'Successful applications',
    },
  ];

  const applicationFilters = [
    { label: 'All', value: 'all', count: totalApplications },
    { label: 'Pending', value: 'pending', count: pendingApplications },
    { label: 'Accepted', value: 'accepted', count: acceptedApplications },
    { label: 'Rejected', value: 'rejected', count: rejectedApplications },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-950">
        <p className="text-gray-600 dark:text-gray-300">
          Loading dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">

      {/* Sticky Navigation */}
      <nav className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 shadow-sm backdrop-blur dark:border-gray-800 dark:bg-gray-900/95">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-3 py-3 sm:px-6">

          {/* Freelance Hub Branding */}
          <Link
            to="/dashboard"
            className="flex shrink-0 items-center gap-2"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-blue-500 text-sm font-extrabold tracking-tight text-white shadow-sm">
              FH
            </div>

            <span className="text-base font-bold tracking-tight text-gray-900 dark:text-white sm:text-lg">
              Freelance<span className="text-blue-600 dark:text-blue-400">Hub</span>
            </span>
          </Link>

          {/* Navigation Actions */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <span className="hidden max-w-28 truncate text-sm font-medium text-gray-600 dark:text-gray-300 md:block">
              {displayName}
            </span>

            <Link
              to="/profile"
              className="rounded-lg px-2 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-gray-800 sm:px-3 sm:text-sm"
            >
              Profile
            </Link>

            <ThemeToggle />

            <button
              onClick={logout}
              className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700 sm:px-4 sm:text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl space-y-9 px-4 py-7 sm:px-6 sm:py-9">

        {/* Dashboard Introduction */}
        <section>
          <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
            FREELANCER WORKSPACE
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">
            Welcome, {displayName}
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 sm:text-base">
            Discover opportunities, manage your applications and grow your freelance career.
          </p>
        </section>

        {/* Dashboard Statistics */}
        <section>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {statistics.map((statistic) => (
              <div
                key={statistic.label}
                className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-5"
              >
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 sm:text-sm">
                  {statistic.label}
                </p>

                <p className={`mt-2 text-2xl font-bold ${statistic.color} sm:text-3xl`}>
                  {statistic.value}
                </p>

                <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                  {statistic.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Available Opportunities */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
              Available Opportunities
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Projects that are open and ready for your application.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-5">
            <div className="grid gap-4 md:grid-cols-3">

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                  Search Projects
                </label>

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search title or description..."
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:ring-blue-900"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                  Client
                </label>

                <select
                  value={clientFilter}
                  onChange={(event) => setClientFilter(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  <option value="all">All Clients</option>

                  {clients.map((client) => (
                    <option key={client} value={client}>
                      {client}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                  Sort By
                </label>

                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="budget_low">Budget: Low to High</option>
                  <option value="budget_high">Budget: High to Low</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Showing {filteredProjects.length} of {availableProjects.length} available opportunities
              </p>

              <button
                onClick={clearFilters}
                className="text-sm font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Project Listing */}
          {availableProjects.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
              <h3 className="font-semibold text-gray-800 dark:text-white">
                No new opportunities available
              </h3>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                You have either applied for all currently open projects or there are no open projects at the moment. Please check back later.
              </p>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
              <p className="text-gray-600 dark:text-gray-300">
                No opportunities match your search or filters.
              </p>

              <button
                onClick={clearFilters}
                className="mt-3 text-sm font-semibold text-blue-600 dark:text-blue-400"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {filteredProjects.map((project) => {
                const formOpen = applyingProject === project.id;

                return (
                  <article
                    key={project.id}
                    className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900 sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
                        {project.title}
                      </h3>

                      <span className="shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/40 dark:text-green-300">
                        Open
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      Posted by: {project.owner}
                    </p>

                    <p className="mt-4 max-h-28 overflow-hidden whitespace-pre-wrap text-sm leading-6 text-gray-700 dark:text-gray-300">
                      {project.description}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Project Budget
                        </p>

                        <p className="mt-1 font-bold text-green-700 dark:text-green-400">
                          ₹{project.budget}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setApplyingProject(
                            formOpen ? null : project.id
                          );
                        }}
                        className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                      >
                        {formOpen ? 'Close Form' : 'Apply Now'}
                      </button>
                    </div>

                    {/* Expandable Application Form */}
                    {formOpen && (
                      <div className="mt-5 border-t border-gray-100 pt-5 dark:border-gray-800">
                        <label
                          htmlFor={`cover-letter-${project.id}`}
                          className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
                        >
                          Your Cover Letter
                        </label>

                        <textarea
                          id={`cover-letter-${project.id}`}
                          value={coverLetters[project.id] || ''}
                          onChange={(event) =>
                            handleCoverLetterChange(
                              project.id,
                              event.target.value
                            )
                          }
                          rows={4}
                          placeholder="Explain why you are suitable for this project..."
                          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:ring-blue-900"
                        />

                        <div className="mt-3 flex flex-wrap gap-3">
                          <button
                            onClick={() => handleApply(project.id)}
                            disabled={submitting === project.id}
                            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {submitting === project.id
                              ? 'Submitting...'
                              : 'Submit Application'}
                          </button>

                          <button
                            onClick={() => setApplyingProject(null)}
                            disabled={submitting === project.id}
                            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* My Applications */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
              My Applications
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Track your submitted applications and review their details.
            </p>
          </div>

          {/* Application Filters */}
          {applications.length > 0 && (
            <div className="mb-5 flex flex-wrap gap-2">
              {applicationFilters.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setApplicationFilter(filter.value)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                    applicationFilter === filter.value
                      ? 'bg-blue-600 text-white'
                      : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800'
                  }`}
                >
                  {filter.label} ({filter.count})
                </button>
              ))}
            </div>
          )}

          {applications.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
              <h3 className="font-semibold text-gray-800 dark:text-white">
                No applications yet
              </h3>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Apply for an open opportunity to see your applications here.
              </p>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-6 text-center dark:border-gray-800 dark:bg-gray-900">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                No {applicationFilter} applications found.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {filteredApplications.map((application) => (
                <article
                  key={application.id}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {application.project_title}
                    </h3>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${getApplicationStatusStyle(application.status)}`}
                    >
                      {formatApplicationStatus(application.status)}
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                    Applied on:{' '}
                    {new Date(application.created_at).toLocaleDateString()}
                  </p>

                  <div className="mt-4 border-t border-gray-100 pt-4 dark:border-gray-800">
                    <button
                      onClick={() => setSelectedApplication(application)}
                      className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-900/20"
                    >
                      View Details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Application Details Modal */}
      {selectedApplication && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6"
          onClick={() => setSelectedApplication(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-details-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-gray-900"
            onClick={(event) => event.stopPropagation()}
          >
            {(() => {
              const project = getApplicationProject(selectedApplication);

              return (
                <>
                  {/* Modal Header */}
                  <div className="sticky top-0 flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-5 py-4 dark:border-gray-800 dark:bg-gray-900 sm:px-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        Application Details
                      </p>

                      <h2
                        id="application-details-title"
                        className="mt-1 text-lg font-bold text-gray-900 dark:text-white sm:text-xl"
                      >
                        {selectedApplication.project_title}
                      </h2>
                    </div>

                    <button
                      onClick={() => setSelectedApplication(null)}
                      aria-label="Close application details"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white"
                    >
                      ×
                    </button>
                  </div>

                  <div className="space-y-6 p-5 sm:p-6">

                    {/* Application Status */}
                    <div>
                      <p className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
                        Application Status
                      </p>

                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-sm font-semibold ${getApplicationStatusStyle(selectedApplication.status)}`}
                      >
                        {formatApplicationStatus(selectedApplication.status)}
                      </span>
                    </div>

                    {/* Project Information */}
                    <section>
                      <h3 className="mb-3 text-base font-bold text-gray-900 dark:text-white">
                        Project Information
                      </h3>

                      {project ? (
                        <div className="space-y-4">

                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Client
                              </p>
                              <p className="mt-1 font-semibold text-gray-800 dark:text-white">
                                {project.owner || 'Not available'}
                              </p>
                            </div>

                            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Project Budget
                              </p>
                              <p className="mt-1 font-semibold text-green-700 dark:text-green-400">
                                ₹{project.budget}
                              </p>
                            </div>

                            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Project Status
                              </p>
                              <p className="mt-1 font-semibold text-gray-800 dark:text-white">
                                {formatProjectStatus(project.status)}
                              </p>
                            </div>

                            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Project Posted
                              </p>
                              <p className="mt-1 font-semibold text-gray-800 dark:text-white">
                                {project.created_at
                                  ? new Date(project.created_at).toLocaleDateString()
                                  : 'Not available'}
                              </p>
                            </div>
                          </div>

                          <div>
                            <p className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
                              Full Project Description
                            </p>

                            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                              <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700 dark:text-gray-300">
                                {project.description || 'No description available.'}
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                          The original project details are currently unavailable.
                          Your submitted application is still available below.
                        </p>
                      )}
                    </section>

                    {/* Submitted Cover Letter */}
                    <section>
                      <h3 className="mb-3 text-base font-bold text-gray-900 dark:text-white">
                        Your Submitted Cover Letter
                      </h3>

                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800">
                        <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700 dark:text-gray-300">
                          {selectedApplication.cover_letter}
                        </p>
                      </div>
                    </section>

                    {/* Application Date */}
                    <section className="rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
                      <p className="text-xs font-medium text-blue-700 dark:text-blue-300">
                        Application Submitted
                      </p>

                      <p className="mt-1 font-semibold text-blue-900 dark:text-blue-200">
                        {new Date(selectedApplication.created_at).toLocaleString()}
                      </p>
                    </section>
                  </div>

                  {/* Modal Footer */}
                  <div className="border-t border-gray-200 px-5 py-4 dark:border-gray-800 sm:px-6">
                    <button
                      onClick={() => setSelectedApplication(null)}
                      className="w-full rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600"
                    >
                      Close
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {notification && (
        <div
          key={`${notification.type}-${notification.message}`}
          role="alert"
          className={`fixed bottom-5 left-4 right-4 z-[60] mx-auto max-w-sm rounded-lg px-5 py-4 shadow-lg sm:left-auto sm:right-6 ${
            notification.type === 'success'
              ? 'bg-green-600 text-white'
              : 'bg-red-600 text-white'
          } animate-toast`}
        >
          <div className="flex items-center gap-3">
            <span className="text-lg">
              {notification.type === 'success' ? '✓' : '⚠'}
            </span>

            <p className="text-sm font-medium">
              {notification.message}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default FreelancerDashboard;
