# Freelance Marketplace

A full-stack freelance marketplace application built using React and Django REST Framework.

## Tech Stack

**Frontend**
- React
- Vite
- Tailwind CSS
- Axios
- React Router

**Backend**
- Python
- Django
- Django REST Framework
- SQLite
- JWT Authentication

## Features

### Authentication
- User registration and login
- JWT-based authentication
- Separate client and freelancer roles
- Protected routes

### Client
- Create and manage projects
- View applications received for projects
- Review freelancer cover letters
- Accept or reject applications

### Freelancer
- Browse available projects
- Submit applications with cover letters
- View submitted applications
- Track application statuses

## Project Structure

```text
freelance-marketplace/
├── backend/
│   ├── config/
│   ├── users/
│   ├── projects/
│   └── applications/
├── frontend/
│   ├── src/
│   └── package.json
├── .gitignore
└── README.md
```

## Project Status

Core marketplace functionality implemented. Further UI improvements and testing are ongoing.