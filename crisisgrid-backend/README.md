# CrisisGrid Backend

Real-time crisis response API built with Node.js, Express, MongoDB, and Socket.io.

## Stack
- **Runtime**: Node.js 18+
- **Framework**: Express 4
- **Database**: MongoDB (Mongoose 8)
- **Real-time**: Socket.io 4
- **Deploy**: Render / Railway

---

## Local Setup

```bash
cd crisisgrid-backend
npm install
cp .env.example .env
# Fill in MONGO_URI and CLIENT_ORIGIN in .env
npm run dev
```

Server starts at `http://localhost:5000`

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/incidents` | List all (supports filters) |
| POST | `/api/incidents` | Report new incident |
| GET | `/api/incidents/:id` | Get single incident |
| PATCH | `/api/incidents/:id` | Update status/severity |
| GET | `/api/incidents/nearby` | Geo-proximity search |
| GET | `/health` | Server health check |

### Query Filters (GET /api/incidents)
- `?type=fire|accident|medical|flood|other`
- `?severity=low|medium|high|critical`
- `?status=active|resolved`
- `?page=1&limit=50`

---

## Socket.io Events

| Event | Direction | Payload |
|-------|-----------|---------|
| `newIncident` | Server → Client | `{ success, data: incident }` |
| `updateIncident` | Server → Client | `{ success, data: incident }` |

---

## Deploy on Render

1. Push to GitHub
2. New Web Service → connect repo
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add env vars: `MONGO_URI`, `CLIENT_ORIGIN`, `PORT`

---

## Folder Structure

```
/backend
 ├── server.js                  # Entry point + Socket.io
 ├── config/
 │    └── db.js                 # MongoDB connection
 ├── models/
 │    └── Incident.js           # Schema + geospatial index
 ├── controllers/
 │    └── incidentController.js # All business logic
 ├── routes/
 │    └── incidentRoutes.js     # Route definitions
 ├── middleware/
 │    └── errorHandler.js       # 404 + global error handler
 ├── utils/
 │    ├── apiResponse.js        # Unified response envelope
 │    └── validators.js         # Input validation
 ├── .env.example
 └── package.json
```
