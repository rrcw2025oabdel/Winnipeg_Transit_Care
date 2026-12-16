# Winnipeg Transit Care

## Project Team

### Team Name

Team2Win

### Team Members

- Abdelhamid Oughanem
- Aubrey Fernandez
- Keith Robles

## Project General Description

Winnipeg Transit Care is a bus route complaint management application designed to help transit users report and track issues they experience while using public transportation.

The application allows users to view bus routes, report an issue related to a specific bus route, and view the status of complaints they have submitted.

Submitted complaints can be reviewed by the complaint department, assigned to a staff member, and updated as they progress toward resolution.

The application focuses on three main areas:

1. Viewing bus routes.
2. Reporting an issue related to a bus route by filling a form.
3. Viewing and tracking complaints submitted by the user and their status.

## High-Level User Stories

- As a transit user, I want to view available bus routes so that I can select the route related to my trip or complaint.

- As a transit user, I want to submit a complaint about a bus route so that I can report an issue I experienced to the complaint department.

- As a transit user, I want to view a list of my submitted complaints so that I can track their status and progress.


## Application Areas

### Bus Routes

Users can view a list of available bus routes. This allows users to identify and select the route associated with their trip or an issue they want to report.

### Bus Route Complaint

Users can report an issue related to a bus route. A complaint may contain information such as the selected route, issue category, date, time, and a description of the problem.

### My Complaints

Logged-in users can view a list of complaints they have submitted and track the current status of each complaint.

## Sprint 1 (Work Done)

### Abdelhamid Oughanem

- Created the initial My Complaints component to display complaint information and statuses.
- Rendered complaint entries from an initial list using React components.

### Aubrey Fernandez

- Created the initial Bus Routes component to display available route information.
- Rendered route entries from an initial list using React components.

### Keith Robles

- Created the initial Bus Route Complaint component and its interface for reporting an issue.

### Team Contributions

- Set up the GitHub repository and initialized the project using Vite, React, and TypeScript.
- Integrated the three feature components into the application.
- Added the application header and footer with the project title and team members’ names.
- Established consistent colours and shared styling.
- Documented the project description, team members, and user stories in the README.
- Used feature branches, pull requests, and peer reviews to integrate contributions.

## Sprint 2 (Work Done)

### Abdelhamid Oughanem

- Developed My Complaints with status filtering and archive/restore actions using `useState` and CSS modules.
- Implemented shared `transitMessage` state, passing its value and setter to each feature page through props.

### Aubrey Fernandez

- Developed Bus Routes with a filtered route list and a favourites button using `useState`.

### Keith Robles

- Developed Create Complaint with a live preview that updates as users type, plus Submit and Cancel actions using `useState`.

### Team Contributions

- Added navigation between feature pages using React Router.
- Practised managing interactive interfaces with `useState`.
- Discussed implementation decisions and completed peer reviews before integrating changes.


## Sprint 4 (Work Done)

### Team Contributions

- Restructured the project into a monorepo with separate frontend and backend workspaces.
- Implemented a REST API using Express and TypeScript.
- Configured PostgreSQL and Prisma for persistent data storage.
- Connected frontend repositories to backend API endpoints.
- Configured Docker Compose for local database development.
- Configured application deployment using Vercel and Neon PostgreSQL.

## Sprint 5 (Work Done)

### Team Contributions

- Integrated Clerk authentication into the frontend and backend.
- Implemented user registration, sign-in, and sign-out.
- Added a User model to the PostgreSQL database.
- Associated authenticated Clerk accounts with internal database user IDs.
- Implemented automatic user synchronization.
- Protected backend endpoints using Clerk session tokens.
- Replaced hardcoded user IDs with authenticated user identities.
- Protected complaint pages from unauthenticated access.
- Maintained public access to bus route information.
- Implemented complaint ownership validation on the backend.
- Updated local development setup instructions.

## Local Setup

### 1. Prerequisites

Make sure the following tools are installed:

- Node.js (version 22 or later recommended)
- npm
- Git
- Docker Desktop
- A Clerk account

Clone the GitHub repository and navigate to the project root before starting setup.

### 2. Configure Clerk

- Create an account at https://clerk.com.
- Create a Clerk application.
- Enable email-based registration and sign-in.
- Navigate to the API Keys section.
- Copy the Publishable Key and Secret Key.

The frontend and backend must use credentials from the same Clerk application.

### 3. Configure Environment Variables

