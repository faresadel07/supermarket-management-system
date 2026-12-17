<div align="center">

# Online SuperMarket Management System

### A full stack store and back office built on a serious relational database.

</div>

---

## Overview

Products, categories, suppliers, customers, orders and inventory, managed from a
modern dashboard. The interesting part is underneath: the business rules live in the
database itself, so stock and totals stay correct no matter which client writes to it.

## Database

- **9 normalized tables** with foreign keys, indexes and CHECK constraints
- **5 views** for reporting
- **4 stored procedures and 1 function**
- **3 triggers** that keep inventory and order totals correct automatically
- **Transactions** with row locking (`SELECT ... FOR UPDATE`) when placing and cancelling orders, so two customers can never buy the last item twice
- **Roles** for users with hashed passwords

## Application

- Full CRUD for every entity
- Reports: sales summary, best customers, product availability and low stock alerts, with charts
- REST API in Node.js and Express

## Stack

| Layer | Choice |
| --- | --- |
| Database | MySQL 8 |
| Backend | Node.js, Express, mysql2 |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Charts | Recharts |

## Run locally

1. Create the database by running the scripts in `backend/database` in order, `01` to `05`.
2. Copy `backend/.env.example` to `backend/.env` and set your MySQL credentials.
3. Start the API and the dashboard:

```bash
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```

`DEMO_QUERIES.sql` contains ready queries that show every view, procedure and trigger in action.

Team project for the Advanced Database Systems course, Hashemite University, 2026.
