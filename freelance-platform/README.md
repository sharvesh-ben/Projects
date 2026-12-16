# FreelanceHub — Freelancer-Client Project Collaboration Platform

A full-stack MERN (MongoDB, Express, React-free vanilla JS, Node.js) web application built for the mini-project self-learning activity. It lets **clients** post projects, **freelancers** bid on them, both sides track **milestones**, and payments move through a simulated **escrow** system that only releases funds once a client approves a deliverable. An **admin** role moderates users and resolves disputes.

## 1. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3 (custom design system), Bootstrap 5, vanilla JavaScript (fetch API), Chart.js |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT (JSON Web Tokens) + bcrypt password hashing |
| Icons/Fonts | Font Awesome 6, Google Fonts (Plus Jakarta Sans) |

## 2. Project Structure

```
freelance-platform/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── models/                   # User, Project, Bid, Milestone, Payment, Message, Notification, Review, Dispute
│   ├── controllers/               # Business logic per resource
│   ├── routes/                    # Express route definitions
│   ├── middleware/                 # auth.js (JWT + role guard), errorHandler.js
│   ├── utils/                      # generateToken.js, notify.js
│   ├── seed.js                    # Demo data seeder
│   ├── server.js                  # App entry point (also serves the frontend)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── index.html                 # Landing page + login/register
│   ├── dashboard-client.html
│   ├── dashboard-freelancer.html
│   ├── dashboard-admin.html
│   ├── projects-browse.html
│   ├── post-project.html
│   ├── project-details.html       # Bidding, milestones, escrow actions
│   ├── my-bids.html
│   ├── messages.html
│   ├── payments.html
│   ├── profile.html
│   ├── admin-users.html
│   ├── admin-disputes.html
│   ├── css/style.css
│   └── js/ (api.js, layout.js)
└── README.md
```

## 3. Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** a free MongoDB Atlas cluster

### Steps
```bash
cd backend
npm install
cp .env.example .env          # then edit MONGO_URI / JWT_SECRET if needed
npm run seed                  # loads demo users, projects, milestones, payments
npm start                     # or: npm run dev (with nodemon)
```
The server starts on **http://localhost:5000** and also serves the frontend — just open that URL in your browser. (No separate frontend server is required, but you can also open the `frontend/*.html` files directly if you point `API_BASE` at your backend.)

### Demo logins (password: `password123`)
| Role | Email |
|---|---|
| Admin | admin@demo.com |
| Client | client@demo.com |
| Client 2 | marcus@demo.com |
| Freelancer | freelancer@demo.com |
| Freelancer 2 | david@demo.com |

## 4. Core Escrow Workflow (the heart of the platform)

1. Client posts a **Project** → freelancers submit **Bids**.
2. Client **accepts a bid** → project becomes `in-progress`, freelancer is assigned.
3. Client creates a **Milestone** with an amount → a `Payment` record is created with status **`held`** (funds simulated as escrowed immediately).
4. Freelancer works and **submits a deliverable** (link + note) → milestone status becomes `submitted`.
5. Client reviews it:
   - **Approve** → milestone becomes `approved` then `paid`; the linked `Payment` flips from `held` → `released`, and freelancer earnings / client spend totals update. **This is the only code path that releases escrowed funds — premature release is blocked by the API.**
   - **Reject** → milestone goes back to `pending`/`rejected` for revision.
6. Once every milestone on a project is `paid`, the client can mark the project **Completed**, after which both sides can leave a **Review**.
7. Either party can **raise a Dispute** at any point during `in-progress`/`completed`; disputes move the project to `disputed` and appear on the **Admin → Disputes** page for resolution.

## 5. Feature Checklist (maps to the assignment's functional requirements)

- [x] Client/freelancer profile management with bio, skills, hourly rate, ratings
- [x] Project posting and proposal/bid submission
- [x] Milestone creation with deliverable upload (link) and approval workflow
- [x] Escrow-style payment release tied to milestone completion
- [x] Messaging service (threaded conversations)
- [x] Notification service (bell icon, unread indicator, auto-refresh)
- [x] Reporting dashboards: project completion rate, freelancer performance (top earners), payment disbursement trends (client, freelancer, and admin dashboards with Chart.js visualizations)
- [x] Admin moderation: verify/suspend users, resolve disputes
- [x] Role-based access control via JWT + Express middleware
- [x] Concurrent multi-client/multi-freelancer support (stateless REST API, no session coupling)

## 6. Notes for Reviewers / Next Steps

- Payments are **simulated escrow** (no real payment gateway integrated) — appropriate for an academic mini-project; a production version would integrate Stripe Connect or Razorpay Route for real fund holding.
- File "uploads" for deliverables are represented as a link field (e.g., a GitHub/Drive URL) rather than binary file storage, keeping the project lightweight; `multer` is already included in `package.json` if you want to extend this to real file uploads.
- For the System Design deliverable (ER Diagram, Use Case Diagram, Sequence Diagram) and the Mini Project Report/PPT, ask and these can be generated separately as additional documents.