Copy `apps/frontend/.env.example` to `apps/frontend/.env`.

Configure the following variables:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

Copy `apps/backend/.env.example` to `apps/backend/.env`.

Configure the following variables:

```env
PORT=3000
DATABASE_URL="postgresql://postgres:password@localhost:5433/transitcare_dev"
DATABASE_URL_UNPOOLED="postgresql://postgres:password@localhost:5433/transitcare_dev"
FRONTEND_URL="http://localhost:5173,http://localhost:5174"
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
```

Replace the placeholder values with your actual credentials.

The database username and password must match the values defined in `docker-compose.yaml`.

Do not commit `.env` files or secret keys to GitHub. Use the Clerk keys from your own application in the ignored environment files and configure deployment variables separately. Revoke any secret key that has previously been exposed, after replacing it in the environments that use it.

### 4. Install Dependencies

From the project root, after configuring both environment files, install dependencies. Prisma generation runs during installation and requires the database environment variables to be defined.

Install the dependencies for both workspaces:

```bash
npm install
```

### 5. Database Setup

Docker Desktop must be installed and running.

From the project root, start PostgreSQL:

```bash
docker compose up -d
```

Verify that the database container is running:

```bash
docker compose ps
```

Navigate to the backend workspace:

```bash
cd apps/backend
```

Generate the Prisma client:

```bash
npx prisma generate
```

Apply the existing database migrations:

```bash
npx prisma migrate deploy
```

Populate the development database with the provided bus routes (the seed can be run again without creating duplicates):

```bash
npx prisma db seed
```

Return to the project root:

```bash
cd ../..
```

To stop the database container:

```bash
docker compose down
```

Warning: `docker compose down -v` permanently deletes the local database volume and its data.

### 6. Run the Application

From the project root, start both the frontend and backend:

```bash
npm run dev
```

Alternatively, start each application in a separate terminal:

```bash
npm run start:backend
```

```bash
npm run start:frontend
```

Default application URLs:

- Frontend: http://localhost:5173
- Backend: http://localhost:3000

### 7. Authentication and User Access

Guest users can:

- Browse available bus routes.
- Register for an account.
- Sign in to an existing account.

Authenticated users can:

- Submit complaints.
- View their own complaints.
- Filter complaints by status.
- Archive and restore complaints.
- Cancel newly submitted complaints.
- View administrative feedback associated with their complaints.
- Save, edit, discard and submit their own complaint drafts.
- Save favourite bus routes and retrieve them after signing in again.
- Sign out.

Clerk manages authentication and session tokens.

The backend verifies the session token and automatically creates or retrieves the corresponding User record in PostgreSQL.

Protected complaint endpoints use the authenticated user's identity to enforce complaint ownership.

### Administrator setup

New users have the `USER` role by default. For local testing, register and sign in with an account that you control so the backend creates its application User record. A trusted database administrator can then run `npx prisma studio` from `apps/backend`, find that User record and change its role to `ADMIN`. Sign out and sign in again after the role changes.

Only administrators can manage bus routes, view all submitted complaints, update complaint statuses and view their own feedback history. A route already referenced by a complaint cannot be deleted because its complaint history must be preserved. Guests can still browse routes.

Never grant the administrator role through a public registration form or share administrator credentials.

### Sprint 5 individual contributions

- Abdelhamid: administrator dashboard, role-based authorization and personalized administrator feedback history.
- Aubrey: authenticated, persistent favourite bus routes and protected route management.
- Keith: authenticated complaint drafts that can be saved, resumed, discarded or submitted.

### 8. Verify the Application

Check the backend TypeScript configuration:

```bash
npm run typecheck --workspace=@project-winnipeg-transitcare/backend
```

Build the frontend:

```bash
npm run build --workspace=@project-winnipeg-transitcare/frontend
```

To inspect database records using Prisma Studio:

```bash
cd apps/backend
npx prisma studio
```

### 9. Troubleshooting

- If PostgreSQL is unavailable, verify that Docker Desktop and the database container are running.
- If Clerk authentication fails, verify that the frontend and backend use keys from the same Clerk application.
- If an HTTP 401 error occurs, verify that the user is authenticated and that the session token is included in the request.
- If an HTTP 404 error occurs after changing backend routes, restart the backend.
- If a port is already in use, stop any previously running application processes.
- If Prisma client generation fails because of locked files, stop the backend before running `npx prisma generate`.

The backend runs TypeScript directly using ts-node and must be restarted after backend source changes.