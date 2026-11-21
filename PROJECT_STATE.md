# Freelance Marketplace — Project State

## 1. Project Goal

Build a simple, complete freelance marketplace portfolio project demonstrating:

* React frontend
* Django backend
* REST API
* JWT authentication
* CRUD operations
* Database relationships
* Frontend/backend integration
* Basic authorization and permissions

Priority:

**Working application > clean architecture > visual polish > additional features**

---

## 2. Technology Stack

### Frontend

* React
* Vite
* Tailwind CSS
* JavaScript

### Backend

* Django
* Django REST Framework
* SQLite
* JWT authentication

### Development Tools

* VS Code
* Command Prompt terminal inside VS Code
* Postman
* Git
* GitHub
* GitHub Copilot Free
* ChatGPT

---

## 3. Important Architecture Decisions

### User Model

**Use Django's built-in User model.**

```python
from django.contrib.auth.models import User
```

There is **NO custom User model**.

Do not introduce a custom User model unless there is a specific, clearly explained requirement to change the architecture.

### Database

Use SQLite during development.

Use Django models and migrations properly.

Do not manually modify the SQLite database.

### Authentication

Use JWT authentication with Django REST Framework and Simple JWT.

Expected authentication flow:

```text
Register
   ↓
Login
   ↓
Access Token + Refresh Token
   ↓
Authenticated API requests
```

### API

Use clear REST-style endpoints.

Keep API communication consistent.

### Frontend

React components should remain reasonably modular without unnecessary abstraction.

API communication should be separated from UI logic where practical.

---

## 4. Backend Apps

Current/expected Django apps:

* `users`
* `projects`
* applications

Django project/config package:

* `config`

---

## 5. Work Completed

### Django Setup

* Django project created
* Initial Django apps created
* SQLite configured
* Django REST Framework configured

### Users / Authentication

* User registration implementation started
* Registration serializer created
* Registration uses Django's built-in `User`
* JWT authentication setup implemented/tested
* JWT login endpoint tested
* JWT refresh endpoint tested

### Testing

* API authentication endpoints tested using Postman
* Initial authentication tests produced the expected results

---

## 6. Current User Serializer

Registration currently uses Django's built-in User model.

Expected structure:

```python
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2']
```

Password confirmation must be validated before creating the user.

Passwords must be stored using Django's password hashing mechanism, not as plain text.

---

## 7. Planned MVP

### User Features

* Register
* Login
* Logout
* JWT authentication
* Basic authenticated user information

### Client Features

* Create project
* View own projects
* Update own project
* Delete own project
* View applications submitted to their projects

### Freelancer Features

* Browse available projects
* View project details
* Submit proposal
* View submitted applications

---

## 8. Core Database Relationships

Expected basic relationship:

```text
User
 ├── Client
 │     └── Projects
 │            └── applications
 │
 └── Freelancer
       └── applications
```

A project belongs to a user/client.

A proposal belongs to:

* the freelancer/user who submitted it
* the project it was submitted for

Keep these relationships simple.

---

## 9. Target MVP User Flow

### Client

```text
Register
   ↓
Login
   ↓
Create Project
   ↓
View Own Projects
   ↓
View Project
   ↓
View applications
```

### Freelancer

```text
Register
   ↓
Login
   ↓
Browse Projects
   ↓
View Project
   ↓
Submit Proposal
```

---

## 10. Planned Frontend Pages

Minimum required pages:

```text
/register
/login
/projects
/projects/:id
/create-project
/dashboard
```

Additional pages should only be added if required by the MVP.

---

## 11. MVP Scope Rules

Do NOT add the following unless explicitly requested:

* Payments
* Payment gateway
* Chat/messaging
* WebSockets
* Notifications
* Reviews/ratings
* Social login
* Email verification
* Advanced search
* Complex filtering
* File uploads
* Real-time features
* PostgreSQL
* Docker
* Redis
* Celery
* GraphQL
* Redux
* TypeScript
* Microservices

The goal is to finish a small but complete portfolio MVP quickly.

---

## 12. Development Rules

1. Build incrementally.
2. Do not rewrite unrelated files.
3. Preserve the existing architecture.
4. Do not assume packages are installed.
5. Do not invent the current contents of project files.
6. If the current contents of an important file are uncertain, ask for the file.
7. Before a major feature:

   * explain the objective
   * identify affected files
   * explain important architectural decisions
   * implement
8. When debugging:

   * diagnose the likely cause
   * explain why it happened
   * provide the smallest reliable fix
9. Prefer one recommended approach instead of many alternatives.
10. Keep explanations understandable and practical.
11. Test important backend functionality with Postman.
12. Test frontend/backend integration manually.
13. Make Git commits at logical milestones.

---

## 13. Current Development Priority

The project is being completed under a tight deadline.

Therefore:

**Do not optimize prematurely.**

The immediate objective is:

```text
Complete Backend
      ↓
Test Backend
      ↓
Build React UI
      ↓
Connect React to API
      ↓
Test Complete User Flow
      ↓
Basic UI Cleanup
      ↓
MVP Complete
```

---

## 14. Source of Truth

The actual project files in the repository are the ultimate source of truth.

`PROJECT_STATE.md` records the agreed architecture and current milestone, but it must not override the actual code.

If this file conflicts with the current code:

1. Identify the conflict.
2. Do not silently change the architecture.
3. Inspect the relevant current file(s).
4. Decide whether the state file or code needs to be updated.
5. Make the smallest necessary change.

---

## 15. Current Milestone

**Authentication / Users**

Completed or in progress:

* Django setup
* DRF setup
* JWT setup
* User registration
* JWT login
* JWT refresh
* Postman authentication testing

### Next major milestone

**Implement the Projects API.**

Before implementing it, inspect the current project files and preserve the existing architecture.
