# EstateHub — Full-Stack Real Estate Platform (MERN)

EstateHub is a full-stack real estate marketplace built with **MongoDB, Express.js, React, and Node.js**. It connects verified property sellers with buyers through role-based dashboards, server-side search and filtering, saved favourites, and direct property enquiries.

## Key Features

- **Unified Buyer & Seller Authentication**: Single login experience with dedicated **Buyer Login** and **Seller Login** tabs, JWT authentication, bcrypt password hashing, and role-based route protection on both frontend and backend.
- **Buyer Experience**:
  - Browse properties with keyword search, location, type, price range, sorting, and server-side pagination.
  - View rich property details with multi-image gallery, specifications, and seller contact card.
  - Save/unsave favourite properties and send enquiries directly to sellers.
  - Track saved listings and enquiry statuses (`pending`, `contacted`, `closed`) in the **Buyer Dashboard**.
- **Seller Experience**:
  - Create, edit, and delete property listings (enforced with backend ownership checks).
  - Manage incoming buyer enquiries and update lead statuses in the **Seller Dashboard**.

## Tech Stack

- **Frontend**: React 19, Vite, React Router 7, CSS3
- **Backend**: Node.js, Express 5, Mongoose, MongoDB Atlas, JWT (`jsonwebtoken`), `bcrypt`

## Getting Started

### 1. Backend Setup (`server/`)

Create `server/.env`:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```

Install dependencies, seed sample data, and start the server:
```bash
cd server
npm install
node seed.js
node server.js
```

### 2. Frontend Setup (root)

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

### Demo Accounts (created by `server/seed.js`)

- **Buyer**: `buyer@estatehub.com` / `Buyer@123`
- **Seller**: `seller@estatehub.com` / `Seller@123`
