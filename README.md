<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:021B33,50:03577A,100:2EC4B6&height=200&section=header&text=MERIDIAN&fontSize=60&fontColor=E0FBFC&fontAlignY=38" alt="Meridian" width="100%" />

**A full-stack platform for visual, research-driven marine science learning**

[![Live Demo](https://img.shields.io/badge/Live_Demo-2EC4B6?style=for-the-badge)](https://meridian-ujce.onrender.com/)

![React](https://img.shields.io/badge/React-03577A?style=flat-square&logo=react&logoColor=E0FBFC)
![TypeScript](https://img.shields.io/badge/TypeScript-046E8F?style=flat-square&logo=typescript&logoColor=E0FBFC)
![Three.js](https://img.shields.io/badge/Three.js-021B33?style=flat-square&logo=threedotjs&logoColor=E0FBFC)
![Node.js](https://img.shields.io/badge/Node.js-0A7E8C?style=flat-square&logo=nodedotjs&logoColor=E0FBFC)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-023E5C?style=flat-square&logo=postgresql&logoColor=E0FBFC)

</div>

## Overview

Meridian brings species data, scientific literature, 3D anatomy and personal study notes into one application. It aggregates external scientific sources on demand, so the catalogue grows without maintaining a large local dataset.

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

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:2EC4B6,50:03577A,100:021B33&height=100&section=footer" alt="" width="100%" />

</div>