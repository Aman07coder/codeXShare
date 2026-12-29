# CodeXShare

**Real-time collaborative code editor** · React · Node.js · Socket.IO

[Live app](https://code-x-share.vercel.app) · [Architecture](#-how-it-works) · [Local setup](#-run-locally) · [Developer](https://github.com/Aman07coder)

---

> **Code. Collaborate. Build.**

A real-time collaborative code editor. Create a room, share the Room ID, and multiple people can edit the same code together, with live presence and join/leave notifications.

![React](https://img.shields.io/badge/React-17-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socketdotio&logoColor=white)
![CodeMirror](https://img.shields.io/badge/CodeMirror-5-D30707)

## ✨ Features

- **Unique Room IDs:** generate a new room (UUID v4) or join an existing one with its ID.
- **Real-Time Code Sync:** edits propagate instantly to everyone in the room via Socket.IO (WebSocket transport).
- **Late-Joiner Sync:** a user who joins mid-session automatically receives the current code from existing participants.
- **Live User Tracking:** see everyone currently connected, with avatars.
- **Notifications:** instant join/leave toasts using React Hot Toast.
- **Rich Editor:** CodeMirror 5 with the Dracula theme, line numbers, line wrapping, auto-close brackets and tags, and C/C++ syntax highlighting.
- **Copy Room ID:** one-click copy to share the room.

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React 17, React Router v6, CodeMirror 5, CSS |
| Backend | Node.js, Express, Socket.IO 4 |
| Utilities | UUID, React Hot Toast, React Avatar |

## 🧠 How It Works

```mermaid
sequenceDiagram
    participant A as Existing Client
    participant S as Server (Socket.IO)
    participant B as New Client

    B->>S: JOIN (roomId, username)
    S-->>A: JOINED (clients, username, socketId)
    S-->>B: JOINED (clients, username, socketId)
    A->>S: SYNC_CODE (current code, B's socketId)
    S-->>B: CODE_CHANGE (code)
    Note over A,B: From here on, every edit is broadcast
    A->>S: CODE_CHANGE (roomId, code)
    S-->>B: CODE_CHANGE (code)
```

1. A user creates or enters a Room ID and username on the home page, then is redirected to `/editor/:roomId`.
2. The client connects to the server and emits `JOIN`. The server registers the user, adds the socket to the room, and broadcasts the updated client list to everyone in the room.
3. Existing clients respond with their current code so the new user is brought up to date.
4. On each editor change, the client emits `CODE_CHANGE`, and the server relays it to the other sockets in the room. An origin check prevents echo loops.
5. On disconnect, the server notifies the room and removes the user from the client list.

### Socket Events

| Event | Direction | Purpose |
|-------|-----------|---------|
| `join` | client → server | Join a room with a username |
| `joined` | server → clients | Updated client list and who joined |
| `code-change` | both | Broadcast editor content |
| `sync-code` | client → server | Send current code to a specific new joiner |
| `disconnected` | server → clients | Notify that a user left |

## 📁 Project Structure

```
codeXShare/
├── public/                 # Static assets, index.html, logos
├── src/
│   ├── components/
│   │   ├── Client.js       # Avatar + username of a connected user
│   │   └── Editor.js       # CodeMirror editor + socket listeners
│   ├── pages/
│   │   ├── Home.js         # Create / join room form
│   │   └── EditorPage.js   # Room view: sidebar + editor
│   ├── Actions.js          # Socket event names (shared by client and server)
│   ├── socket.js           # Socket.IO client initialisation
│   ├── App.js              # Routes + toast provider
│   └── index.js
├── server.js               # Express + Socket.IO server (also serves the build)
└── package.json
```

## 💻 Run Locally

### Prerequisites

- [Node.js](https://nodejs.org/) v16 or higher
- npm

### 1. Clone the repository

```bash
git clone https://github.com/Aman07coder/codeXShare.git
cd codeXShare
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
REACT_APP_BACKEND_URL=http://localhost:5000
```

> `REACT_APP_*` variables are embedded at **build time**, so set this before building.

### 4. Build and start

```bash
npm start
```

This builds the React app and starts the server, which serves both the frontend and the WebSocket endpoint at **http://localhost:5000**.

To try it with multiple users, open the same room URL in two different browser windows.

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Build the frontend and run the production server |
| `npm run build` | Create the production build |
| `npm run server:dev` | Run the server with nodemon (auto-restart) |
| `npm run server:prod` | Run the server without rebuilding |
| `npm run start:front` | Run the React dev server (port 3000) |

## 🚀 Deployment

Vercel: the React frontend runs as a static build, with the Socket.IO WebSocket function at `/api/socket-io`. Use Fluid compute and the repository Vercel configuration. No backend URL environment variable is required on the Vercel domain. Clients reconnect, rejoin rooms and restore the current document after a connection interruption.

Room state is temporary, in memory per function instance. A production deployment with reliable multi-instance synchronization needs a shared database or Redis adapter. For the normal standalone Node server, all connected users share the same instance.

The server serves the built frontend, so the whole app deploys as a single Node service on platforms like Render or Railway.

- **Build command:** `npm install && npm run build`
- **Start command:** `npm run server:prod`
- **Environment variable:** `REACT_APP_BACKEND_URL` = your deployed app URL (must be set **before** the build runs)

## 🗺️ Roadmap

- [ ] Send incremental changes (or use a CRDT such as Yjs) instead of the full document, to handle simultaneous edits and preserve cursor position
- [ ] Language selector with matching syntax highlighting modes
- [ ] Persist room code on the server (e.g. Redis or MongoDB)
- [ ] Remote cursors and selections
- [ ] Room membership validation on the server
- [ ] Automated tests

## 👨‍💻 Author

**Aman Kumar** - [GitHub](https://github.com/Aman07coder)

If you found this project useful, consider giving it a ⭐
