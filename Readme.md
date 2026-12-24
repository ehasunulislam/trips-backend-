<div align="center">

# Trips

### A Full-Stack Ride Booking Platform

**A backend API for connecting passengers, drivers, and administrators through a role-based ride booking and payment system.**

</div>

---

## Overview

**Trips** is a ride-booking backend built with Node.js, Express, TypeScript, and PostgreSQL. It provides APIs for authentication, driver and vehicle management, ride bookings, payment verification, and role-based administration.

The project uses Prisma ORM for database access and is structured into feature-based modules to keep the application maintainable and easy to extend.

## Core Features

- **Authentication**
  - User registration with email OTP verification
  - Login and logout
  - Google authentication
  - Forgot-password and OTP-based password reset
  - Cookie-based authentication support

- **Role-Based Access Control**
  - Admin
  - Driver
  - Passenger
  - Protected routes based on user roles

- **Driver & Vehicle Management**
  - Driver profile setup
  - Create, view, update, and delete vehicles
  - Browse and search available vehicles
  - View a driver's own vehicles
  - Vehicle image upload support

- **Booking Management**
  - Passenger booking creation
  - Booking history
  - Booking status updates
  - Dashboard statistics
  - Role-aware booking access

- **Payments**
  - Stripe integration
  - Payment verification
  - Booking and payment workflow

- **Administration**
  - View all users
  - Update user status
  - Change user roles

- **Supporting Services**
  - Redis integration
  - Email delivery with Nodemailer and EJS templates
  - Cloudinary image uploads
  - Request validation with Zod

## Tech Stack

| Category | Technologies |
|---|---|
| Runtime | Node.js |
| Language | TypeScript |
| Backend | Express 5 |
| Database | PostgreSQL |
| ORM | Prisma 7 |
| Authentication | JSON Web Token, bcryptjs, Google Auth Library |
| Validation | Zod |
| Payment | Stripe |
| Cache / OTP storage | Redis |
| Image Storage | Cloudinary |
| Email | Nodemailer, EJS |
| Middleware | CORS, Cookie Parser, Multer |
| Build Tool | tsup |
| Deployment Target | Vercel |

## Project Structure

```text
trips-backend/
├── .agents/
│   └── skills/
│       └── ...                    # Prisma development skills
├── prisma/
│   ├── migrations/
│   ├── schema/
│   │   ├── booking.prisma
│   │   ├── car.prisma
│   │   ├── driverProfile.prisma
│   │   ├── enums.prisma
│   │   ├── schema.prisma
│   │   └── user.prisma
│   └── prisma7.config.ts
├── src/
│   ├── app.ts
│   ├── server.ts
│   ├── config/
│   │   └── configur.ts
│   ├── lib/
│   │   ├── nodemailer.ts
│   │   ├── prisma.ts
│   │   ├── redis.ts
│   │   └── stripe.ts
│   ├── modules/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── Booking/
│   │   ├── car/
│   │   ├── middleware/
│   │   └── profile/
│   ├── template/
│   │   ├── forgot-password-otp.ejs
│   │   └── welcome-message.ejs
│   └── utils/
│       ├── AppError.ts
│       ├── catchAsync.ts
│       ├── cloudinaryUpload.ts
│       ├── jwtUtils.ts
│       └── sendResponse.ts
├── .gitignore
├── package.json
├── prisma7.config.ts
├── skills-lock.json
├── tsconfig.json
└── trips.documentation.env
```

## Getting Started

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd trips-backend
```

### 2. Install dependencies

```bash
npm install
```

> **Build dependency check:** Your current `package.json` includes a `build` script that runs `tsup`, but `tsup` is not listed in the supplied dependencies. If it is not installed in your project, add it:

```bash
npm install -D tsup
```

### 3. Configure environment variables

Create a `.env` file in the project root and add the required values.

Use `trips.documentation.env` as the reference for the exact environment variable names used by this project. Configure the corresponding values for your local environment.

Your configuration will need credentials/settings for the services enabled in the project, such as:

- PostgreSQL database
- JWT authentication
- Redis
- Stripe
- Cloudinary
- Email / SMTP
- Google authentication
- Frontend client origin

**Never commit your real `.env` file, passwords, API keys, or private credentials to GitHub.**

### 4. Generate the Prisma Client

```bash
npx prisma generate
```

### 5. Apply database migrations

For a local development database with existing migrations:

```bash
npx prisma migrate dev
```

For a production database, apply committed migrations with:

```bash
npx prisma migrate deploy
```

Make sure your database connection is configured before running Prisma commands.

## Run the Project

### Development mode

```bash
npm run dev
```

This runs the TypeScript server with `tsx watch`.

### Production build with tsup

Build the project:

```bash
npm run build
```

Start the compiled server:

```bash
npm start
```

The supplied `package.json` expects the production entry file at `dist/server.js`. Make sure your `tsup` configuration uses `src/server.ts` as its entry point and outputs `dist/server.js` (including the intended ESM format) so that the build and start scripts match.

## API Documentation

All API routes use the following base path:

```text
/api/v1
```

Set your local API base URL according to the port configured by your server.

### Authentication — `/api/v1/auth`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/register` | Register a user and initiate email OTP verification | Public |
| POST | `/verify-email` | Verify registration OTP | Public |
| POST | `/login` | Log in | Public |
| POST | `/forgot-password` | Request a password-reset OTP | Public |
| POST | `/verify-forgot-otp` | Verify password-reset OTP | Public |
| POST | `/reset-password` | Reset password | Public |
| POST | `/google-login` | Sign in with Google | Public |
| POST | `/logout` | Log out | Authenticated users |

