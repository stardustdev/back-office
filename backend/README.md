# Back Office API Server

A RESTful API server built with Node.js, Express, TypeScript, and PostgreSQL.

## Features

- ✅ TypeScript for type safety
- ✅ Express.js web framework
- ✅ PostgreSQL database with Docker
- ✅ RESTful API endpoints
- ✅ Error handling middleware
- ✅ CORS and security headers
- ✅ Environment configuration

## Quick Start

### Prerequisites

- Node.js (v18 or higher)
- Docker Desktop
- npm or yarn

### Installation

1. Install dependencies:

```bash
npm install
```

2. Copy environment file:

```bash
cp env.example .env
```

3. Start PostgreSQL with Docker:

```bash
npm run db:up
```

4. Start the development server:

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm run start` - Start production server
- `npm run db:up` - Start PostgreSQL container
- `npm run db:down` - Stop PostgreSQL container

## API Endpoints

### Users

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Products

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

## Database

The PostgreSQL database runs in a Docker container with the following default configuration:

- Host: localhost
- Port: 5432
- Database: back_office_db
- Username: admin
- Password: password123

## Environment Variables

See `env.example` for all available environment variables.

## Project Structure

```
src/
├── config/
│   └── database.ts      # Database connection
├── middleware/
│   └── errorHandler.ts  # Error handling middleware
├── routes/
│   ├── users.ts         # User routes
│   └── products.ts      # Product routes
└── index.ts            # Main application entry point
```
