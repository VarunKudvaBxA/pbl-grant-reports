# PBL Grant Reports

A MERN dashboard for reviewing Project-Based Learning (PBL) grants month by month (July to September 2025).
Live link: https://pbl-grant-reports.onrender.com/

## Features
- PBL completion, evidence submission, attendance and budget use
- Draft report text, risk status and due date
- District figures with drill-down to blocks
- Budget lines and media for each grant and month

## Tech stack
MongoDB, Express, React (Vite), Node.js

## Project structure
- `client/`: React frontend
- `server/`: Express API, import script, CSV data and images

## Run locally
Requires Node 18+ and MongoDB.

```bash
cd server
npm install
npm run seed
npm start
```

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173

## Deploy (MongoDB Atlas and Render)
Environment variable: `MONGO_URI` (Atlas connection string with database `pbl`)

Build command:

```bash
cd client && npm install --include=dev && npm run build && cd ../server && npm install && npm run seed
```

Start command:

```bash
cd server && npm start
```

## Notes
- Attendance rate = total attendance / (2 × enrolment), for the Science and Math sessions.
- The three grants cover 12 of 38 districts.
- Seeding replaces existing data.
- All data and images are synthetic.
