# 🚀 WorkforceHub HRM Dashboard

A modern, full-featured Human Resource Management (HRM) system built with **Vue 3**, **Vuex**, and a custom **JSON-based backend**. WorkforceHub is designed to streamline employee management, payroll processing, and attendance tracking with a focus on modularity and role-based security.

---

## 🏗️ Architecture Overview

The project follows a decoupled architecture where the frontend manages complex UI interactions and local state, while a lightweight, custom-built API server handles data persistence.

### 1. Frontend Architecture (Vue 3 Ecosystem)
The frontend is a Single Page Application (SPA) built using **Vite** for optimized development and production builds.

- **Component Layer**: Built with Vue 3 Composition API for better logic reuse and readability.
- **State Management (Vuex 4)**: Centralized store follow a **Modular Pattern**. Each business domain (Payroll, Attendance, Employees) has its own module, keeping the global state predictable and easy to debug.
- **Routing (Vue Router 4)**: Implements dynamic document titles and strict **Navigation Guards** for security.

### 2. Backend Strategy (Custom JSON-Server)
Instead of a monolithic database, the project uses a highly flexible **Multi-File Persistence Layer**.
- **`server.js`**: A custom entry point for `json-server`.
- **Data Modularity**: Each data collection (e.g., `employees.json`, `payroll.json`) is stored in a separate file within the `data/` directory.
- **Custom Adapter**: A `MultiFileAdapter` merges these files at runtime to provide a unified REST API, while maintaining file-level separation for easier data management and version control.

### 3. Role-Based Access Control (RBAC)
Security is baked into the routing layer:
- **Admin**: Full access to the Dashboard, Employee Directory, Payroll, Attendance, and System Settings.
- **Staff/Employee**: Restricted access. Employees are automatically redirected to the **Announcements** and **About** pages upon login, preventing access to sensitive HR modules.
- **Unauthenticated**: Access is limited to Login, Register, and Public Announcements.

---

## 📂 Project Structure

```text
HRMApp/
├── data/               # Multi-file JSON database (collections)
├── src/
│   ├── assets/         # Static assets & global styles
│   ├── components/     # Reusable UI components (Modals, Forms, Charts)
│   ├── router/         # RBAC-enabled navigation logic
│   ├── store/          # Modular Vuex state management
│   │   └── modules/    # Domain-specific logic (auth, payroll, etc.)
│   ├── views/          # Page implementations
│   └── main.js         # Application entry point
├── server.js           # Custom JSON API Server
└── vite.config.js      # Build & Plugin configuration
```

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Vue.js 3 (Composition API) |
| **State Management** | Vuex 4 |
| **Routing** | Vue Router 4 |
| **Styling** | Bootstrap 5 + Custom CSS |
| **Build Tool** | Vite |
| **API/Mock** | Custom JSON-Server (Node.js) |
| **Icons** | Heroicons |

---

## 🚦 Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation
```bash
npm install
```

### Running the Project
The project uses `concurrently` to start both the Vite dev server and the API server with a single command:

```bash
npm run dev:all
```

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **API Server**: [http://localhost:3000](http://localhost:3000)

---

## ✨ Key Features
- **Live Payroll Locking**: Logic-first approach to payroll verification.
- **Dynamic Attendance**: Department-wise timesheet views.
- **Onboarding Pipeline**: Global notification system for managing new hire approvals.
- **Modular Data Seeding**: Independent seeding scripts for generating test data (e.g., `seed_attendance.js`).
