# Yuva Çağrısı

<img src="mobile/assets/images/icon.png" alt="Yuva Çağrısı app icon" width="112" align="right">

Yuva Çağrısı is a pet adoption platform for web and mobile. It helps people in Türkiye find animals that need a permanent or temporary home, apply from the listing, and follow the decision in the app. The web and mobile interfaces use the name **Bir Yuva Bir Dost**.

[Quick start](#quick-start) · [How adoption works](#how-adoption-works) · [Security policy](SECURITY.md) · [MIT License](LICENSE)

## How adoption works

| Step | What you can do |
| --- | --- |
| Discover | Browse listings for found strays, pets being rehomed, and animals needing temporary care. Filter by city, species, size, or gender, and save listings to revisit. |
| Apply | Submit an adoption application from a listing. The listing owner can approve or decline it, and the applicant can track their status. |
| Coordinate | Discuss the animal and next steps through real-time in-app messaging. |
| Report | Report a listing for review. Administrators can review reports and moderate listings and accounts. |

## Architecture

```mermaid
flowchart LR
    Web["Web · Next.js"] -->|HTTP and Socket.IO| API["API · NestJS"]
    Mobile["Mobile · Expo / React Native"] -->|HTTP and Socket.IO| API
    API -->|Prisma| DB[("PostgreSQL 16")]
    API --> Uploads[("Local listing photos")]
```

The web and mobile clients share a TypeScript API for listings, applications, accounts, and moderation. The API stores records in PostgreSQL and serves listing photos from its local uploads directory. Socket.IO carries live chat events.

## Quick start

Use Node.js 24 LTS, npm, and Docker Compose v2. Docker runs PostgreSQL. Run the API and clients in separate terminals.

### 1. Start the API

From the repository root, create the local environment file:

```sh
cd backend
cp .env.example .env
```

Set `PORT=3001` in `backend/.env` to reserve port 3000 for the web client and its password reset link. Replace the example authentication secrets with distinct local values. The sample database connection matches the local Compose service.

```sh
npm ci
docker compose up -d --wait postgres
npm run prisma:generate
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

The seed populates the 81 city options and creates a demo administrator. Use it with a disposable local database. Open [localhost:3001](http://localhost:3001) and check for `"status":"ok"`.

### 2. Start the web client

In a new terminal from the repository root:

```sh
cd frontend
npm ci
npm run dev -- --port 3000
```

Open [localhost:3000](http://localhost:3000). The web client defaults to `http://localhost:3001` for the API. If you change the API address, set `NEXT_PUBLIC_API_URL` in `frontend/.env.local` and restart the web client.

### 3. Start the Android client

In a new terminal from the repository root, create `mobile/.env`. For the Android Studio emulator, use:

```dotenv
EXPO_PUBLIC_API_URL=http://10.0.2.2:3001
```

On a physical Android device, replace `10.0.2.2` with the API computer's LAN IP address and connect both devices to the same network. Start the Android emulator before running the Android script, or use `npm start` to open Expo and scan its QR code on a physical device with a compatible Expo Go client.

```sh
cd mobile
npm ci
npm run android
```

### Try the adoption flow

Create two test accounts. Publish a listing with the first account. In a separate browser profile or private window, open the listing with the second account and submit an application. Return to the first account to review it, then check the decision under **Başvurularım** in the applicant session. Open a conversation from the listing to try messaging.

Stop the database with `npm run db:down` from `backend/`. The Compose volume retains the local database. The [security policy](SECURITY.md) describes the development setup and how to report vulnerabilities.

## License

Yuva Çağrısı is distributed under the [MIT License](LICENSE).
