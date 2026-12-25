# SignSpeak

Real-time American Sign Language (ASL) hand gesture recognition powered by MediaPipe hand landmark tracking, geometric feature engineering, and a custom-trained Random Forest classifier, served through a FastAPI backend and a React + TypeScript interface.

**Live Frontend Deployment:** [https://signspeak-realtime.vercel.app/](https://signspeak-realtime.vercel.app/)  
*(Note: Live camera classification requires a reachable FastAPI inference backend—run locally at `http://localhost:8000` or point `VITE_BACKEND_URL` to a hosted HTTPS backend.)*

---

## Overview & Motivation

SignSpeak explores interpretable computer vision for static ASL hand pose classification. Rather than feeding raw webcam RGB pixels directly into an opaque vision classifier, SignSpeak extracts 21 three-dimensional hand landmarks with MediaPipe, computes a 35-dimensional geometric representation (15 joint angles and 20 palm-normalized distances), and classifies each frame using a 400-tree `RandomForestClassifier`.

The application is split into two unified surfaces in both dark and light themes:

1. **Product Overview (`/`):** Explains the 35-feature recognition pipeline, includes an interactive 21-point MediaPipe preset landmark visualiser, provides a filterable 28-class gesture library, and documents the FastAPI inference contract.
2. **Recognition Workspace (`/app`):** Provides an explicit opt-in webcam preview (`Enable Camera`), live backend health monitoring, Start/Stop recognition controls, current gesture prediction and API confidence readout, accumulated label output (`Space`, `Backspace`, `Copy`, `Clear`), session detection history, and a collapsible 28-class gesture reference drawer.

---

## Interface Previews

| Landing Page (Dark) | Recognition Workspace (Dark) |
|---|---|
| ![SignSpeak Landing Page Dark](docs/screenshots/landing-dark.png) | ![SignSpeak Recognition Workspace Dark](docs/screenshots/dashboard-dark.png) |

| Landing Page (Light) | Recognition Workspace (Light) |
|---|---|
| ![SignSpeak Landing Page Light](docs/screenshots/landing-light.png) | ![SignSpeak Recognition Workspace Light](docs/screenshots/dashboard-light.png) |

---

## Core Features

- **Explicit Camera Privacy:** `/app` does not request camera access on route entry. Users click **Enable Camera** for a local mirrored browser preview; JPEG frames are transmitted to `/predict` only while recognition is actively running against a connected backend.
- **Hardened Inference Lifecycle:** Guards against disconnected polling, prevents overlapping `/predict` requests, cancels stale requests on stop/unmount via `AbortController`, and pauses capture automatically if the backend disconnects.
- **Interactive 21-Point Landmark Diagrams:** Custom SVG landmark visualiser with optional bounding box, normalized distance rays, landmark indices, and articulation breakdowns across all 28 classes.
- **Session Controls & Text Output:** Adjustable capture interval (`200–2000 ms`), configurable backend URL, 2-frame (>50% confidence) session history stabilization, and label accumulation with **Space**, **Backspace**, **Copy**, and **Clear**.
- **Accessible Dual-Theme UI:** Dark (`#0A0B0D` / `#00E5FF`) and light (`#FAFBFC` / `#007A87`) themes persisted via `localStorage`, full keyboard navigation, visible focus rings, polite `aria-live` state announcements, and `prefers-reduced-motion` support.

---

## Recognition Pipeline & Architecture

```text
Webcam (Browser)
  │  explicit opt-in; captured every 200–2000 ms while active
  ▼
POST /predict  { "image": "<base64-jpeg>" }
  │
  ▼
MediaPipe Hands (max_num_hands=1, static_image_mode=True)
  │  21 3D landmarks (x, y, z)
  ▼
Geometric Feature Extraction (35-D vector)
  ├── 15 inter-joint flexion angles (degrees)
  └── 20 Euclidean distances from wrist landmark 0 (max-normalized)
  │
  ▼
400-Tree RandomForestClassifier (scikit-learn 1.7.2, Joblib)
  │
  ▼
JSON Response  { "gesture": "<label|None>", "confidence": <0..1> }
```

### Verified Model & Dataset Specifications

| Specification | Value |
|---|---|
| Trained classes | **28** (`A–Z`, `THANK YOU`, `I LOVE YOU`) |
| Dataset samples | **4,093** structured geometric feature rows (`backend/data/gestures.csv`) |
| Hand landmarks | **21** 3D coordinates (MediaPipe Hands, single-hand mode) |
| Feature vector | **35** numerical features (`15` joint angles + `20` normalized distances) |
| Classifier | `RandomForestClassifier` (`n_estimators=400`, `max_depth=18`, `min_samples_leaf=2`, `class_weight="balanced"`) |
| Train/test split | `80:20`, stratified (`random_state=42`) |
| Serialization | Joblib (`backend/gesture_model.pkl`, serialized with `scikit-learn==1.7.2`) |
| Frontend stabilization | Optional 2+ consecutive frame match (>50% confidence) for session history log |

---

## Technology Stack

- **Frontend (`frontend/`):** React 18, TypeScript, Vite 5, Tailwind CSS, Lucide Icons, Vitest + Testing Library
- **Backend (`backend/`):** Python 3.10.11, FastAPI `0.111.0`, Uvicorn `0.29.0`, Pydantic `2.7.1`
- **Computer Vision & ML:** MediaPipe `0.10.21`, OpenCV (`opencv-contrib-python==4.11.0.86`), NumPy `1.26.4`, Pandas `2.3.3`, scikit-learn `1.7.2`, SciPy `1.15.3`, Joblib `1.5.3`

---

## Local Setup & Running

### Prerequisites
- **Node.js** (18+ recommended) and **npm**
- **Python 3.10** (e.g., `Python 3.10.11` — required for the pinned `mediapipe==0.10.21` + `scikit-learn==1.7.2` + `numpy==1.26.4` runtime)

### 1. Start the Backend API (`backend/`)

**Windows (PowerShell):**
```powershell
cd backend
py -3.10 -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

**macOS / Linux:**
```bash
cd backend
python3.10 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

*(Note: Loopback binding `127.0.0.1` keeps the local camera inference service accessible only on your machine. Pass `--host 0.0.0.0` only when LAN access is explicitly required. Do not install `opencv-python` alongside `opencv-contrib-python`.)*

### 2. Start the Frontend (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

Or build and preview the production bundle:
```bash
cd frontend
npm run build
npm run preview
```

### Environment Variables

Create `frontend/.env` from `frontend/.env.example` if pointing to a non-default backend:

| Variable | Default | Purpose |
|---|---|---|
| `VITE_BACKEND_URL` | `http://localhost:8000` | Default FastAPI base URL used by `/app` (can also be changed at runtime inside **Advanced Settings → Backend URL**) |

---

## API Reference

### `GET /health`
Returns server readiness.
```json
{ "status": "healthy" }
```

### `POST /predict`
Accepts a base64-encoded JPEG frame and returns the top predicted gesture class and probability.

**Request:**
```json
{ "image": "<base64-encoded-jpeg>" }
```

**Response (hand detected):**
```json
{ "gesture": "I LOVE YOU", "confidence": 0.96 }
```

**Response (no hand detected):**
```json
{ "gesture": "None", "confidence": 0.0 }
```

---

## Project Structure

```text
signspeak-realtime/
├── frontend/                  # React + Vite + TypeScript client
│   ├── src/
│   │   ├── components/        # Workspace panels & modular landing components
│   │   ├── data/              # 28-class ASL landmark catalog & specifications
│   │   ├── hooks/             # Webcam stream & prediction lifecycle hooks
│   │   ├── pages/             # Landing (/), Dashboard (/app), NotFound (*)
│   │   ├── styles/            # SignSpeak typography & architectural grid tokens
│   │   ├── test/              # Vitest lifecycle & text-control regression tests
│   │   └── theme/             # Shared dark/light theme provider
│   ├── index.html
│   ├── package.json
│   └── vercel.json            # SPA fallback rewrite when Root Directory = frontend
├── backend/                   # FastAPI inference service & model artifacts
│   ├── data/
│   │   ├── gestures.csv       # 4,093 anonymized geometric feature samples
│   │   └── check_csv.py       # Dataset verification helper
│   ├── main.py                # FastAPI /health & /predict service
│   ├── gesture_model.pkl      # Pre-trained 400-tree RandomForestClassifier
│   ├── requirements.txt       # Verified Python 3.10.11 inference dependencies
│   ├── requirements-training.txt
│   ├── collect_data.py        # Landmark dataset collection script
│   ├── train_model.py         # Model training & evaluation script
│   └── realtime_predict.py    # Standalone OpenCV local preview script
├── docs/screenshots/          # Representative dark/light desktop UI captures
├── .gitignore
├── vercel.json                # Root-level Vercel build & SPA rewrite config
└── README.md
```

---

## Evaluation & Known Limitations

- **Controlled Holdout Benchmark:** Running `backend/train_model.py` (`80:20` stratified split of the 4,093-sample dataset) reported **`99.88%`** holdout test accuracy. Because samples originate from the same custom dataset split, this figure represents a controlled holdout result—not an independently validated cross-user real-world benchmark.
- **Similar Gestures & Confidence Variance:** In live webcam testing, geometrically similar hand poses (such as compact fingerspelled shapes) can occasionally be confused or emit lower confidence scores depending on lighting, background clutter, camera angle, and distance.
- **Single-Hand Frame Classification:** `backend/main.py` initializes MediaPipe with `max_num_hands=1` and `static_image_mode=True`, performing single-hand pose classification frame by frame.
- **Dynamic Sign Scope:** `J`, `Z`, and `THANK YOU` exist among the 28 trained classes via static frame features, but genuine temporal motion-trajectory tracking is not implemented in `backend/main.py`.
- **No Full Sentence Translation:** The **Detected Text Output** panel appends sequential character/word labels for manual editing (`Space`, `Backspace`, `Copy`, `Clear`) and does not provide continuous ASL grammar or sentence translation.

---

## Attribution

- Original repository & model author: [hellykhadka7/signspeak-realtime](https://github.com/hellykhadka7/signspeak-realtime)
- Core open-source libraries: React, TypeScript, Vite, Tailwind CSS, FastAPI, Uvicorn, Google MediaPipe Hands, OpenCV, scikit-learn, SciPy, Pandas, Joblib, and Lucide.