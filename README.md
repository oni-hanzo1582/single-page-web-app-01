# single-page-web-app-01

A single-page web app for practicing requests and responses (`req` / `res`) between a Next.js frontend and its API routes — with a working **register / login** system backed by MongoDB.

## Features

- **Register** — username, email and password, with validation and duplicate checks
- **Login** — sign in with either username or email
- **Session** — signed, `httpOnly` cookie, renewed on every visit; expires after 7 days of inactivity
- **Logout**
- **Minimal UI** — brown / white / black theme on Bootstrap 5
- **Responsive** — phones (incl. notched iPhones), tablets and desktop
- All user-facing messages are in Thai

## Tech stack

| Layer    | Tech                                                    |
| -------- | ------------------------------------------------------- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript           |
| Styling  | Bootstrap 5 + custom theme (`src/app/globals.css`)      |
| Database | MongoDB Atlas via Mongoose                              |
| Auth     | bcryptjs (password hashing), HMAC-signed session cookie |

## Getting started

**Requirements:** Node.js 20.9+ and a MongoDB database (e.g. a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster).

```bash
git clone https://github.com/oni-hanzo1582/single-page-web-app-01.git
cd single-page-web-app-01
npm install
```

Create a `.env.local` file in the project root:

```bash
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<database>
SESSION_SECRET=<random string, at least 32 characters>
```

Generate a session secret with:

```bash
openssl rand -hex 32
```

Then start the dev server and open [http://localhost:3000](http://localhost:3000):

```bash
npm run dev
```

> `.env.local` is gitignored — never commit it. When deploying (e.g. Vercel), set `MONGODB_URI` and `SESSION_SECRET` in the host's environment variables.

## Environment variables

| Name             | Required | Description                                                  |
| ---------------- | -------- | ------------------------------------------------------------ |
| `MONGODB_URI`    | Yes      | MongoDB connection string                                    |
| `SESSION_SECRET` | Yes      | Secret used to sign session cookies. Changing it logs everyone out. |

## API

All endpoints accept and return JSON. Error responses have the shape `{ "message": "..." }`.

| Method | Endpoint        | Description                     | Success |
| ------ | --------------- | ------------------------------- | ------- |
| POST   | `/api/register` | Create an account               | `201`   |
| POST   | `/api/login`    | Log in and set session cookie   | `200`   |
| POST   | `/api/logout`   | Clear session cookie            | `200`   |
| GET    | `/api/me`       | Get the logged-in user          | `200`   |

### `POST /api/register`

```json
{ "username": "somchai", "email": "somchai@example.com", "password": "secret123" }
```

- All fields required; email must be valid; password at least 6 characters → otherwise `400`
- Username or email already taken → `400`
- Success → `201`:

```json
{
  "message": "สมัครสมาชิกสำเร็จ",
  "user": { "id": "…", "username": "somchai", "email": "somchai@example.com", "createdAt": "…" }
}
```

### `POST /api/login`

```json
{ "identifier": "somchai", "password": "secret123" }
```

- `identifier` can be a username **or** an email
- Missing fields → `400`; wrong username/email or password → `401` (same message for both, so it doesn't reveal which accounts exist)
- Success → `200` with `{ message, user }` and a `session` cookie

### `GET /api/me`

Always returns `200`: `{ user }` for the current session, or `{ "user": null }` if not logged in. Each successful call also renews the session for another 7 days, so active users stay logged in.

> Passwords are hashed with bcrypt and are never included in any response.

### Try it with curl

```bash
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{"username":"somchai","email":"somchai@example.com","password":"secret123"}'

curl -c cookies.txt -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"identifier":"somchai","password":"secret123"}'

curl -b cookies.txt http://localhost:3000/api/me
```

## Project structure

```
src/
├── app/
│   ├── api/
│   │   ├── register/route.ts   # POST: create account
│   │   ├── login/route.ts      # POST: log in, set session cookie
│   │   ├── logout/route.ts     # POST: clear session cookie
│   │   └── me/route.ts         # GET: current user
│   ├── layout.tsx              # fonts, Bootstrap, viewport
│   ├── page.tsx                # the single page (renders AuthApp)
│   └── globals.css             # theme + responsive styles
├── components/
│   ├── AuthApp.tsx             # login/register tabs + profile view
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   └── FormAlert.tsx
├── lib/
│   ├── mongodb.ts              # cached Mongoose connection
│   └── session.ts              # sign/verify session cookie
├── models/
│   └── User.ts                 # User schema
└── types/
    └── user.ts
```

## Scripts

| Command         | Description                  |
| --------------- | ---------------------------- |
| `npm run dev`   | Start the dev server         |
| `npm run build` | Build for production         |
| `npm run start` | Run the production build     |
| `npm run lint`  | Run ESLint                   |

## Notes

- `next.config.ts` enables `cacheComponents`. The `/` page sets `export const instant = false` to skip instant-navigation validation, because the auth UI is fully client-side.
