# Crumb

Crumb is a neighborhood food-delivery marketplace concept. The first milestone is a responsive customer storefront with restaurant search and cuisine filters, saved restaurants, a working cart, demo checkout, and separate restaurant and courier screens.

## Run locally

From this directory, run `npm install` and then `npm run dev`. Open `http://localhost:3000`.

## Current milestone

This is a front-end product prototype. Catalog and dashboard data are seeded in the UI, and checkout is simulated in browser state. No order is written to a server, payment is collected, or courier location is tracked yet.

## Product architecture roadmap

1. Define the PostgreSQL data model for customers, restaurants, menus, orders, payments, and delivery assignments.
2. Add server-side data access and validated order APIs so checkout creates a durable order.
3. Add authentication and role-based permissions for customer, restaurant, courier, and operations views.
4. Add order-state transitions and live updates for kitchen and courier workflows.
5. Integrate a payment provider in test mode and add deployment configuration.

The goal is to keep the first version easy to run while growing it into a real full-stack system one layer at a time.
