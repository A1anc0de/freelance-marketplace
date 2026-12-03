# Freelance Marketplace

A full-stack freelance marketplace web application built using **React, Django, and Django REST Framework**.

The platform connects clients who need work completed with freelancers looking for project opportunities.

Clients can create and manage projects, review freelancer applications, and update application statuses. Freelancers can browse projects, submit applications with cover letters, and track their application progress.

## Tech Stack

### Frontend

- React
- Vite
- JavaScript
- Tailwind CSS
- Axios
- React Router

### Backend

- Python
- Django
- Django REST Framework
- Simple JWT
- django-cors-headers
- SQLite

## Features

### Authentication

- User registration and login
- JWT-based authentication
- Separate client and freelancer roles
- Protected routes
- Role-based authorization

### Client Dashboard

- Create, edit, and delete projects
- Manage project statuses
- View applications received
- Review freelancer cover letters
- Accept or reject applications
- Search and filter projects
- Dashboard statistics

### Freelancer Dashboard

- Browse available projects
- Search projects by title and description
- Filter projects by status and client
- Sort projects by different criteria
- Submit applications with cover letters
- View submitted applications
- Track application statuses
- View completed projects as closed for applications

### Additional Features

- Responsive dashboard layouts
- Light and dark mode
- Toast notifications
- Project ownership validation
- Duplicate application prevention
- Centralized API communication using Axios

## Project Structure

```text
freelance-marketplace/
├── backend/
│   ├── config/
│   ├── users/
│   ├── projects/
│   ├── applications/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
├── PROJECT_STATE.md
└── README.md
```

## Getting Started

Follow these instructions to run the application locally.

### Prerequisites

Install the following:

- Python
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd freelance-marketplace
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with the actual GitHub repository URL.

### 2. Backend Setup

Open a terminal in the project root.

Navigate to the backend directory:

```cmd
cd backend
```

Create a virtual environment:

```cmd
python -m venv venv
```

Activate the virtual environment on Windows:

```cmd
venv\Scripts\activate
```

Install the backend dependencies:

```cmd
pip install -r requirements.txt
```

Configure the required environment variables, including:

- `DJANGO_SECRET_KEY`

The secret key must be supplied through the environment and must not be committed to GitHub.

Run database migrations:

```cmd
python manage.py migrate
```

Start the Django development server:

```cmd
python manage.py runserver 8001
```

The backend will be available at:

`http://127.0.0.1:8001/`

### 3. Frontend Setup

Open another terminal in the project root.

Navigate to the frontend directory:

```cmd
cd frontend
```

Install frontend dependencies:

```cmd
npm install
```

Start the Vite development server:

```cmd
npm run dev
```

The frontend URL will be displayed in the terminal. The default is:

`http://localhost:5173/`

**Note:** The current frontend API configuration points to the local Django backend at `http://127.0.0.1:8001/api`.

## Testing

Backend API endpoints can be tested using Postman.

Important test scenarios include:

- User registration and login
- JWT authentication and refresh
- Project creation and management
- Project ownership permissions
- Application submission
- Duplicate application prevention
- Application status management
- Role-based authorization

Frontend functionality can be tested by registering separate client and freelancer accounts and completing their respective workflows.

## Database

The application currently uses SQLite for development.

Django models and migrations are used to manage database changes.

## Documentation

See [PROJECT_STATE.md](PROJECT_STATE.md) for detailed technical documentation, including:

- Application architecture
- Database models and relationships
- Authentication and authorization
- Implemented functionality
- Development conventions
- Current development status

## Project Status

The application includes the core functionality of a freelance marketplace, with integrated React dashboards and a Django REST API.

The project is undergoing final repository preparation and deployment for portfolio presentation.