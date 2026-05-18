# Customer Portal Application

A full-stack enterprise-grade Customer Portal built with Angular 17 and Node.js.

## Features
- **Frontend**: Angular 17 (Standalone Components), Angular Material, RxJS, Chart.js.
- **Backend**: Node.js, Express, SOAP API integration, JWT Authentication.
- **Security**: Guarded routes, JWT interceptors, secure session storage.
- **UI/UX**: Responsive design, Dark/Light mode, Stat cards, Data tables with CSV export, Toast notifications.

## Prerequisites
- Node.js (v18 or v20 recommended)
- npm (v9 or higher)

## Setup Instructions

### 1. Backend Setup
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables in `.env` (already provided with sample endpoints).
4. Start the backend server:
   ```bash
   npm run dev
   ```
   The backend will run on `http://localhost:3000`.

### 2. Frontend Setup
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Start the Angular development server:
   ```bash
   npm start
   ```
   The frontend will be available at `http://localhost:4200`.

## Testing the Application
- Open `http://localhost:4200` in your browser.
- Use your SAP credentials to log in (Customer ID, Username, Password).
- Once logged in, you can navigate through the Dashboard, Profile, Sales Orders, Invoices, Deliveries, etc.

## Folder Structure
- `backend/src`: Contains controllers, services, middleware, and routes.
- `frontend/src/app`: Contains core services, shared components, and feature pages.
- `frontend/src/app/core`: Auth guards, interceptors, and API services.
- `frontend/src/app/shared`: Reusable UI components and layout elements.
