# CrisisGrid — Frontend Integration Guide

## Base URL
```
http://localhost:5000          # local dev
https://your-app.render.com   # production
```

---

## REST API

### Fetch all active incidents (with filters)
```js
const res = await fetch(`${BASE_URL}/api/incidents?status=active&severity=critical`);
const { data, meta } = await res.json();
// data = array of incidents
// meta = { total, page, limit, pages }
```

### Submit a new incident
```js
const res = await fetch(`${BASE_URL}/api/incidents`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    type: "fire",
    description: "Building on fire near downtown",
    severity: "critical",
    location: { lat: 40.7128, lng: -74.0060 },
    image: "https://...",       // optional
    reportedBy: "anon",         // optional
  }),
});
const { data } = await res.json();
```

### Update an incident status
```js
await fetch(`${BASE_URL}/api/incidents/${id}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ status: "resolved" }),
});
```

### Get nearby incidents (geospatial)
```js
const res = await fetch(`${BASE_URL}/api/incidents/nearby?lat=40.71&lng=-74.00&radius=15`);
// radius is in km, default 10
```

---

## Real-Time (Socket.io)

```js
import { io } from "socket.io-client";

const socket = io(BASE_URL, { transports: ["websocket"] });

// New incident reported anywhere
socket.on("newIncident", ({ data }) => {
  addMarkerToMap(data);
});

// Existing incident updated
socket.on("updateIncident", ({ data }) => {
  refreshMarker(data._id, data);
});

// Cleanup
socket.on("disconnect", () => console.warn("WS disconnected"));
```

---

## Incident object shape
```json
{
  "_id": "664abc...",
  "type": "fire",
  "description": "...",
  "severity": "critical",
  "status": "active",
  "location": {
    "type": "Point",
    "coordinates": [-74.006, 40.7128],
    "lat": 40.7128,
    "lng": -74.006
  },
  "image": null,
  "reportedBy": "anonymous",
  "createdAt": "2024-06-01T12:00:00.000Z",
  "updatedAt": "2024-06-01T12:05:00.000Z"
}
```

---

## Fallback: Polling (no sockets)
```js
useEffect(() => {
  const poll = setInterval(async () => {
    const res = await fetch(`${BASE_URL}/api/incidents`);
    const { data } = await res.json();
    setIncidents(data);
  }, 5000);
  return () => clearInterval(poll);
}, []);
```

---

## Health check
```
GET /health
→ { success: true, status: "ok", uptime: 342.1 }
```
