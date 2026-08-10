# Loan Eligibility & Lead Management System

A full-stack loan eligibility and lead management application built using Next.js, FastAPI, and PostgreSQL.

The application allows customers to submit loan applications, receive a credit score through a demo/mock credit bureau service, and automatically evaluate loan eligibility using configurable Business Rule Engine (BRE) rules.

Administrators can securely log in, view dashboard statistics, manage leads, configure BRE rules, and export lead data to Excel.

---

## Tech Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend

- FastAPI
- SQLAlchemy
- Pydantic
- JWT Authentication

### Database

- PostgreSQL
- Alembic

### Other Tools

- Mock Credit Bureau API
- OpenPyXL for Excel export
- Swagger / OpenAPI
- ReDoc

---

## Features

### Customer Module

- Loan application form
- Personal and loan information collection
- Input validation
- Mandatory consent
- Credit score retrieval
- Automatic BRE evaluation
- Eligible / Not Eligible result
- Rejection reasons
- Duplicate mobile number detection

### Credit Score Integration

The project uses a separate demo/mock credit bureau service.

The main FastAPI application makes an HTTP request to the mock credit bureau service and receives a credit score.

Production credit bureau APIs such as CIBIL, Experian, and CRIF generally require commercial onboarding, agreements, and authorization. Therefore, a mock/demo integration is used for this assessment.

The mock service is implemented as a separate HTTP service so that the main backend still demonstrates the architecture of integrating with an external provider.

### Business Rule Engine

BRE rules are stored in PostgreSQL instead of being hardcoded in the application logic.

Supported rule fields include:

- Age
- Monthly Income
- Credit Score
- Loan-to-Property Ratio

Administrators can:

- Add rules
- Edit rules
- Activate rules
- Deactivate rules
- Delete rules

Changes to active BRE rules affect future loan applications immediately.

### Admin Module

- JWT-based admin authentication
- Protected admin routes
- Dashboard
- Total lead statistics
- Eligible lead statistics
- Rejected lead statistics
- Average credit score
- Recent leads
- Lead search
- Status filtering
- Loan type filtering
- Pagination
- Lead details
- Lead deletion
- BRE rule management

### Excel Export

Administrators can export lead information to an `.xlsx` spreadsheet.

Excel export is available from both the Dashboard and Lead Management page.

The exported spreadsheet contains information including:

- Lead ID
- Full Name
- Mobile Number
- Email
- Date of Birth
- City
- Pincode
- Loan Type
- Employment Type
- Monthly Income
- Loan Amount
- Property Value
- Credit Score
- BRE Status
- Rejection Reasons
- Consent
- Created At
- Updated At

---

## Project Structure

```text
loan-management-system/
├── backend/
├── frontend/
├── mock-credit-bureau/
├── loan_management.sql
├── Loan_Management_System.postman_collection.json
├── README.md
└── .gitignore
```

---

## Environment Variables

### Backend

Create a `.env` file inside the `backend` directory:

```text
backend/.env
```

Example configuration:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/loan_management
SECRET_KEY=YOUR_SECRET_KEY
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

Replace `YOUR_PASSWORD` with your PostgreSQL password.

Replace `YOUR_SECRET_KEY` with a secure secret key.

Do not commit the real `.env` file to Git.

### Frontend

Create:

```text
frontend/.env.local
```

Add:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

---

## Database Setup

The application uses PostgreSQL.

Create the database:

```sql
CREATE DATABASE loan_management;
```

A PostgreSQL SQL dump is included with the project:

```text
loan_management.sql
```

To restore the supplied database dump:

```bash
psql -U postgres -d loan_management -f loan_management.sql
```

The project also uses Alembic for database migrations.

---

## Backend Setup

Open a terminal and navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install the required Python packages:

```bash
pip install -r requirements.txt
```

Run the FastAPI backend:

