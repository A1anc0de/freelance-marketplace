# FreelanceHub

**A Full-Stack Freelance Marketplace**

FreelanceHub is a full-stack web application developed to connect clients and freelancers through a project and application management platform.

Clients can create and manage projects, review freelancer applications, and update application statuses. Freelancers can browse available projects, submit applications with cover letters, and track their application progress.

The application is built using React for the frontend and Django REST Framework for the backend. It includes JWT authentication, role-based access control, profile management, and a responsive interface.

## Live Application

- **Frontend:** https://freelance-marketplace-liard.vercel.app/
- **Backend:** https://freelance-marketplace-api-2ad6.onrender.com/

## Features

### Authentication and User Management
- User registration and login
- JWT-based authentication
- Client and Freelancer roles
- Protected routes and role-based access
- User profile management

### Client Features
- Create, edit, and delete projects
- Manage project statuses
- View applications received
- Review freelancer cover letters
- Accept or reject applications
- Search and filter projects
- Dashboard statistics

### Freelancer Features
- Browse available projects
- Search projects by title and description
- Filter and sort opportunities
- Apply to projects with cover letters
- View submitted applications
- Track application statuses
- View completed projects as closed for applications

### Other Features
- Responsive layouts
- Light and dark themes
- Toast notifications
- Project ownership validation
- Duplicate application prevention
- Centralized API communication using Axios

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| API Communication | Axios |
| Backend | Python, Django |
| API | Django REST Framework |
| Authentication | Simple JWT |
| Local Database | SQLite |
| Production Database | PostgreSQL (Neon) |
| Deployment | Vercel, Render |

## Deployment

The application is deployed using the following services:

- **Frontend:** Hosted on Vercel
- **Backend:** Hosted on Render
- **Production Database:** PostgreSQL hosted on Neon

The local development environment uses SQLite, while the deployed application uses PostgreSQL.

Environment variables are configured separately for local development and production. Sensitive configuration values, including the Django secret key and database credentials, are not stored in the repository.