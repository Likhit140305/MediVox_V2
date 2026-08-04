# Medivox

Medivox is a modern, AI-powered multi-tenant clinic management system designed to streamline patient operations, appointments, and doctor workflows. It bridges the gap between traditional clinics and modern technology by introducing real-time live queue management and intelligent multilingual AI agents.

## Project Structure

The project is structured as a monorepo containing two main parts:

- **`medivox-fe/`**: The React frontend application built with Vite, TypeScript, and TailwindCSS.
- **`medivox-be/`**: The Django REST Framework backend application powered by Python and PostgreSQL.

## Core Features

- **Multi-Tenant Architecture**: A single deployment of Medivox can serve multiple distinct clinics securely. All data is isolated by clinic using custom Django middleware.
- **Role-Based Workspaces**:
  - **Receptionist Desk**: Built for speed—manage patients, handle bookings, schedule follow-ups, and manage a live token queue.
  - **Doctor Workspace**: Built for clinical efficiency—monitor the active waiting room, "Call Next" with one click, view patient history, and generate AI-driven symptom summaries.
  - **Admin Console**: Built for insights—monitor clinic utilization, revenue, team seat limits, and generate extensive reports.
- **Live Queue Management**: Moving beyond static calendar slots, Medivox features real-time queue tokens to handle physical waiting rooms and walk-ins.
- **AI-Powered Regional Agents**: AI voices interact with patients in English, Hindi, Kannada, Tamil, and Malayalam to generate clinical summaries *before* the patient walks into the doctor's room.

## Getting Started

To run Medivox locally, you will need to start both the backend and frontend servers simultaneously.

### 1. Start the Backend
Navigate to the `medivox-be` directory, activate your virtual environment, install dependencies, run migrations, and start the server:
```bash
cd medivox-be
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### 2. Start the Frontend
In a new terminal window, navigate to the `medivox-fe` directory, install dependencies, and start the Vite development server:
```bash
cd medivox-fe
npm install
npm run dev
```

The frontend will typically run at `http://localhost:5173`, and the backend API will be available at `http://localhost:8000`.

## Documentation Hub
For more deep dives into specific areas of the stack, see the following documentation:

- [Frontend Documentation (medivox-fe/README.md)](./medivox-fe/README.md)
- [Backend Documentation (medivox-be/README.md)](./medivox-be/README.md)
- [Database Architecture (DATABASE.md)](./DATABASE.md)
