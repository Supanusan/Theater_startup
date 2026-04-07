# CineBook — Professional Theater Booking System

CineBook is a modern, full-stack theater booking platform built with **Next.js 16**, **MongoDB**, and **BetterAuth**. It features a secure atomic seat reservation system, integrated payments via **PayHere**, and an automated email notification system for seamless user experience.

---

## 🚀 Key Features

- **Atomic Seat Reservation**: Prevents double-booking using MongoDB atomic updates (`findOneAndUpdate`).
- **Secure Ticket Verification**: Every booking generates a unique 8-character code, hashed with **bcryptjs** and stored securely in the database.
- **Automated Email Notifications**: Users receive professional HTML emails via **Nodemailer** upon successful payment confirmation.
- **Integrated Payments**: Seamless checkout flow with **PayHere** sandbox/production integration.
- **Admin Dashboard**: Comprehensive administrative interface for movie management and ticket physical verification.
- **Role-Based Access**: Secure route protection for Users and Admins using BetterAuth.

---

## 🛠 Tech Stack

- **Framework**: [Next.js 16 (App Router)](https://nextjs.org/)
- **Database**: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
- **Authentication**: [BetterAuth](https://better-auth.com/)
- **Payments**: [PayHere](https://www.payhere.lk/) (MD5 signature verification)
- **Emails**: [Nodemailer](https://nodemailer.com/)
- **Security**: [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)

---

## ⚙️ Getting Started

### 1. Prerequisites
- Node.js 18+ 
- MongoDB instance (local or Atlas)

### 2. Environment Configuration
Create a `.env.local` file in the root directory and configure the following variables:

```bash
# Database
MONGODB_URI=your_mongodb_uri

# BetterAuth
BETTER_AUTH_SECRET=your_secret
BETTER_AUTH_URL=http://localhost:3000

# PayHere
PAYHERE_MERCHANT_ID=your_merchant_id
PAYHERE_MERCHANT_SECRET=your_merchant_secret

# Email (SMTP)
EMAIL_SERVER_HOST=smtp.your-provider.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your_username
EMAIL_SERVER_PASSWORD=your_password
EMAIL_FROM="Theater Startup" <noreply@theaterstartup.com>
```

### 3. Installation
```bash
npm install
npm run dev
```

---

## 🎟 Administrative Verification API

Admins can verify tickets at the theater entrance using the secure POST endpoint:

**Endpoint**: `/api/admin/bookings/verify`
**Payload**:
```json
{
  "orderId": "ORD-...",
  "code": "AB12CD34"
}
```

This endpoint uses `bcryptjs.compare()` to validate the plain-text code provided by the user against the salted hash stored in the database.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
