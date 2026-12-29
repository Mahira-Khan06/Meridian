<div align="center">

<img src="banner.svg" alt="Meridian" width="100%" />

**A full-stack platform for visual, research-driven marine science learning**

[![Live Demo](https://img.shields.io/badge/Live_Demo-2EC4B6?style=for-the-badge)](https://meridian-ujce.onrender.com/)

![React](https://img.shields.io/badge/React-03577A?style=flat-square&logo=react&logoColor=E0FBFC)
![TypeScript](https://img.shields.io/badge/TypeScript-046E8F?style=flat-square&logo=typescript&logoColor=E0FBFC)
![Three.js](https://img.shields.io/badge/Three.js-021B33?style=flat-square&logo=threedotjs&logoColor=E0FBFC)
![Node.js](https://img.shields.io/badge/Node.js-0A7E8C?style=flat-square&logo=nodedotjs&logoColor=E0FBFC)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-023E5C?style=flat-square&logo=postgresql&logoColor=E0FBFC)

</div>

## Overview

Meridian is a full-stack web application that makes marine science easier to explore and study. Information on a single species is usually scattered across encyclopedias, taxonomy databases, research journals and video platforms. Meridian brings these together in one workspace, built for students, marine biology enthusiasts and independent researchers.

A user can search for an organism, examine its anatomy through interactive 3D models, read related research papers, ask an AI companion to explain difficult passages and save notes along the way, without leaving the application.

Under the hood, a React and TypeScript client communicates with an Express REST API backed by PostgreSQL. External scientific data is retrieved on demand and cached on the server, while user accounts, notes and reading progress are stored persistently. Unsaved drafts are kept locally and synchronised later, with concurrency control to prevent one edit from overwriting another.

## Features

| Feature | Description |
|---|---|
| Species search | Common and scientific name lookup with taxonomy and occurrence records |
| 3D anatomy | Procedurally built Three.js models with animated biological processes |
| Research reader | Europe PMC papers in a paginated view with notes and narration |
| AI companion | Contextual explanations by text or voice |
| Study workspace | Bookmarks, autosaved drafts, revision history and cross-device sync |

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Three.js, IndexedDB, Web Speech API |
| Backend | Node.js 24, Express, TypeScript |
| Database | PostgreSQL (Neon), PGlite for local development |
| APIs | OpenAI, Europe PMC, WoRMS, OBIS, Wikipedia, Sketchfab, YouTube |
| Deployment | Render |

## Architecture

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#03577A','primaryTextColor':'#E0FBFC','primaryBorderColor':'#2EC4B6','lineColor':'#2EC4B6'}}}%%
flowchart LR
    F[React client] <--> I[(IndexedDB)]
    F --> A[Express REST API]
    A --> P[(PostgreSQL)]
    A --> E[Scientific, media<br/>and AI APIs]
```

## Engineering Highlights

- Optimistic concurrency control to prevent conflicting note updates
- Local draft persistence with IndexedDB and server synchronisation
- Server-side caching and lazy loading of resource-heavy components
- Session authentication with HTTP-only cookies, rate limiting and input validation

## Getting Started

```bash
git clone <repository-url>
cd meridian
npm install
npm run dev
```

Set `DATABASE_URL` and `OPENAI_API_KEY` in `.env`. `YOUTUBE_API_KEY` is optional.

<div align="center">

Built by **Mahira Khan**

</div>