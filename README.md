# WasiQhatu Marketplace API

A RESTful API service for the WasiQhatu marketplace platform, built with Node.js and Express.

## Description

WasiQhatu is a marketplace API that provides endpoints for user authentication, user management, and product management. The API supports CRUD operations for users and products, with JWT-based authentication.

## Requirements

- Node.js (v14 or higher)
- npm or yarn
- Database (MongoDB or PostgreSQL)

## Installation

1. Clone the repository
```bash
git clone https://gitlab.com/jala-university1/cohort-3/ES.CSSD-245.GA.T2.25.M2/SA/capstone/grupo-a/service/service.git
cd service
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

## Available Scripts

- `npm start` - Start the production server
- `npm run dev` - Start the development server with nodemon (auto-restart on changes)

## Environment Variables

Make sure to create a `.env` file based on `.env.example` and configure the following variables:

- **Server Configuration**: PORT, NODE_ENV, API_VERSION
- **Database Configuration**: Database connection details
- **Authentication**: JWT secrets and expiration times
- **API Settings**: CORS origins, rate limiting
- **External Services**: Email service, file upload settings

See `.env.example` for the complete list of required variables.

## Usage

1. Start the development server:
```bash
npm run dev
```

2. The API will be available at `http://localhost:3000`

3. Access the API documentation at `http://localhost:3000/api-docs` (Swagger UI)

## Development

### Environment Setup

Before running the application, make sure to:

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```

2. Configure your environment variables in `.env`

3. Set up your database connection

4. Configure JWT secrets for authentication

## Deployment

### Production
```bash
npm start
```

### Development
```bash
npm run dev
```
