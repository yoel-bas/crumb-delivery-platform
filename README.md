# Crumb

Crumb is a neighborhood food-delivery marketplace concept built with Next.js, React, TypeScript, Node.js Route Handlers, PostgreSQL, and Prisma.

## Run locally

From this directory:

```bash
npm install
cp .env.example .env
docker run --name crumb-postgres -e POSTGRES_USER=crumb -e POSTGRES_PASSWORD=crumb -e POSTGRES_DB=crumb -p 5432:5432 -v crumb-postgres-data:/var/lib/postgresql/data -d postgres:17-alpine
npm run db:deploy
npm run db:seed
npm run dev
```

Open `http://localhost:3000`. If the `crumb-postgres` container already exists, start it with `docker start crumb-postgres` instead of running the `docker run` command again.

## Current milestone

The restaurant catalog and menu are seeded in PostgreSQL. The storefront loads them through `GET /api/restaurants`, and checkout posts to `POST /api/orders`. The API validates the request, reloads item prices from the database, calculates totals in integer cents, then creates the order and its line items in one transaction. `GET /api/orders/[id]` returns the public tracking summary without customer contact or address details.

## How the order flow works

1. `src/app/page.tsx` serves the storefront and `src/components/CrumbApp.tsx` owns browser interactions such as filters, cart quantities, and checkout form state.
2. On page load, the browser requests `GET /api/restaurants`. That Next.js Route Handler queries PostgreSQL through Prisma and returns restaurants with available menu items.
3. Checkout sends restaurant ID, guest details, item IDs, and quantities to `POST /api/orders`. It never sends trusted prices.
4. The server validates the request with Zod, confirms all dishes belong to the selected open restaurant, recalculates fees from database records, then saves the order and order items inside a database transaction.
5. The response includes a durable order ID and number. The public tracking endpoint deliberately omits the guest's email, address, and delivery notes.

The delivery-area picker requests browser geolocation only after the customer clicks it. If permission is granted, the interface shows the current coordinates and includes them with a submitted order; if it is denied or unavailable, the customer can choose a sample area and enter a street address at checkout. Crumb does not send coordinates to a third-party geocoding service.

Next.js runs its server code on Node.js here. Route Handlers are the backend API, so the project has one app and one deployment instead of a separate frontend and Node server.

Checkout is still in demo mode: it creates a real local database order, but it does not collect payment. Authentication, role permissions, restaurant status updates, courier assignment, live tracking, and deployment configuration are future milestones.

## Product architecture roadmap

1. Add authentication and role-based permissions for customer, restaurant, courier, and operations views.
2. Add restaurant-side order acceptance and preparation status transitions.
3. Add courier assignment and live delivery tracking.
4. Integrate a payment provider in test mode and handle payment webhooks.
5. Add deployment configuration and production observability.

The goal is to keep the first version easy to run while growing it into a real full-stack system one layer at a time.
