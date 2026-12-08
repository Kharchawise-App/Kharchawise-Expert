# KharchaWise Experts

A booking marketplace for accountants, Chartered Accountants, tax consultants, auditors, and related professionals.

Clients browse approved profiles and send booking requests. Professionals build a practice page and upload licences or certificates. Admins review those documents before a profile is listed.

## Stack

- Next.js App Router and route handlers as the backend for the frontend
- PostgreSQL and Prisma
- Session cookies signed on the server
- Business rules in `src/lib/services`, separate from route handlers

## Run it locally

1. Copy environment variables if you do not already have `.env`:

```bash
cp .env.example .env
```

2. Apply the schema. On the hosted `KharchawiseExperts` database, deploy migrations only. Do not seed that database.

```bash
npx prisma migrate deploy
```

Sample accounts are for a local PostgreSQL database only:

```bash
npm run db:seed
```

`db:seed` stops if `DATABASE_URL` is not `localhost`.

3. Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Run it with Docker

The local PostgreSQL service in `docker-compose.yml` is commented out. The container uses the hosted database from `.env`.

```bash
docker compose up -d --build
```

## Sample accounts

These accounts are created only by `npm run db:seed` on a local database. They are not on the hosted `KharchawiseExperts` database.

| Role | Email | Password |
| --- | --- | --- |
| Client | ananya.desai@example.com | Client@12345 |
| Professional | priya.sharma@example.com | Professional@12345 |
| Admin | admin@kharchawise.com | Admin@12345 |

Replace these accounts before any real deployment.

## Email

Booking and registration mail is sent from `app.kharcha@gmail.com` as Kharchawise and routed to `support@kharchawise.com`. Set `EMAIL_API_KEY` in `.env`. Without it, the messages stay in the admin notification log.

Uploaded documents are stored in `storage/uploads` and are not public. Only the professional and an admin can open a file.