```bash
uvicorn app.main:app --reload --port 8000
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

---

## Mock Credit Bureau Setup

The project contains a separate mock credit bureau service used to simulate an external credit score provider.

Open another terminal and navigate to the mock credit bureau directory:

```bash
cd mock-credit-bureau
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install fastapi uvicorn
```

Run the mock credit bureau on port `8001`:

```bash
uvicorn main:app --reload --port 8001
```

The mock credit bureau will be available at:

```text
http://127.0.0.1:8001
```

The main backend communicates with this service over HTTP to retrieve a demo credit score.

---

## Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the frontend dependencies:

```bash
npm install
```

Run the Next.js development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:3000
```

---

## Running the Complete Application

The application requires three services to be running.

### Terminal 1 - FastAPI Backend

```bash
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload --port 8000
```

### Terminal 2 - Mock Credit Bureau

```bash
cd mock-credit-bureau
venv\Scripts\activate
uvicorn main:app --reload --port 8001
```

### Terminal 3 - Next.js Frontend

```bash
cd frontend
npm run dev
```

Once all three services are running, open:

```text
http://localhost:3000
```

---

## Admin Login

For the assessment/demo environment, use the admin account created during project setup.

Example:

```text
Email: admin@example.com
Password: admin123
```

> Note: Make sure these credentials match the admin account created in your local database before submission.

---

## Loan Application Flow

The customer submits a loan application through the Next.js frontend.

The overall flow is:

```text
Customer
   ↓
Next.js Loan Application Form
   ↓
POST /api/leads
   ↓
FastAPI Backend
   ↓
Mock Credit Bureau API
   ↓
Credit Score
   ↓
Business Rule Engine
   ↓
PostgreSQL
   ↓
Eligible / Not Eligible Result
```

The result is then displayed to the applicant on the frontend.

---

## Credit Score Flow

When a customer submits a loan application, the main backend communicates with the mock credit bureau service.

The mock service returns a demo credit score.

The score is then included in the Business Rule Engine evaluation.

This approach simulates the integration pattern that could later be replaced by an authorized production credit bureau API.

---

## Business Rule Engine Flow

Active BRE rules are retrieved from PostgreSQL.

Example rules include:

```text
Age >= 21
Age <= 60
Monthly Income >= 30000
Credit Score >= 780
Loan / Property Ratio <= 80
```

The backend evaluates the applicant against every active rule.

If all active rules pass:

```text
Eligible
```

If one or more rules fail:

```text
Not Eligible
```

The corresponding rejection reasons are also returned.

Example:

```json
{
  "status": "success",
  "lead_id": 9,
  "credit_score": 695,
  "bre_status": "Not Eligible",
  "rejection_reasons": [
    "Credit score below minimum requirement"
  ]
}
```

Because BRE rules are stored in the database, administrators can change eligibility criteria without modifying the BRE application code.

---

## API Documentation

The backend provides automatically generated API documentation using FastAPI and OpenAPI.

### Swagger UI

Start the backend and open:

```text
http://127.0.0.1:8000/docs
```

Swagger UI provides interactive API documentation and allows developers to:

- View available API endpoints
- View request schemas
- View response information
- Test API endpoints directly from the browser
- Send request bodies
- Test protected endpoints using authentication

### ReDoc

A second API documentation interface is available at:

```text
http://127.0.0.1:8000/redoc
```

ReDoc provides a clean and readable representation of the OpenAPI specification.

---

## Main API Endpoints

### Customer

```text
POST /api/leads
```

Creates a loan lead.

The endpoint:

1. Validates the submitted information.
2. Checks for duplicate leads.
3. Retrieves a credit score.
4. Loads active BRE rules.
5. Evaluates loan eligibility.
6. Stores the lead.
7. Returns the eligibility result.

---

### Authentication

```text
POST /api/auth/login
GET  /api/auth/me
```

`POST /api/auth/login` authenticates an administrator and returns a JWT access token.

`GET /api/auth/me` returns information about the authenticated administrator.

---

### Admin Dashboard

```text
GET /api/admin/dashboard
```

Returns dashboard information such as:

- Total leads
- Eligible leads
- Rejected leads
- Average credit score
- Recent leads

Admin authentication is required.

---

### Lead Management

```text
GET    /api/admin/leads
GET    /api/admin/leads/{lead_id}
DELETE /api/admin/leads/{lead_id}
GET    /api/admin/leads/export
```

These endpoints allow authenticated administrators to manage loan leads and export lead information.

