# EcoGrant AI

Climate and ESG matchmaking workspace for Indonesian companies and community projects.

## Local setup

1. Install Node.js 20+ and Docker Desktop.
2. Copy `.env.example` to `.env` and set a long random `AUTH_SECRET`.
3. Start PostgreSQL with PostGIS: `docker compose up -d`.
4. Install packages: `npm install`.
5. Create the schema and PostGIS indexes: `npm run db:migrate`.
6. Generate the Prisma client and load demo records: `npm run db:generate` then `npm run db:seed`.
7. Start the app: `npm run dev`.

The demo seed includes 2 corporate and 3 community organizations. All demo users use password `EcoGrantDemo2026!`:

- `admin@demo.ecogrant.id` - super admin
- `verifier@demo.ecogrant.id` - field verifier
- `nusantara-energi@demo.ecogrant.id` - company PIC
- `pesisir-banyuasin@demo.ecogrant.id` - community admin

Demo accounts and data are for local development only. The map tiles use the public MapLibre demo style. Verification documents are stored outside the public web root and served through an authenticated route. Field evidence photos are stored under `public/uploads` for the public impact gallery; deploy production uploads to durable object storage and review privacy requirements before accepting real GPS-tagged evidence.
