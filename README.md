# LifeOS — Your Personal Life Operating System

A full-stack gamified life management SaaS built with Next.js 14, Prisma, NextAuth v5, and Razorpay.

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Fill in `.env.local` with your credentials (already created with DATABASE_URL set).

| Variable | Description |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL ✅ Already set |
| `NEXTAUTH_SECRET` | Random 32-char string |
| `GOOGLE_CLIENT_ID/SECRET` | From Google Cloud Console |
| `RAZORPAY_KEY_ID/SECRET` | From Razorpay Dashboard |
| `RAZORPAY_PLAN_MONTHLY_ID` | Razorpay Plan ID for ₹249/month |
| `RAZORPAY_PLAN_YEARLY_ID` | Razorpay Plan ID for ₹1999/year |
| `RESEND_API_KEY` | From Resend Dashboard |

### 3. Database
```bash
npm run db:push    # Push schema to Neon
npm run db:seed    # Seed demo data
```
Demo login: `demo@lifeos.app` / `demo1234`

### 4. Run
```bash
npm run dev
```
Open http://localhost:3000

## Tech Stack
Next.js 14 · TypeScript · Tailwind CSS · Prisma 7 · Neon PostgreSQL · NextAuth v5 · Razorpay · Zustand · Resend

## XP Formula
Level N→N+1 requires `100 × 1.5^(N-1)` XP (RPG-style curve)

## Razorpay Setup
1. Create plans in Razorpay Dashboard → Subscriptions → Plans
2. Pro Monthly: ₹249/month | Pro Yearly: ₹1,999/year
3. Add Plan IDs to `.env.local`
4. Set webhook URL: `https://yourdomain.com/api/razorpay/webhook`
