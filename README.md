# WasiQhatu Marketplace 

A RESTful API service for the **WasiQhatu marketplace platform**, built with **Node.js** and **Express**, following **Clean Architecture principles** to ensure scalability, maintainability, and clear separation of concerns.

---

## 🧾 Description

**WasiQhatu** is a marketplace API that provides endpoints for:

- **User authentication and management**
- **Product management**
- **Order handling**

It supports full **CRUD operations** for users and products, with **JWT-based authentication** and **role-based access control**.

The architecture separates domain logic from infrastructure and presentation layers, promoting modular development and testing flexibility.

---

## ⚙️ Requirements

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **Database:** MongoDB or PostgreSQL (depending on configuration)

---

## 🛠️ Installation

Clone the repository:

```bash
git clone https://gitlab.com/jala-university1/cohort-3/ES.CSSD-245.GA.T2.25.M2/SA/capstone/grupo-a/service/service.git
cd service
````

Install dependencies:

```bash
npm install
```

Set up environment variables:

```bash
cp .env.example .env
# Edit .env with your configuration
```

---

## 📂 Project Structure

The following structure follows **Clean Architecture** conventions, promoting separation of concerns between layers:

```bash
src/
├── api/                          # Presentation Layer - Exposes endpoints and handles HTTP requests
│   ├── controllers/              # Route controllers and request handling logic
│   ├── middlewares/              # Authentication, error handling, validation middlewares
│   └── routes/                   # API route definitions
│
├── app/                          # Application Layer - Business logic and use cases
│   ├── dtos/                     # Data Transfer Objects (request/response schemas)
│   ├── interfaces/               # Contracts and repository interfaces
│   ├── services/                 # Core services and use case implementations
│   └── validators/               # Business rule validations
│
├── domain/                       # Domain Layer - Core business entities
│   └── entities/
│       ├── order.entity.js
│       ├── product.entity.js
│       └── user.entity.js
│
├── infrastructure/               # Infrastructure Layer - External services and data persistence
│   ├── database/                 # Database connection and configuration
│   └── db.config.js
│
├── shared/                       # Shared utilities and helpers
│   └── utils.js
│
└── app.js                        # Application entry point
```

---

## 🚀 Available Scripts

Start the production server:

```bash
npm start
```

Start the development server (with auto-restart on changes):

```bash
npm run dev
```

---

## 🔐 Environment Variables

Make sure to create a `.env` file based on `.env.example` and configure the following:

* **Server Configuration:** `PORT`, `NODE_ENV`, `API_VERSION`
* **Database Configuration:** connection details (MongoDB or PostgreSQL)
* **Authentication:** `JWT_SECRET`, expiration times
* **API Settings:** CORS origins, rate limiting
* **External Services:** email, file upload settings

💡 *See `.env.example` for the complete list of required variables.*

---

## 💻 Usage

Start the development server:

```bash
npm run dev
```

The API will be available at:

```
http://localhost:3000
```

Access the API documentation:

```
http://localhost:3000/api-docs
```

(*Swagger UI enabled*)

---

## 🧪 Development

Before running the application, ensure you have:

1. Copied the environment template:

   ```bash
   cp .env.example .env
   ```
2. Configured your `.env` variables.
3. Set up your database connection.
4. Defined your JWT secrets for authentication.

---

## 🚢 Deployment

**Production:**

```bash
npm start
```

**Development:**

```bash
npm run dev
```

---

## 🧱 Architectural Overview

This project implements a layered design inspired by **Clean Architecture**, with dependencies flowing inwards:

```
API (Controllers & Routes)
        ↓
APPLICATION (Services & Use Cases)
        ↓
DOMAIN (Entities & Business Rules)
        ↑
INFRASTRUCTURE (Database & External Integrations)
```

This ensures a **decoupled**, **testable**, and **scalable** system architecture suitable for long-term maintenance.