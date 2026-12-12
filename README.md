# Job Application Tracker

Job seekers often lose track of where they applied, which deadlines are close and when to follow up. This app keeps every application in one place and suggests what to do next.

## Features
- Add, edit and delete applications
- Pipeline board with drag and drop
- Dashboard with applications, interviews, offers and response rate
- Reminders for close deadlines and follow-ups
- Copy a follow-up email
- Skill match against a job description (keyword matching)
- Search, CSV export and dark mode
- Validation and error handling

## Technologies
MongoDB, Mongoose, Express, React (Vite), Node.js

## Architecture
React app → Express routes (/api/applications) → Mongoose model → MongoDB

## Setup and run
Needs Node.js 22 or later and MongoDB running locally.

Backend:

    cd server
    npm install
    copy .env.example .env
    npm run dev

Frontend (second terminal):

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
    cd server
    npm test

14 tests cover validation and all four routes. API tests use a separate jobtracker_test database.

## Screenshots
![Board](screenshots/board.png)
![Dark mode](screenshots/dark.png)
![CSV export](screenshots/csv.png)

## AI development experience
The starting code and UI were built with help from another AI tool (Claude). I then used Code0 (CodeZero) for these tasks.

### 1. CSV export
- **How Code0 helped:** planned and wrote the Export CSV feature.
- **What I verified:** all applications appeared in Excel, and a note with commas and quotes stayed in one cell.
- **Outcome:** working. The files were first saved to my old folder, so I copied them to the cloned one.

### 2. API tests
- **How Code0 helped:** moved the app into app.js and wrote tests for the four routes.
- **What I verified:** I ran the tests and they hung.
- **Outcome:** the server started before the test waited for it. I fixed this with help from Claude, and all 14 tests pass.

### 3. Code review of skill match
- **How Code0 helped:** found missed spellings such as NodeJS, underscore false matches and a limited skill list.
- **What I verified:** "NodeJS, React" with the skill "React" showed 100%, which was wrong.
- **Outcome:** I fixed it with help from Claude, and it now shows 50%.

## Known limitations
- No login or pagination
- No automated UI tests
- Skill match only knows a fixed list of skills