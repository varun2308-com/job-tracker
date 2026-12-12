# Job Application Tracker

Job seekers often lose track of where they applied and which deadlines are close. This app keeps every application in one place.

## Features
- Add and delete applications
- Update status (Applied, Assessment, Interview, Offer, Rejected)
- Search by company or role, filter by status with counts
- Export all applications to CSV
- Validation and error messages on client and server

## Tech stack
MongoDB, Express, React (Vite), Node.js

## Architecture
React app -> `/api/applications` (Express routes) -> Mongoose model -> MongoDB

## Setup
Needs Node 18+ and MongoDB (local or Atlas).

    cd server
    npm install
    cp .env.example .env    # set MONGO_URI
    npm run dev

In a second terminal:

    cd client
    npm install
    npm run dev

Open http://localhost:5173

## API
| Method | URL | Purpose |
|---|---|---|
| GET | /api/applications | List |
| POST | /api/applications | Create |
| PUT | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |

## Testing
Run `npm --prefix server test` from the repository root. This runs the validation and API tests; the API tests require local MongoDB and use only the separate `jobtracker_test` database, not the database configured in `.env`.

## Known limitations
- No login, so all users share one list
- No pagination
- Only status can be edited from the UI
- No automated UI tests

## Screenshots
_Add screenshots here._

## AI development experience
_To be written: how Code0 was used, with 3-5 tasks (what it helped with, what I verified, the outcome)._