---

### BRE Management

```text
GET    /api/admin/bre-rules
POST   /api/admin/bre-rules
PUT    /api/admin/bre-rules/{rule_id}
DELETE /api/admin/bre-rules/{rule_id}
```

These endpoints allow administrators to:

- View BRE rules
- Create BRE rules
- Update BRE rules
- Activate or deactivate rules
- Delete rules

Admin authentication is required.

---

## Authentication

Admin APIs are protected using JWT authentication.

After successful login, the backend returns an access token.

Protected requests use:

```text
Authorization: Bearer <access_token>
```

The frontend stores the access token and sends it when communicating with protected admin endpoints.

---

## API Testing with Postman

A Postman collection is included with the project:

```text
Loan_Management_System.postman_collection.json
```

The collection can be imported into Postman to test the backend APIs.

It contains requests for:

- Lead creation
- Admin login
- Current authenticated admin
- Dashboard
- Lead listing
- Lead details
- Lead deletion
- Excel export
- BRE rule listing
- BRE rule creation
- BRE rule update
- BRE rule deletion

The collection uses:

```text
base_url = http://127.0.0.1:8000
```

Protected endpoints require the JWT access token returned by the login API.

---

## Excel Export

Lead data can be exported through:

```text
GET /api/admin/leads/export
```

The backend creates an Excel workbook using OpenPyXL.

The generated spreadsheet contains the stored lead information and can be downloaded by an authenticated administrator.

Excel export is available from the admin Dashboard and Lead Management page.

---

## Input Validation

The application validates important customer information, including:

- Required fields
- Email format
- 10-digit mobile number
- 6-digit pincode
- Date of birth
- Monthly income
- Loan amount
- Property value
- Consent

The system also detects duplicate mobile numbers before creating another lead.

---

## Security

The application implements several basic security practices.

### JWT Authentication

Admin endpoints are protected using JSON Web Tokens.

### Password Hashing

Administrator passwords are stored as password hashes instead of plain-text passwords.

### Environment Variables

Sensitive configuration values such as:

- Database connection details
- JWT secret key

are stored in environment variables.

The `.env` file should not be committed to Git.

### Protected Admin Routes

Administrative APIs require a valid access token.

Unauthenticated users cannot access protected admin functionality.

---

## Database

PostgreSQL is used for persistent data storage.

The database contains information for:

- Administrators
- Loan leads
- BRE rules
- Migration state

SQLAlchemy is used as the ORM between FastAPI and PostgreSQL.

Alembic is used to manage database migrations.

A SQL dump is included to make it easier to recreate the database used for the assessment.

---

## Database Backup / SQL Dump

The project includes:

```text
loan_management.sql
```

This file is a PostgreSQL dump containing the database structure and data required for the assessment environment.

It can be restored using:

```bash
psql -U postgres -d loan_management -f loan_management.sql
```

---

## Bonus Features

The project includes the following additional features:

- Excel export of lead data
- Swagger/OpenAPI API documentation
- ReDoc API documentation

---

## Important Note About Credit Bureau Integration

Real credit bureau services such as CIBIL, Experian, and CRIF typically require commercial agreements, authorization, compliance requirements, and access credentials.

For this assessment, a separate mock credit bureau API is used instead.

The mock service communicates with the main backend through HTTP, allowing the project to demonstrate the architecture and workflow of an external credit bureau integration without requiring access to a production bureau account.

---

## Submission Files

The final submission contains:

```text
loan-management-system/
├── backend/
├── frontend/
├── mock-credit-bureau/
├── loan_management.sql
├── Loan_Management_System.postman_collection.json
├── README.md
└── .gitignore
```

---

## Summary

This project demonstrates a complete loan lead management workflow using a modern full-stack architecture.

It includes:

- Customer loan application
- Input validation
- Credit score integration
- Dynamic Business Rule Engine
- Loan eligibility evaluation
- PostgreSQL persistence
- JWT-based admin authentication
- Admin dashboard
- Lead management
- BRE rule management
- Excel export
- API documentation
- Postman API collection
- SQL database dump

The project is intended for assessment and demonstration purposes.