# CineBook: Theater Booking System

A full-stack theater ticket booking platform built with Next.js 15 App Router, BetterAuth, MongoDB/Mongoose, and PayHere integration.

## Features
- **Public**: Browse now-showing movies, view posters, timings, and prices.
- **Users**: Register, login, select seats interactively (live unavailable seat masking), secure checkout via PayHere, and dynamic payment confirmation via polling and server-side fallback.
- **Admin**: Dedicated dashboard to manage movies, view bookings, and generate **Daily & Monthly Sales Reports** (with print/PDF export support).

## Tech Stack
- **Framework**: Next.js 15 (App Router, Server Actions/Components)
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: BetterAuth (MongoDB adapter, Email/Password)
- **Payments**: PayHere (Webhook + Server-Side Return Fallback for Local Dev)
- **Styling**: Native CSS (Custom dark-themed design system)

---

## Local Setup Instructions

### 1. Prerequisites
- Node.js 18+ installed
- A running MongoDB instance (local `mongodb://localhost:27017` or Atlas URL)
- ngrok installed (for testing PayHere webhooks locally)

### 2. Environment Variables
Copy `.env.local` or create it in the project root:

```env
MONGODB_URI=mongodb://localhost:27017/theater_booking

# OpenSSL rand -base64 32
BETTER_AUTH_SECRET=your_super_secret_string
BETTER_AUTH_URL=http://localhost:3000

# See PayHere config below
PAYHERE_MERCHANT_ID=your_merchant_id
PAYHERE_MERCHANT_SECRET=your_merchant_secret
PAYHERE_CHECKOUT_URL=https://sandbox.payhere.lk/pay/checkout

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Install & Run
```bash
# Install dependencies
npm install

# Start the dev server
npm run dev
```
The app will be available at `http://localhost:3000`.

---

## Setting Up PayHere Sandbox

PayHere requires a publicly accessible webhook URL to notify your app when a payment succeeds. Since your local `localhost:3000` is hidden from the internet, you use `ngrok`.

### Step 1: Start ngrok
In a new terminal tab, run:
```bash
ngrok http 3000
```
*Take note of the `Forwarding` URL (e.g., `https://abcdefg.ngrok-free.app`).*

### Step 2: PayHere Sandbox Account
1. Go to [PayHere Sandbox](https://sandbox.payhere.lk/) and create a merchant account.
2. In the dashboard, copy your **Merchant ID**.
3. Go to `Settings > Business/Merchant` in PayHere, generate a **Secret**, and copy it.
4. Put these in your `.env.local` file under `PAYHERE_MERCHANT_ID` and `PAYHERE_MERCHANT_SECRET`.

### Step 3: Configure Domains
In PayHere settings, add `localhost` (or your ngrok URL domain) to the Allowed Domains.

### Step 4: Webhook / App URL configuration
Update `.env.local` to use your ngrok URL for BetterAuth and Next Public App URL:
```env
BETTER_AUTH_URL=https://abcdefg.ngrok-free.app
NEXT_PUBLIC_APP_URL=https://abcdefg.ngrok-free.app
```
Restart `npm run dev` after changing the `.env.local` file. 

When a user initiates checkout, the app automatically generates the `notify_url` based on `NEXT_PUBLIC_APP_URL` and sends it to PayHere, so webhook callbacks will route successfully to your local machine!

---

## Creating an Admin

By default, BetterAuth creates standard users. To test the admin functionality:
1. Register a new user normally via the UI (`/register`).
2. Open your MongoDB GUI (like MongoDB Compass) or use Mongo Shell.
3. Find your user document in the `user` collection created by BetterAuth.
4. Add or update the `role` field to be exactly the string `"admin"`.
5. Log back into the app using that account. You will now see the "Admin Panel" link in the navbar.
