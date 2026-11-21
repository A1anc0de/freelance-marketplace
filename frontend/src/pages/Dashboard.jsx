
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function Dashboard() {
  const { user, logout } = useAuth();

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

  // Fetch projects and incoming applications
  const fetchData = async () => {
    try {
      setError('');

      const [projectsResponse, applicationsResponse] =
        await Promise.all([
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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Create a project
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

  // Delete a project
  const handleDelete = async (projectId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this project? Its applications will also be deleted.'
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      await api.delete(`/projects/${projectId}/`);

      setProjects((previousProjects) =>
        previousProjects.filter(
          (project) => project.id !== projectId
        )
      );

      setSuccess('Project deleted successfully.');

      await fetchData();
    } catch (err) {
      setError('Unable to delete project.');
    }
  };

  // Accept or reject an application
  const handleApplicationStatus = async (applicationId, status) => {
    try {
      setError('');
      setSuccess('');
      setUpdatingApplication(applicationId);

      await api.patch(`/applications/${applicationId}/`, {
        status: status,
      });

      setSuccess(
        `Application ${status} successfully.`
      );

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

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Navbar */}
      <nav className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">
          Freelance Marketplace
        </h1>

        <div className="flex items-center gap-4">
          <span className="text-gray-700">
            {user?.username}
          </span>

          <button
            onClick={logout}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6">

        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          Client Dashboard
        </h2>

        <p className="text-gray-600 mb-8">
          Create projects and manage freelancer applications.
        </p>

        {/* Messages */}
        {error && (
          <p className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}

        {success && (
          <p className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">
            {success}
          </p>
        )}

        {/* Create Project Form */}
        <section className="bg-white rounded-xl shadow p-6 mb-8">

          <h3 className="text-xl font-semibold mb-5">
            Create New Project
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="block text-sm font-medium mb-1">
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
                className="w-full border rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="4"
                placeholder="Describe your project"
                className="w-full border rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Budget
              </label>

              <input
                type="number"
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                required
                min="0.01"
                step="0.01"
                placeholder="Enter project budget"
                className="w-full border rounded-lg px-4 py-2"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Create Project'}
            </button>

          </form>
        </section>

        {/* Project List */}
        <section className="mb-10">

          <h3 className="text-xl font-semibold mb-5">
            My Projects
          </h3>

          {loading ? (
            <p>Loading projects...</p>
          ) : projects.length === 0 ? (
            <div className="bg-white rounded-xl shadow p-8 text-center">
              <p className="text-gray-500">
                You haven't created any projects yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {projects.map((project) => (
                <div
                  key={project.id}
                  className="bg-white rounded-xl shadow p-6"
                >

                  <h4 className="text-xl font-bold text-gray-800">
                    {project.title}
                  </h4>

                  <p className="text-gray-600 mt-3">
                    {project.description}
                  </p>

                  <p className="text-blue-600 font-semibold mt-4">
                    Budget: ₹{project.budget}
                  </p>

                  <button
                    onClick={() => handleDelete(project.id)}
                    className="mt-5 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                  >
                    Delete Project
                  </button>

                </div>
              ))}

            </div>
          )}

        </section>

        {/* Incoming Applications */}
        <section>

          <h3 className="text-xl font-semibold mb-5">
            Incoming Applications
          </h3>

          {loading ? (
            <p>Loading applications...</p>
          ) : applications.length === 0 ? (
            <div className="bg-white rounded-xl shadow p-8 text-center">
              <p className="text-gray-500">
                No freelancers have applied to your projects yet.
              </p>
            </div>
          ) : (
            <div className="space-y-5">

              {applications.map((application) => (
                <div
                  key={application.id}
                  className="bg-white rounded-xl shadow p-6"
                >

                  <h4 className="text-lg font-bold text-gray-800">
                    {application.project_title}
                  </h4>

                  <p className="mt-2 text-sm text-gray-500">
                    Freelancer: {application.freelancer}
                  </p>

                  <div className="mt-4">
                    <h5 className="font-semibold text-gray-700">
                      Cover Letter
                    </h5>

                    <p className="mt-2 whitespace-pre-wrap text-gray-600">
                      {application.cover_letter}
                    </p>
                  </div>

                  <p className="mt-4">
                    Status:{' '}
                    <span className="font-semibold capitalize">
                      {application.status}
                    </span>
                  </p>

                  {application.status === 'pending' && (
                    <div className="flex gap-3 mt-5">

                      <button
                        onClick={() =>
                          handleApplicationStatus(
                            application.id,
                            'accepted'
                          )
                        }
                        disabled={updatingApplication === application.id}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                      >
                        {updatingApplication === application.id
                          ? 'Updating...'
                          : 'Accept'}
                      </button>

                      <button
                        onClick={() =>
                          handleApplicationStatus(
                            application.id,
                            'rejected'
                          )
                        }
                        disabled={updatingApplication === application.id}
                        className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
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

      </main>
    </div>
  );
}

export default Dashboard;
