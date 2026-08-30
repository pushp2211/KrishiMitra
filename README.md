# 🌱 KrishiMitra — Plant Disease Detection & AI Agricultural Advisor

[![React](https://img.shields.io/badge/Frontend-React%2019%20%7C%20Vite%20%7C%20Material--UI-blue.svg)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express%205-green.svg)](https://nodejs.org/)
[![Database](https://img.shields.io/badge/Database-MongoDB%20Atlas-forestgreen.svg)](https://www.mongodb.com/)
[![FastAPI](https://img.shields.io/badge/AI%20Microservice-FastAPI%20%7C%20LiteRT-teal.svg)](https://fastapi.tiangolo.com/)
[![Model](https://img.shields.io/badge/Model-Float16%20TFLite%20(44.9%20MB)-orange.svg)](https://www.tensorflow.org/lite)
[![Cloud](https://img.shields.io/badge/Deployment-Google%20Cloud%20Run%20%2B%20Render-red.svg)](https://cloud.google.com/run)

**KrishiMitra** is a full-stack, enterprise-grade agricultural intelligence platform that empowers farmers and agricultural researchers with **real-time leaf disease diagnosis** and an **interactive multilingual AI chatbot**.

The system pairs a lightweight, quantized deep learning vision model (ResNet50 `.tflite`) with a Retrieval-Augmented Generation (RAG) conversational agent powered by **Google Gemini** and a comprehensive plant disease knowledge base.

---

## 📑 Table of Contents

- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Supported Crops & Disease Classes](#-supported-crops--disease-classes)
- [Tech Stack](#-tech-stack)
- [Project Directory Structure](#-project-directory-structure)
- [Getting Started Locally](#-getting-started-locally)
  - [Prerequisites](#prerequisites)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. FastAPI AI Service Setup](#2-fastapi-ai-service-setup)
  - [3. Node.js Express Server Setup](#3-nodejs-express-server-setup)
  - [4. React Vite Client Setup](#4-react-vite-client-setup)
- [Environment Variables Configuration](#-environment-variables-configuration)
- [Daily Quotas & Rate Limiting](#-daily-quotas--rate-limiting)
- [API Documentation](#-api-documentation)
- [Cloud Deployment Guide](#-cloud-deployment-guide)
  - [AI Model Service (Google Cloud Run)](#ai-model-service-google-cloud-run)
  - [Backend Server (Render)](#backend-server-render)
  - [Frontend Client (Vercel)](#frontend-client-vercel)
- [Contributing & License](#-license)

---

## 🌟 Key Features

### 1. Instant Plant Disease Diagnosis
- **Deep Learning Vision Engine**: Utilizes a float16 quantized **ResNet50 `.tflite`** model (44.9 MB) running via **Google LiteRT (`ai-edge-litert`)**.
- **Multi-Crop Flip-Averaging Preprocessing**: Evaluates 10 augmented crops per image at inference time to ensure high accuracy regardless of photo angles or framing.
- **Non-Leaf Detection**: Accurately detects and rejects non-leaf/unrelated images to prevent false positive diagnoses.
- **Confidence Scoring**: Returns top-5 probability rankings with disease descriptions and raw classes.

### 2. KrishiMitra Multilingual AI Assistant
- **RAG-Powered Advisory**: Uses a specialized agricultural disease database ([`plant_disease.txt`](fastApi-service/app/prompt/plant_disease.txt)) with **Google Gemini (Flash Lite)** to provide accurate, science-backed treatment and prevention advice.
- **Real-Time Token Streaming**: Streams responses via Server-Sent Events (SSE) for zero perceived latency.
- **Multilingual Support**: Can converse in English, Hindi, and regional languages.
- **Context-Aware Follow-Ups**: Remembers the latest diagnosed disease and chat history to answer contextual questions like *"What fungicides should I spray?"* or *"How to prevent it next season?"*.

### 3. Fair-Use Daily Quota Protection
- **Diagnosis Limit**: **15 plant scans / day per account**.
- **Chatbot Limit**: **20 messages / day per account**.
- **Centralized MongoDB Tracking**: Synchronized across devices in real-time (laptop, mobile, tablet) and automatically resets at midnight (`00:00 AM`).
- **Cost Protection**: Blocks requests before calling external AI services, guaranteeing $0 cloud bills.

### 4. User Dashboard & History Analytics
- **Secure Authentication**: JWT access & refresh tokens with HTTP-only cookies, password hashing with bcrypt, and email verification.
- **Cloudinary Image Hosting**: Stores uploaded leaf scans in the cloud with secure CDN URLs.
- **Comprehensive History**: Displays disease severity badges, healthy/infected counters, confidence percentages, and timestamps.

---

## 🏗 System Architecture

```
                                 ┌──────────────────────────────┐
                                 │   React 19 Frontend (Vite)   │
                                 │   MUI + i18next + Dashboard  │
                                 └──────────────┬───────────────┘
                                                │
                                    REST API / SSE Streams
                                                ▼
                                 ┌──────────────────────────────┐
                                 │   Node.js Express Server     │
                                 │   Auth, Rate Limits, History │
                                 └───────┬──────────────┬───────┘
                                         │              │
                     Images & User Data  │              │  Multipart Image / Chat Prompt
                                         ▼              ▼
                    ┌─────────────────────────┐  ┌────────────────────────────────┐
                    │   MongoDB Atlas &       │  │   FastAPI AI Microservice      │
                    │   Cloudinary Storage    │  │   (Google Cloud Run / LiteRT)  │
                    └─────────────────────────┘  └──────────────┬─────────────────┘
                                                                │
                                                ┌───────────────┴────────────────┐
                                                ▼                                ▼
                                  ┌───────────────────────────┐    ┌───────────────────────────┐
                                  │  Float16 TFLite ResNet50  │    │  Google Gemini Flash Lite  │
                                  │  Vision Inference (~50ms) │    │  RAG Knowledge Retriever   │
                                  └───────────────────────────┘    └───────────────────────────┘
```

---

## 🌿 Supported Crops & Disease Classes

The model detects **21 distinct classes** across key agricultural crops:

| Crop | Classes / Diagnoses |
| :--- | :--- |
| 🥔 **Potato** | `Potato - Early Blight`, `Potato - Late Blight`, `Potato - Healthy` |
| 🍅 **Tomato** | `Tomato - Bacterial Spot`, `Tomato - Early Blight`, `Tomato - Late Blight`, `Tomato - Leaf Mold`, `Tomato - Septoria Leaf Spot`, `Tomato - Spider Mites`, `Tomato - Target Spot`, `Tomato - Yellow Leaf Curl Virus`, `Tomato - Mosaic Virus`, `Tomato - Healthy` |
| 🫑 **Pepper Bell**| `Pepper Bell - Bacterial Spot`, `Pepper Bell - Healthy` |
| 🌾 **Wheat** | `Wheat - Brown Rust`, `Wheat - Mildew`, `Wheat - Septoria`, `Wheat - Yellow Rust`, `Wheat - Healthy` |
| ❌ **Non-Crop** | `Non-Leaf Objects` (Rejection class for diagrams, humans, animals, tools) |

---

## 🛠 Tech Stack

### Frontend Client
- **Framework**: React 19, Vite
- **UI & Styling**: Material UI (MUI v6), Emotion, Framer Motion
- **State & Routing**: React Router v7, Redux Toolkit
- **Localization**: `i18next`, `react-i18next`
- **HTTP Client**: Axios with interceptors

### Backend API Server
- **Runtime**: Node.js (ES Modules)
- **Web Framework**: Express 5
- **Database**: MongoDB Atlas via Mongoose
- **Authentication**: JSON Web Tokens (JWT), bcrypt
- **File Uploads**: Multer, Cloudinary SDK
- **Security & Validation**: Helmet, CORS, Zod, Express Rate Limit

### AI Model & Chatbot Service
- **Framework**: Python 3.11 / 3.12, FastAPI, Uvicorn
- **ML Runtime**: `ai-edge-litert` (Google LiteRT) / `numpy` / `Pillow`
- **Model Format**: TensorFlow Lite (`best_plant_model.tflite`, float16 quantized, 44.92 MB)
- **LLM & RAG**: `langchain-google-genai`, Google Gemini Flash Lite
- **Containerization**: Docker, Google Cloud Run

---

## 📁 Project Directory Structure

```text
Plant-disease-detection/
├── client/                           # React 19 Frontend
│   ├── src/
│   │   ├── api/                      # Axios instance and API endpoints
│   │   ├── components/               # UI components (dashboard, chat, upload, auth)
│   │   ├── pages/                    # Landing, Dashboard, Login, Register, History
│   │   ├── locales/                  # i18n translation strings (en, hi)
│   │   └── App.jsx                   # Main routing & state
│   ├── public/
│   │   └── _redirects                # SPA routing for Netlify/Render
│   ├── vercel.json                   # SPA routing for Vercel
│   ├── package.json
│   └── vite.config.js
│
├── server/                           # Node.js Express Backend
│   ├── src/
│   │   ├── controllers/              # Predict, Chat, Auth, Diagnosis controllers
│   │   ├── models/                   # User, Diagnosis, ChatSession Mongoose schemas
│   │   ├── routes/                   # Express route definitions
│   │   ├── middlewares/              # JWT auth, Multer upload, Rate limiting
│   │   ├── utils/                    # Cloudinary helper, ApiError, AsyncHandler
│   │   └── app.js                    # Express app configuration
│   └── package.json
│
├── fastApi-service/                  # FastAPI AI Inference & Chatbot Microservice
│   ├── app/
│   │   ├── prompt/plant_disease.txt  # RAG knowledge base for 21 diseases
│   │   ├── services/
│   │   │   ├── inference_service.py  # LiteRT TFLite inference & image multi-crop
│   │   │   ├── chat_service.py       # SSE streaming & conversation manager
│   │   │   └── chatbot_runtime.py    # RAG chain & Gemini integration
│   │   ├── config.py                 # Pydantic configuration & env loader
│   │   ├── routes.py                 # /predict, /chat, /health routes
│   │   └── main.py                   # FastAPI application factory
│   ├── model/
│   │   └── best_plant_model.tflite   # Float16 quantized model (44.92 MB)
│   ├── labels.json                   # Class mapping for 21 output categories
│   ├── Dockerfile                    # Docker build for Google Cloud Run
│   ├── Procfile                      # Buildpack entrypoint
│   └── requirements.txt
│
└── README.md
```

---

## 🚀 Getting Started Locally

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **Python**: v3.11 or v3.12
- **MongoDB**: A free MongoDB Atlas cluster connection string
- **Google AI Studio Key**: Free Gemini API Key from [Google AI Studio](https://aistudio.google.com/)
- **Cloudinary Account**: Free Cloudinary cloud name, API key, and API secret

---

### 1. Clone the Repository

```bash
git clone https://github.com/abhiishhekk/Plant-disease-detection.git
cd Plant-disease-detection
```

---

### 2. FastAPI AI Service Setup

```bash
cd fastApi-service

# Create and activate a Python virtual environment
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install lightweight dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env  # Or create .env manually
```

Add the following to `fastApi-service/.env`:
```env
GOOGLE_API_KEY=your_gemini_api_key_here
CHATBOT_WARMUP=false
```

Start the FastAPI service:
```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
*Health check URL: [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)*

---

### 3. Node.js Express Server Setup

In a new terminal window:

```bash
cd server

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

Add the following to `server/.env`:
```env
PORT=5001
MONGODB_URI=your_mongodb_atlas_connection_string
ACCESS_TOKEN_SECRET=your_jwt_access_secret_key_123
REFRESH_TOKEN_SECRET=your_jwt_refresh_secret_key_456
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
CORS_ORIGIN=http://localhost:5173

# AI Microservice URL (FastAPI)
FASTAPI_URL=http://127.0.0.1:8000

# Gemini API Key (for fallback AI responses)
GOOGLE_API_KEY=your_gemini_api_key_here

# Cloudinary Credentials
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Daily Limits
DAILY_SCAN_LIMIT=15
DAILY_CHAT_LIMIT=20
```

Start the Node.js server:
```bash
npm run dev
```
*Server runs on: [http://localhost:5001](http://localhost:5001)*

---

### 4. React Vite Client Setup

In a new terminal window:

```bash
cd client

# Install dependencies
npm install

# Create .env file
```

Add the following to `client/.env`:
```env
VITE_API_BASE_URL=http://localhost:5001/api
```

Start the Vite development server:
```bash
npm run dev
```
*Open your browser at: [http://localhost:5173](http://localhost:5173)*

---

## 🔒 Daily Quotas & Rate Limiting

To maintain cost-free operation and prevent service abuse, KrishiMitra enforces database-backed daily quotas:

```
                  ┌──────────────────────────────────────────────┐
                  │ User Uploads Image / Sends Chatbot Message   │
                  └──────────────────────┬───────────────────────┘
                                         ▼
                  ┌──────────────────────────────────────────────┐
                  │ MongoDB: Count items created after 00:00 AM  │
                  └──────────────────────┬───────────────────────┘
                                         │
                    ┌────────────────────┴────────────────────┐
                    ▼                                         ▼
         [ Count >= Daily Limit ]                   [ Count < Daily Limit ]
                    │                                         │
                    ▼                                         ▼
         ⛔ HTTP 429 Too Many Requests            ✅ Call Cloud Run AI Engine
         (AI service NEVER called)               (Save record with timestamp)
```

- **Image Scans Quota**: `15 scans / day` per user.
- **Chatbot Messages Quota**: `20 messages / day` per user.
- **Automatic Reset**: Dynamically resets to full quota at `00:00:00 AM` every night.

---

## 📡 API Documentation

### 1. Plant Disease Diagnosis Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/predict/diagnose` | Optional / Required | Uploads a leaf photo (`leafImage` field) and returns disease diagnosis + remaining daily quota |
| `GET` | `/api/predict/usage` | Optional | Returns the user's daily scan usage and remaining quota |

### 2. AI Chatbot Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/chat` | Required | Sends a message to KrishiMitra AI and returns complete answer |
| `GET` | `/api/chat/stream` | Required | Streams real-time tokens via Server-Sent Events (SSE) |
| `GET` | `/api/chat/usage` | Required | Returns remaining daily chat message quota |
| `GET` | `/api/chat/sessions` | Required | Lists all conversation sessions for the authenticated user |
| `GET` | `/api/chat/history/:sessionId` | Required | Retrieves the full message thread for a specific session |

### 3. Authentication Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT cookies |
| `POST` | `/api/auth/logout` | Required | Clear authentication cookies |
| `GET` | `/api/auth/me` | Required | Fetch currently logged-in user profile |
| `POST` | `/api/auth/refresh` | Public | Refresh expired access tokens using refresh token |

---

## ☁️ Cloud Deployment Guide

### AI Model Service (Google Cloud Run)
1. Push your repository to GitHub.
2. In [Google Cloud Console](https://console.cloud.google.com/run), create a Cloud Run service:
   - **Deployment**: Continuously deploy from GitHub repository.
   - **Build Type**: `Dockerfile` (`/fastApi-service/Dockerfile`).
   - **Trigger Filter**: `fastApi-service/**`.
   - **Hardware**: 1 vCPU, 2 GiB RAM, Auto-scaling (Min: 0, Max: 1).
   - **Environment Variables**: Add `GOOGLE_API_KEY`.
3. Cloud Run will provide a public URL (e.g. `https://plant-disease-detection-fastapi-xxx.asia-south2.run.app`).

### Backend Server (Render)
1. Deploy `server/` as a **Web Service** on Render.
2. Set Environment Variables:
   - `FASTAPI_URL`: Your Google Cloud Run URL.
   - `MONGODB_URI`: MongoDB Atlas connection URI.
   - `CLOUDINARY_*`: Cloudinary API keys.
   - `CORS_ORIGIN`: Your production React frontend URL.

### Frontend Client (Vercel)
1. Deploy `client/` to [Vercel](https://vercel.com).
2. Set Environment Variable:
   - `VITE_API_BASE_URL`: `https://your-backend.onrender.com/api`
3. Vercel automatically uses [`vercel.json`](client/vercel.json) to handle Single Page Application (SPA) client-side routing.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