### Admin — `/api/v1/admin`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/get-all-user` | Get all users | Admin |
| PATCH | `/status` | Update a user's status | Admin |
| PATCH | `/update-role` | Update a user's role | Admin |

### Cars — `/api/v1/car`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| PUT | `/driver-profile` | Create or update driver profile | Driver |
| POST | `/create-car` | Add a car (supports `frontImage` upload) | Driver, Admin |
| GET | `/get-cars` | Get/search available cars | Public |
| GET | `/my-cars` | Get the authenticated driver's cars | Driver |
| PATCH | `/:id` | Update a car | Driver, Admin |
| DELETE | `/:id` | Delete a car | Driver, Admin |
| GET | `/:id` | Get a single car | Public |

### Bookings & Payments — `/api/v1/booking`

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/crete-booking` | Create a booking | Passenger |
| POST | `/verify-payment` | Verify a payment | Passenger, Admin |
| GET | `/get-booking` | Get the authenticated user's bookings | Admin, Driver, Passenger |
| GET | `/dashboard-stats` | Get dashboard statistics | Admin, Driver, Passenger |
| PATCH | `/:id/status` | Update booking status | Admin, Driver, Passenger |

> **Route note:** `/crete-booking` is the spelling currently defined in the supplied route file. If it was intended to be `/create-booking`, update the backend route and this documentation together.

### Profile — route implementation

The supplied project structure includes a profile route:

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/me` | Get the authenticated user's profile | Admin, Driver, Passenger |

The route is defined in the profile module, but the supplied `src/app.ts` does not currently register `ProfileRoutes`. To expose it, import the router and mount it in `src/app.ts`, for example:

```ts
import { ProfileRoutes } from "./modules/profile/profile.routes";

app.use("/api/v1/profile", ProfileRoutes);
```

After mounting, the endpoint will be:

```text
GET /api/v1/profile/me
```

## Vercel Deployment

Trips is intended to be deployed on **Vercel**. The existing project also has a `tsup` build/start workflow for a conventional Node.js production server.

> **Important deployment distinction:** Running `npm run build` creates a compiled Node.js server. Vercel Functions use a serverless request-handler entry point. A successful local `tsup` build does not, by itself, configure the Express app as a Vercel Function.

Before deploying, make sure the Vercel entry point exports the Express app as a request handler and that your Vercel configuration routes incoming requests to it. The existing `src/app.ts` exports the Express app, which can be used by a Vercel function entry point. Do not deploy a `server.listen()` process as though it were a serverless function.

### Deployment checklist

1. Push the project to a Git repository connected to Vercel.
2. Configure the Vercel project for the backend.
3. Add all required environment variables in **Vercel → Project → Settings → Environment Variables**. Use the exact keys from `trips.documentation.env`.
4. Configure the PostgreSQL database and make sure it is reachable from the deployed application.
5. Ensure Prisma Client generation is part of the deployment build.
6. Apply production migrations using `npx prisma migrate deploy` as an appropriate deployment step.
7. Configure the Vercel serverless entry point and routing for the Express app.
8. Set the frontend origin used by CORS to the deployed frontend URL.
9. Deploy and test the API endpoints.

### After deployment

Test the root endpoint:

```http
GET /
```

Expected response:

```text
Hello, World!
```

Also test authentication, database access, Redis, email delivery, image uploads, and Stripe payment verification in the deployed environment.

## Security Notes

- Keep secrets in environment variables.
- Do not expose private API keys in frontend code.
- Validate incoming request data before processing it.
- Protect private endpoints with authentication and role authorization.
- Use HTTPS in production.
- Restrict CORS to the intended frontend origin.
- Never commit production credentials or database URLs.

## Current Project Notes

- The Express application is exported from `src/app.ts`.
- The server entry point is `src/server.ts`.
- The package scripts use `tsx watch` for development and `tsup` for building.
- The production start script expects `dist/server.js`.
- The API is organized into authentication, admin, car, booking, and profile modules.
- The profile router needs to be mounted in `src/app.ts` before its endpoint is available.
- The booking creation endpoint currently uses the path `/crete-booking`.

---

<div align="center">

**Trips — Making every journey easier.**

Built with TypeScript, Express, and Prisma.

</div>
