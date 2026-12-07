
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

function Dashboard() {
  const { user, logout } = useAuth();

  const displayName = user?.first_name?.trim() || user?.username || 'Client';

  const [projects, setProjects] = useState([]);
  const [applications, setApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [updatingApplication, setUpdatingApplication] = useState(null);

  const [projectSearch, setProjectSearch] = useState('');
  const [applicationFilter, setApplicationFilter] = useState('all');

  const [editingProjectId, setEditingProjectId] = useState(null);

  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    budget: '',
  });

  const [updatingProject, setUpdatingProject] = useState(false);
  const [updatingProjectStatus, setUpdatingProjectStatus] = useState(null);
  const [activeSection, setActiveSection] = useState('overview');

  // Fetch projects and applications
  const fetchData = async () => {
    try {
      setError('');

      const [projectsResponse, applicationsResponse] = await Promise.all([
        api.get('/projects/'),
        api.get('/applications/'),
      ]);

      setProjects(projectsResponse.data);
      setApplications(applicationsResponse.data);
    } catch (err) {
      setError('Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Track the currently visible dashboard section
  useEffect(() => {
    const sectionIds = [
      'overview',
      'projects',
      'applications',
      'post-project',
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visibleSections.length > 0) {
          setActiveSection(visibleSections[0].target.id);
        }
      },
      {
        rootMargin: '-100px 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    sectionIds.forEach((id) => {
      const section = document.getElementById(id);

      if (section) {
        observer.observe(section);
      }
    });

    return () => observer.disconnect();
  }, []);

  // Automatically dismiss notifications
  useEffect(() => {
    if (!success && !error) return;

    const timer = setTimeout(() => {
      setSuccess('');
      setError('');
    }, 3500);

    return () => clearTimeout(timer);
  }, [success, error]);

  // Project statistics
  const totalProjects = projects.length;
  const totalApplications = applications.length;

  const pendingApplications = applications.filter(
    (application) => application.status === 'pending'
  ).length;

  const acceptedApplications = applications.filter(
    (application) => application.status === 'accepted'
  ).length;

  // Latest applications
  const recentApplications = [...applications]
    .sort(
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    )
    .slice(0, 5);

  // Project search
  const filteredProjects = projects.filter((project) =>
    project.title.toLowerCase().includes(projectSearch.toLowerCase())
  );

  // Application status filter
  const filteredApplications = applications.filter((application) => {
    if (applicationFilter === 'all') return true;

    return application.status === applicationFilter;
  });

  // Count applications belonging to a project
  const getProjectApplicationCount = (projectId) => {
    return applications.filter(
      (application) =>
        String(application.project) === String(projectId)
    ).length;
  };

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatBudget = (budget) => {
    return Number(budget).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Start editing a project
  const handleEditClick = (project) => {
    setEditingProjectId(project.id);

    setEditFormData({
      title: project.title,
      description: project.description,
      budget: project.budget,
    });

    setError('');
    setSuccess('');
  };

  // Handle changes in the edit form
  const handleEditChange = (e) => {
    setEditFormData({
      ...editFormData,
      [e.target.name]: e.target.value,
    });
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingProjectId(null);

    setEditFormData({
      title: '',
      description: '',
      budget: '',
    });
  };

  // Save project changes
  const handleUpdateProject = async (e, projectId) => {
    e.preventDefault();

    setError('');
    setSuccess('');
    setUpdatingProject(true);

    try {
      await api.patch(`/projects/${projectId}/`, {
        ...editFormData,
        budget: Number(editFormData.budget),
      });

      setEditingProjectId(null);

      setEditFormData({
        title: '',
        description: '',
        budget: '',
      });

      setSuccess('Project updated successfully.');

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to update project.'
      );
    } finally {
      setUpdatingProject(false);
    }
  };

  // Update project status
  const handleProjectStatusChange = async (projectId, status) => {
    setError('');
    setSuccess('');
    setUpdatingProjectStatus(projectId);

    try {
      await api.patch(`/projects/${projectId}/`, {
        status,
      });

      setSuccess('Project status updated successfully.');

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Unable to update project status.'
      );
    } finally {
      setUpdatingProjectStatus(null);
    }
  };

  // Create project
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await api.post('/projects/', {
        ...formData,
        budget: Number(formData.budget),
      });

      setFormData({
        title: '',
        description: '',
        budget: '',
      });

      setSuccess('Project created successfully.');

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to create project.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Delete project
  const handleDelete = async (projectId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this project? Its applications will also be deleted.'
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      await api.delete(`/projects/${projectId}/`);

      setSuccess('Project deleted successfully.');

      await fetchData();
    } catch (err) {
      setError('Unable to delete project.');
    }
  };

  // Accept or reject application
  const handleApplicationStatus = async (applicationId, status) => {
    try {
      setError('');
      setSuccess('');
      setUpdatingApplication(applicationId);

      await api.patch(`/applications/${applicationId}/`, {
        status,
      });

      setSuccess(`Application ${status} successfully.`);

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          `Unable to ${status} application.`
      );
    } finally {
      setUpdatingApplication(null);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-blue-500 dark:focus:ring-blue-900';

  const statusClass = {
    pending:
      'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
    accepted:
      'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300',
    rejected:
      'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  };

  const navItems = [
    { label: 'Overview', href: '#overview' },
    { label: 'My Projects', href: '#projects' },
    { label: 'Applications', href: '#applications' },
    { label: 'Post a Project', href: '#post-project' },
  ];

  const statCards = [
    {
      label: 'Total Projects',
      value: totalProjects,
      icon: '▤',
      color:
        'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    },
    {
      label: 'Total Applications',
      value: totalApplications,
      icon: '♧',
      color:
        'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
    },
    {
      label: 'Pending Applications',
      value: pendingApplications,
      icon: '◷',
      color:
        'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
    },
    {
      label: 'Accepted Applications',
      value: acceptedApplications,
      icon: '✓',
      color:
        'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 transition-colors duration-200 dark:bg-slate-950 dark:text-white">

      {/* Sticky Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">

          {/* Brand */}
          <Link
            to="/dashboard"
            className="flex shrink-0 items-center gap-2.5"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white shadow-sm">
              FH
            </span>

            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
              Freelance<span className="text-blue-600 dark:text-blue-400">Hub</span>
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const sectionId = item.href.substring(1);

              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={
                    activeSection === sectionId ? 'location' : undefined
                  }
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    activeSection === sectionId
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Account Actions */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">

            <span className="hidden max-w-32 truncate text-sm font-semibold text-slate-700 dark:text-slate-200 sm:block">
              {displayName}
            </span>

            <ThemeToggle />

            <Link
              to="/profile"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Profile
            </Link>

            <button
              type="button"
              onClick={logout}
              className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/60"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Mobile Section Navigation */}
        <nav className="flex gap-2 overflow-x-auto border-t border-slate-100 px-4 py-2 dark:border-slate-800 lg:hidden sm:px-6">
          {navItems.map((item) => {
            const sectionId = item.href.substring(1);

            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={
                  activeSection === sectionId ? 'location' : undefined
                }
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  activeSection === sectionId
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6 lg:space-y-10 lg:p-8">

        {/* Overview */}
        <section id="overview" className="scroll-mt-32">

          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                Client Dashboard
              </p>

              <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                Welcome back, {displayName}
              </h1>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Here's an overview of your projects and freelancer applications.
              </p>
            </div>

            <a
              href="#post-project"
              className="inline-flex w-fit items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              + Post a Project
            </a>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </p>

                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-lg text-lg font-bold ${stat.color}`}
                  >
                    {stat.icon}
                  </span>
                </div>

                <p className="mt-4 text-3xl font-bold tracking-tight">
                  {loading ? '—' : stat.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Applications */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">

          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">
                Recent Applications
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                The latest applications received for your projects.
              </p>
            </div>

            <a
              href="#applications"
              className="shrink-0 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              View all
            </a>
          </div>

          {loading ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
              Loading applications...
            </p>
          ) : recentApplications.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
              No applications received yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentApplications.map((application) => (
                <div
                  key={application.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-semibold">
                      {application.project_title}
                    </p>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      From {application.freelancer}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {formatDate(application.created_at)}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      statusClass[application.status] || ''
                    }`}
                  >
                    {application.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* My Projects */}
        <section id="projects" className="scroll-mt-32">

          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold">
                My Projects
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Manage your posted projects and track applications.
              </p>
            </div>

            <input
              type="search"
              value={projectSearch}
              onChange={(e) => setProjectSearch(e.target.value)}
              placeholder="Search projects..."
              aria-label="Search projects"
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:w-64"
            />
          </div>

          {loading ? (
            <p className="text-slate-500 dark:text-slate-400">
              Loading projects...
            </p>
          ) : projects.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-semibold">
                No projects yet
              </h3>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Create your first project to start receiving applications.
              </p>

              <a
                href="#post-project"
                className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Create Project
              </a>
            </div>
          ) : filteredProjects.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              No projects match your search.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800"
                >
                  {editingProjectId === project.id ? (
                    /* Edit Project Form */
                    <form
                      onSubmit={(e) => handleUpdateProject(e, project.id)}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold">
                          Edit Project #{project.id}
                        </h3>

                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                          Editing
                        </span>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium">
                          Project Title
                        </label>

                        <input
                          type="text"
                          name="title"
                          value={editFormData.title}
                          onChange={handleEditChange}
                          required
                          maxLength={200}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium">
                          Description
                        </label>

                        <textarea
                          name="description"
                          value={editFormData.description}
                          onChange={handleEditChange}
                          required
                          rows="5"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium">
                          Budget (₹)
                        </label>

                        <input
                          type="number"
                          name="budget"
                          value={editFormData.budget}
                          onChange={handleEditChange}
                          required
                          min="500.00"
                          step="50.00"
                          className={`${inputClass} max-w-sm`}
                        />
                      </div>

                      <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          disabled={updatingProject}
                          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          disabled={updatingProject}
                          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {updatingProject ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* Normal Project Display */
                    <>
                      <div className="flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="text-lg font-bold">
                            {project.title}
                          </h3>

                          <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                            Project #{project.id}
                          </span>
                        </div>

                        {/* Project Status */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              project.status === 'open'
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
                                : project.status === 'in_progress'
                                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                                  : 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {project.status === 'in_progress'
                              ? 'In Progress'
                              : project.status === 'completed'
                                ? 'Completed'
                                : 'Open'}
                          </span>

                          <select
                            value={project.status}
                            onChange={(e) =>
                              handleProjectStatusChange(
                                project.id,
                                e.target.value
                              )
                            }
                            disabled={updatingProjectStatus === project.id}
                            aria-label={`Change status for ${project.title}`}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                          >
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>

                          {updatingProjectStatus === project.id && (
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              Updating...
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600 dark:text-slate-300">
                        {project.description}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Project Budget
                          </p>

                          <p className="mt-1 font-bold text-blue-600 dark:text-blue-400">
                            ₹{formatBudget(project.budget)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Applications
                          </p>

                          <p className="mt-1 font-bold">
                            {getProjectApplicationCount(project.id)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => handleEditClick(project)}
                          className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 dark:border-blue-900 dark:text-blue-400 dark:hover:bg-blue-950/30"
                        >
                          Edit Project
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(project.id)}
                          className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/30"
                        >
                          Delete Project
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Applications */}
        <section id="applications" className="scroll-mt-32">

          <div className="mb-5">
            <h2 className="text-xl font-bold">
              Manage Applications
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Review freelancer applications and manage their status.
            </p>
          </div>

          {/* Application Filters */}
          <div className="mb-5 flex flex-wrap gap-2">
            {[
              { label: 'All', value: 'all' },
              { label: 'Pending', value: 'pending' },
              { label: 'Accepted', value: 'accepted' },
              { label: 'Rejected', value: 'rejected' },
            ].map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setApplicationFilter(filter.value)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  applicationFilter === filter.value
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="text-slate-500 dark:text-slate-400">
              Loading applications...
            </p>
          ) : applications.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-slate-500 dark:text-slate-400">
                No freelancers have applied to your projects yet.
              </p>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-slate-500 dark:text-slate-400">
                No {applicationFilter} applications found.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredApplications.map((application) => (
                <div
                  key={application.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <h3 className="text-lg font-bold">
                        {application.project_title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Freelancer: {application.freelancer}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Applied on {formatDate(application.created_at)}
                      </p>
                    </div>

                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        statusClass[application.status] || ''
                      }`}
                    >
                      {application.status}
                    </span>
                  </div>

                  <div className="mt-5">
                    <h4 className="text-sm font-semibold">
                      Cover Letter
                    </h4>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {application.cover_letter}
                    </p>
                  </div>

                  {application.status === 'pending' && (
                    <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() =>
                          handleApplicationStatus(
                            application.id,
                            'accepted'
                          )
                        }
                        disabled={updatingApplication === application.id}
                        className="rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {updatingApplication === application.id
                          ? 'Updating...'
                          : 'Accept'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleApplicationStatus(
                            application.id,
                            'rejected'
                          )
                        }
                        disabled={updatingApplication === application.id}
                        className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {updatingApplication === application.id
                          ? 'Updating...'
                          : 'Reject'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Post Project */}
        <section
          id="post-project"
          className="scroll-mt-32 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
        >
          <div className="mb-5">
            <h2 className="text-xl font-bold">
              Post a New Project
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Describe your project and start receiving freelancer applications.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Project Title
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                maxLength={200}
                placeholder="Enter project title"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="5"
                placeholder="Describe your project requirements..."
                className={inputClass}
              />
            </div>

            <div className="max-w-sm">
              <label className="mb-2 block text-sm font-medium">
                Budget (₹)
              </label>

              <input
                type="number"
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                required
                min="500.00"
                step="50.00"
                placeholder="Enter project budget"
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Create Project'}
            </button>

          </form>
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          FreelanceHub · Client Dashboard
        </footer>
      </main>

      {/* Floating Notifications */}
      {(success || error) && (
        <div
          role={error ? 'alert' : 'status'}
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border p-4 shadow-xl ${
            error
              ? 'border-red-200 bg-white text-red-700 dark:border-red-900 dark:bg-slate-900 dark:text-red-300'
              : 'border-green-200 bg-white text-green-700 dark:border-green-900 dark:bg-slate-900 dark:text-green-300'
          }`}
        >
          <span className="text-lg font-bold">
            {error ? '!' : '✓'}
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">
              {error ? 'Something went wrong' : 'Success'}
            </p>

            <p className="mt-1 text-sm">
              {error || success}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setSuccess('');
              setError('');
            }}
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

export default Dashboard;
