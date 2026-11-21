
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function FreelancerDashboard() {
  const { user, logout } = useAuth();

  const [projects, setProjects] = useState([]);
  const [applications, setApplications] = useState([]);
  const [coverLetters, setCoverLetters] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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
      setError('Unable to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCoverLetterChange = (projectId, value) => {
    setCoverLetters((previous) => ({
      ...previous,
      [projectId]: value,
    }));
  };

  const handleApply = async (projectId) => {
    const coverLetter = coverLetters[projectId]?.trim();

    if (!coverLetter) {
      setError('Please enter a cover letter before applying.');
      return;
    }

    try {
      setError('');
      setSuccess('');
      setSubmitting(projectId);

      await api.post('/applications/', {
        project: projectId,
        cover_letter: coverLetter,
      });

      setCoverLetters((previous) => ({
        ...previous,
        [projectId]: '',
      }));

      setSuccess('Your application was submitted successfully.');

      await fetchData();
    } catch (err) {
      const responseData = err.response?.data;
      const message = typeof responseData === 'string'
        ? responseData
        : responseData?.detail ||
          responseData?.non_field_errors?.[0] ||
          'Unable to submit your application. Please try again.';

      setError(message);
    } finally {
      setSubmitting(null);
    }
  };

  const hasApplied = (projectId) => {
    return applications.some(
      (application) => application.project === projectId
    );
  };

  if (loading) {
    return <p className="p-6">Loading dashboard...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="flex items-center justify-between bg-white px-6 py-4 shadow">
        <h1 className="text-xl font-bold text-gray-800">
          Freelancer Dashboard
        </h1>

        <div className="flex items-center gap-4">
          <span className="text-gray-700">{user?.username}</span>
          <button
            onClick={logout}
            className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8">
        {error && (
          <p className="rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {success && (
          <p className="rounded-lg bg-green-100 p-3 text-green-700">
            {success}
          </p>
        )}

        <section>
          <h2 className="mb-4 text-2xl font-bold text-gray-800">
            Available Projects
          </h2>

          {projects.length === 0 ? (
            <p className="text-gray-600">No projects are available yet.</p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="rounded-xl bg-white p-6 shadow-sm"
                >
                  <h3 className="text-xl font-semibold text-gray-800">
                    {project.title}
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    Posted by: {project.owner}
                  </p>

                  <p className="mt-4 whitespace-pre-wrap text-gray-700">
                    {project.description}
                  </p>

                  <p className="mt-4 font-semibold text-green-700">
                    Budget: ₹{project.budget}
                  </p>

                  {hasApplied(project.id) ? (
                    <p className="mt-5 rounded-lg bg-blue-50 p-3 text-blue-700">
                      You have already applied for this project.
                    </p>
                  ) : (
                    <div className="mt-5">
                      <label className="mb-2 block font-medium text-gray-700">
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
                        className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:outline-none"
                      />

                      <button
                        onClick={() => handleApply(project.id)}
                        disabled={submitting === project.id}
                        className="mt-3 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {submitting === project.id
                          ? 'Submitting...'
                          : 'Apply Now'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-bold text-gray-800">
            My Applications
          </h2>

          {applications.length === 0 ? (
            <p className="text-gray-600">
              You haven't applied for any projects yet.
            </p>
          ) : (
            <div className="space-y-4">
              {applications.map((application) => (
                <div
                  key={application.id}
                  className="rounded-xl bg-white p-5 shadow-sm"
                >
                  <h3 className="text-lg font-semibold text-gray-800">
                    {application.project_title}
                  </h3>

                  <p className="mt-2 whitespace-pre-wrap text-gray-700">
                    {application.cover_letter}
                  </p>

                  <p className="mt-3 text-sm text-gray-500">
                    Applied on:{' '}
                    {new Date(application.created_at).toLocaleDateString()}
                  </p>

                  <p className="mt-2">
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
    </div>
  );
}

export default FreelancerDashboard;
