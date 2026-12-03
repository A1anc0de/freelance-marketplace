
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

function FreelancerDashboard() {
  const { user, logout } = useAuth();

  const [projects, setProjects] = useState([]);
  const [applications, setApplications] = useState([]);
  const [coverLetters, setCoverLetters] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(null);
  const [notification, setNotification] = useState(null);

  // Project filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [clientFilter, setClientFilter] = useState('all');
  const [sortBy, setSortBy] = useState('default');

  // Temporary notifications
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

  // Check whether freelancer has already applied
  const hasApplied = (projectId) => {
    return applications.some(
      (application) => application.project === projectId
    );
  };

  // Unique client list
  const clients = [
    ...new Set(
      projects.map((project) => project.owner).filter(Boolean)
    ),
  ].sort((a, b) => a.localeCompare(b));

  // Filter and sort projects
  const filteredProjects = projects
    .filter((project) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        project.title.toLowerCase().includes(search) ||
        project.description.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === 'all' || project.status === statusFilter;

      const matchesClient =
        clientFilter === 'all' || project.owner === clientFilter;

      return matchesSearch && matchesStatus && matchesClient;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.created_at) - new Date(a.created_at);
      }

      if (sortBy === 'oldest') {
        return new Date(a.created_at) - new Date(b.created_at);
      }

      if (sortBy === 'budget_low') {
        return Number(a.budget) - Number(b.budget);
      }

      if (sortBy === 'budget_high') {
        return Number(b.budget) - Number(a.budget);
      }

      const statusPriority = {
        open: 0,
        in_progress: 1,
        completed: 2,
      };

      const priorityA = statusPriority[a.status] ?? 3;
      const priorityB = statusPriority[b.status] ?? 3;

      if (priorityA !== priorityB) {
        return priorityA - priorityB;
      }

      return new Date(b.created_at) - new Date(a.created_at);
    });

  // Project status styling
  const getStatusStyle = (status) => {
    switch (status) {
      case 'open':
        return 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300';

      case 'in_progress':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300';

      case 'completed':
        return 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300';

      default:
        return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const formatStatus = (status) => {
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 p-6 dark:bg-gray-950">
        <p className="text-gray-700 dark:text-gray-300">
          Loading dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">

      {/* Navigation */}
      <nav className="flex items-center justify-between bg-white px-6 py-4 shadow-sm dark:bg-gray-900">
        <h1 className="text-xl font-bold text-gray-800 dark:text-white">
          Freelancer Dashboard
        </h1>

        <div className="flex items-center gap-4">
          <span className="text-gray-700 dark:text-gray-200">
            {user?.username}
          </span>

          <ThemeToggle />

          <button
            onClick={logout}
            className="rounded-lg bg-red-600 px-4 py-2 text-white transition hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8">

        {/* Available Projects */}
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
              Available Projects
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Browse projects and find opportunities that match your skills.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="mb-6 rounded-xl bg-white p-5 shadow-sm dark:bg-gray-900">
            <div className="grid gap-4 md:grid-cols-2">

              {/* Search */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                  Search Projects
                </label>

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search by title or description..."
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              {/* Status Filter */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                  Project Status
                </label>

                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  <option value="all">All Statuses</option>
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              {/* Client Filter */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                  Client
                </label>

                <select
                  value={clientFilter}
                  onChange={(event) => setClientFilter(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  <option value="all">All Clients</option>

                  {clients.map((client) => (
                    <option key={client} value={client}>
                      {client}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sorting */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                  Sort By
                </label>

                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  <option value="default">
                    Recommended (Status Priority)
                  </option>
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="budget_low">Budget: Low to High</option>
                  <option value="budget_high">Budget: High to Low</option>
                </select>
              </div>

            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Showing {filteredProjects.length} of {projects.length} projects
              </p>

              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setClientFilter('all');
                  setSortBy('default');
                }}
                className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Project Listing */}
          {projects.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400">
              No projects are available yet.
            </p>
          ) : filteredProjects.length === 0 ? (
            <p className="rounded-xl bg-white p-6 text-gray-600 shadow-sm dark:bg-gray-900 dark:text-gray-400">
              No projects match your search or filters.
            </p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {filteredProjects.map((project) => {
                const completed = project.status === 'completed';
                const alreadyApplied = hasApplied(project.id);

                return (
                  <div
                    key={project.id}
                    className={`rounded-xl bg-white p-6 shadow-sm transition dark:bg-gray-900 ${
                      completed ? 'opacity-75' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-xl font-semibold text-gray-800 dark:text-white">
                        {project.title}
                      </h3>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(project.status)}`}
                      >
                        {formatStatus(project.status)}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      Posted by: {project.owner}
                    </p>

                    <p className="mt-4 whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                      {project.description}
                    </p>

                    <p className="mt-4 font-semibold text-green-700 dark:text-green-400">
                      Budget: ₹{project.budget}
                    </p>

                    {completed ? (
                      <p className="mt-5 rounded-lg bg-gray-100 p-3 text-center text-sm font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                        Applications Closed
                      </p>
                    ) : alreadyApplied ? (
                      <p className="mt-5 rounded-lg bg-blue-50 p-3 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                        You have already applied for this project.
                      </p>
                    ) : (
                      <div className="mt-5">
                        <label className="mb-2 block font-medium text-gray-700 dark:text-gray-200">
                          Cover Letter
                        </label>

                        <textarea
                          value={coverLetters[project.id] || ''}
                          onChange={(event) =>
                            handleCoverLetterChange(
                              project.id,
                              event.target.value
                            )
                          }
                          rows="4"
                          placeholder="Explain why you are suitable for this project..."
                          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                        />

                        <button
                          onClick={() => handleApply(project.id)}
                          disabled={submitting === project.id}
                          className="mt-3 rounded-lg bg-blue-600 px-5 py-2 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {submitting === project.id
                            ? 'Submitting...'
                            : 'Apply Now'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* My Applications */}
        <section>
          <h2 className="mb-4 text-2xl font-bold text-gray-800 dark:text-white">
            My Applications
          </h2>

          {applications.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400">
              You haven't applied for any projects yet.
            </p>
          ) : (
            <div className="space-y-4">
              {applications.map((application) => (
                <div
                  key={application.id}
                  className="rounded-xl bg-white p-5 shadow-sm dark:bg-gray-900"
                >
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                    {application.project_title}
                  </h3>

                  <p className="mt-2 whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                    {application.cover_letter}
                  </p>

                  <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                    Applied on:{' '}
                    {new Date(application.created_at).toLocaleDateString()}
                  </p>

                  <p className="mt-2 text-gray-700 dark:text-gray-300">
                    Status:{' '}
                    <span className="font-semibold capitalize">
                      {application.status}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Toast Notification */}
      {notification && (
        <div
          key={`${notification.type}-${notification.message}`}
          role="alert"
          className={`fixed bottom-6 right-6 z-50 max-w-sm rounded-lg px-5 py-4 shadow-lg ${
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
