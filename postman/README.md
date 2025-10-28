# WasiQhatu API - Postman Collection

This README provides detailed instructions on how to import and use the Postman collection for the WasiQhatu Marketplace API.

## Table of Contents

- [Collection Overview](#collection-overview)
- [Prerequisites](#prerequisites)
- [Importing the Collection](#importing-the-collection)
- [Environment Variables Setup](#environment-variables-setup)
- [Authentication Setup](#authentication-setup)
- [Available Endpoints](#available-endpoints)
- [Usage Examples](#usage-examples)
- [Troubleshooting](#troubleshooting)

## Collection Overview

The **WasiQhatu API Postman Collection** contains pre-configured requests for testing all API endpoints including:

- **Authentication**: User registration, login, and profile management
- **Products**: CRUD operations for product management
- **Pre-configured environment variables** for easy testing
- **Authentication tokens** management
- **Test scripts** for automated validation

## Prerequisites

Before using this collection, ensure you have:

1. **Postman** installed ([Download here](https://www.postman.com/downloads/))
2. **WasiQhatu API server** running locally or deployed
3. **Database** properly configured and running
4. Basic understanding of REST APIs and HTTP methods

## Importing the Collection

### Method 1: Import from File

1. Open **Postman**
2. Click the **Import** button (top-left corner)
3. Select **File** tab
4. Click **Upload Files**
5. Navigate to the project folder: `postman/Qatu.postman_collection.json`
6. Click **Open** and then **Import**

### Method 2: Import from Link

1. Open **Postman**
2. Click the **Import** button
3. Select **Link** tab
4. Paste the collection sharing link (if available)
5. Click **Continue** and then **Import**

## Environment Variables Setup

The collection uses the following environment variables that need to be configured:

### Required Variables

| Variable | Description | Default Value | Example |
|----------|-------------|---------------|---------|
| `base_url` | Main API base URL | `http://localhost:3000` | `http://localhost:3000` |
| `base_url_auth` | Authentication endpoints base URL | `http://localhost:3000/api/auth/` | `http://localhost:3000/api/auth/` |
| `base_url_product` | Product endpoints base URL | `http://localhost:3000/api/products` | `http://localhost:3000/api/products` |

### Setting Up Environment Variables

1. **Create New Environment:**
   - Click the **Environment** tab (left sidebar)
   - Click **Create Environment**
   - Name it "WasiQhatu Local" or "WasiQhatu Development"

2. **Add Variables:**
   ```
   Variable Name: base_url
   Initial Value: http://localhost:3000
   Current Value: http://localhost:3000
   
   Variable Name: base_url_auth
   Initial Value: http://localhost:3000/api/auth/
   Current Value: http://localhost:3000/api/auth/
   
   Variable Name: base_url_product
   Initial Value: http://localhost:3000/api/products
   Current Value: http://localhost:3000/api/products
   ```

3. **Save and Select Environment:**
   - Click **Save**
   - Select your environment from the dropdown (top-right)

### For Production/Staging

Create additional environments with appropriate URLs:

```bash
# Production Environment
base_url: https://api.wasiqhatu.com
base_url_auth: https://api.wasiqhatu.com/api/auth/
base_url_product: https://api.wasiqhatu.com/api/products

# Staging Environment
base_url: https://staging-api.wasiqhatu.com
base_url_auth: https://staging-api.wasiqhatu.com/api/auth/
base_url_product: https://staging-api.wasiqhatu.com/api/products
```

## Authentication Setup

The API uses **JWT (JSON Web Token)** authentication. Follow these steps:

### 1. Register a New User

Use the **Register** endpoint with this sample payload:
```json
{
    "email": "test@example.com",
    "password": "SecurePassword123",
    "firstName": "John",
    "lastName": "Doe"
}
```

### 2. Login and Get Token

Use the **Login** endpoint:
```json
{
    "email": "test@example.com",
    "password": "SecurePassword123"
}
```

The response will include a JWT token:
```json
{
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { ... }
}
```

### 3. Update Bearer Token

1. Copy the token from the login response
2. Go to any protected endpoint (like **GetProfile** or **createProduct**)
3. Click the **Authorization** tab
4. Select **Bearer Token** type
5. Paste the token in the **Token** field

> **💡 Tip**: You can save the token as an environment variable called `auth_token` for easier management.

## 🛠 Available Endpoints

### Authentication Endpoints

| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| POST | `/register` | Register new user | None |
| POST | `/login` | User login | None |
| GET | `/profile` | Get user profile | Bearer Token |

### Product Endpoints

| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| POST | `/` | Create new product | Bearer Token |
| GET | `/{id}` | Get product by ID | None |
| PUT | `/{id}` | Update product | Bearer Token |
| DELETE | `/{id}` | Delete product | Bearer Token |

## Usage Examples

### 1. Complete Authentication Flow

```bash
# Step 1: Register
POST {{base_url_auth}}/register
Body: {
    "email": "newuser@example.com",
    "password": "Password123",
    "firstName": "New",
    "lastName": "User"
}

# Step 2: Login
POST {{base_url_auth}}/login
Body: {
    "email": "newuser@example.com",
    "password": "Password123"
}

# Step 3: Get Profile (using token from login)
GET {{base_url_auth}}/profile
Authorization: Bearer {token_from_login}
```

### 2. Product Management Flow

```bash
# Create Product
POST {{base_url_product}}
Authorization: Bearer {your_token}
Body: {
    "name": "Artesanía de barro",
    "description": "Vasija artesanal hecha a mano.",
    "price": 35.5,
    "stock": 10,
    "createdBy": "user_id_here",
    "isActive": true
}

# Get Product
GET {{base_url_product}}/{product_id}

# Update Product
PUT {{base_url_product}}/{product_id}
Body: {
    "name": "Updated Product Name",
    "price": 40.0,
    "stock": 15
}

# Delete Product
DELETE {{base_url_product}}/{product_id}
```

## Running Tests

The collection includes pre-configured tests:

1. **Status Code Validation**: Checks for proper HTTP status codes
2. **Response Structure**: Validates response format
3. **Authentication**: Verifies token-based authentication

### Running Collection Tests

1. Click **Runner** in Postman
2. Select the **WasiQhatu Collection**
3. Choose your environment
4. Click **Run Collection**

## Troubleshooting

### Common Issues

#### 1. Connection Refused / Network Error
```
Error: connect ECONNREFUSED 127.0.0.1:3000
```
**Solution**: 
- Ensure the API server is running: `npm run dev`
- Check if the port 3000 is available
- Verify the `base_url` environment variable

#### 2. Authentication Failed
```
Status: 401 Unauthorized
```
**Solution**:
- Verify the JWT token is correct and not expired
- Ensure the token is properly set in Authorization header
- Re-login to get a fresh token

#### 3. CORS Issues
```
CORS policy error
```
**Solution**:
- Check API server CORS configuration
- Ensure frontend domain is allowed in CORS settings

#### 4. Environment Variables Not Working
```
Error: {{base_url}} not resolved
```
**Solution**:
- Verify environment is selected in the dropdown
- Check variable names match exactly
- Ensure environment variables are saved

### Environment Validation

Use this test request to validate your environment:

```bash
GET {{base_url}}/health
# Should return: { "status": "ok", "timestamp": "..." }
```

## Support

If you encounter issues:

1. Check the [main API documentation](../README.md)
2. Verify your environment variables
3. Ensure the API server is running
4. Check Postman console for detailed error messages

