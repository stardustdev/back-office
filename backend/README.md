# Back Office API Server

A comprehensive RESTful API server built with Express.js, TypeScript, PostgreSQL, and Prisma for managing organizational hierarchies.

## 🏗️ Architecture

### User Role Hierarchy

- **ADMIN** (Level 4) - System administrators
- **MANAGER** (Level 3) - Group managers
- **SUPERVISOR** (Level 2) - Team supervisors
- **USER** (Level 1) - Team members

### Organizational Structure

```
Admin
├── Groups (managed by Managers)
│   ├── Teams (managed by Supervisors)
│   │   └── Users (team members)
│   └── Teams
└── Groups
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- Docker Desktop
- npm or yarn

### Installation

1. **Install dependencies:**

```bash
npm install
```

2. **Start PostgreSQL with Docker:**

```bash
npm run db:up
```

3. **Generate Prisma client:**

```bash
npm run db:generate
```

4. **Run database migrations:**

```bash
npm run db:migrate
```

5. **Seed the database with sample data:**

```bash
npm run db:seed
```

6. **Start the development server:**

```bash
npm run dev
```

The API will be available at `http://localhost:4000`

## 📊 Database Schema

### Users Table

- `id`: UUID (Primary Key)
- `email`: String (Unique)
- `name`: String
- `password`: String (Hashed)
- `role`: UserRole Enum
- `group_id`: UUID (Optional, Foreign Key)
- `team_id`: UUID (Optional, Foreign Key)
- `created_at`: Timestamp
- `updated_at`: Timestamp

### Groups Table

- `id`: UUID (Primary Key)
- `name`: String (Unique)
- `manager_id`: UUID (Foreign Key to Users)
- `created_at`: Timestamp
- `updated_at`: Timestamp

### Teams Table

- `id`: UUID (Primary Key)
- `name`: String
- `group_id`: UUID (Foreign Key to Groups)
- `supervisor_id`: UUID (Foreign Key to Users)
- `created_at`: Timestamp
- `updated_at`: Timestamp

## 🔐 Authentication & Authorization

### JWT Authentication

All API endpoints (except auth) require a valid JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

### Role-Based Access Control

#### Admin Permissions

- Manage all users, groups, and teams
- Cannot manage other admins

#### Manager Permissions

- Manage users and teams within their assigned group
- Cannot manage other managers or admins

#### Supervisor Permissions

- Manage users within their assigned team
- Cannot manage other supervisors, managers, or admins

#### User Permissions

- View their own profile and team information
- Update their own profile (limited fields)

## 🛠️ API Endpoints

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout

### Users

- `GET /api/users` - List users (with role-based filtering)
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user (Admin only)
- `PUT /api/users/:id` - Update user (with permission checks)
- `DELETE /api/users/:id` - Delete user (Admin only)

### Groups

- `GET /api/groups` - List groups (with role-based filtering)
- `GET /api/groups/:id` - Get group by ID
- `POST /api/groups` - Create group (Admin only)
- `PUT /api/groups/:id` - Update group (Admin only)
- `DELETE /api/groups/:id` - Delete group (Admin only)

### Teams

- `GET /api/teams` - List teams (with role-based filtering)
- `GET /api/teams/:id` - Get team by ID
- `POST /api/teams` - Create team (Admin/Manager)
- `PUT /api/teams/:id` - Update team (Admin/Manager)
- `DELETE /api/teams/:id` - Delete team (Admin/Manager)

## 🧪 Sample Credentials

After seeding the database, you can use these credentials:

- **Admin**: `admin@backoffice.com` / `Admin123!`
- **Manager**: `manager1@backoffice.com` / `Manager123!`
- **Supervisor**: `supervisor1@backoffice.com` / `Supervisor123!`
- **User**: `alice@backoffice.com` / `User123!`

## 📝 Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm run start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:reset` - Reset database and run migrations
- `npm run db:seed` - Seed database with sample data
- `npm run db:studio` - Open Prisma Studio
- `npm run db:up` - Start PostgreSQL container
- `npm run db:down` - Stop PostgreSQL container
- `npm run type-check` - Run TypeScript type checking
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors

## 🐳 Docker Services

### PostgreSQL

- **Host**: localhost
- **Port**: 5432
- **Database**: back_office_db
- **Username**: postgres
- **Password**: password123

### Adminer (Database Admin)

- **URL**: http://localhost:8080
- **System**: PostgreSQL
- **Server**: postgres
- **Username**: postgres
- **Password**: password123
- **Database**: back_office_db

## 🔧 Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# Database Configuration
DATABASE_URL="postgresql://postgres:password123@localhost:5432/back_office_db?schema=public"

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Bcrypt Configuration
BCRYPT_SALT_ROUNDS=12
```

## 🚦 Error Handling

The API uses structured error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

Common HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

## 🔒 Security Features

- **Password Hashing**: bcrypt with configurable salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Configurable request rate limiting
- **Input Validation**: Zod schema validation
- **SQL Injection Protection**: Prisma ORM
- **CORS**: Configurable cross-origin resource sharing
- **Security Headers**: Helmet.js security headers

## 🏗️ Project Structure

```
src/
├── middleware/
│   ├── auth.ts          # Authentication & authorization
│   └── errorHandler.ts  # Error handling middleware
├── routes/
│   ├── auth.ts          # Authentication routes
│   ├── users.ts         # User management routes
│   ├── groups.ts        # Group management routes
│   └── teams.ts         # Team management routes
├── scripts/
│   └── seed.ts          # Database seeding script
├── types/
│   └── index.ts         # TypeScript type definitions
├── utils/
│   └── auth.ts          # Authentication utilities
└── index.ts             # Main application entry point
```
