# DriveVision

🌐 **English** | [Slovensky](README.sk.md)

A monorepo for analyzing images from driving.

```
drivevision/
├── backend/            # Python FastAPI
│   ├── app/
│   │   ├── main.py                # FastAPI app, CORS, /health
│   │   ├── core/config.py         # settings (pydantic-settings)
│   │   ├── routers/analyze.py     # POST /api/analyze
│   │   ├── routers/model.py       # GET /api/model
│   │   ├── services/inference.py  # model loading, preprocessing, prediction
│   │   ├── schemas/               # Pydantic schemas (analysis.py, model.py)
│   │   └── ml/                    # model weights (not committed) + class list
│   ├── tests/
│   └── pyproject.toml
└── frontend/           # Vite + React + TypeScript
    └── src/
        ├── main.tsx                 # entry point, QueryClientProvider
        ├── App.tsx                  # page layout: header + analyzer
        ├── index.css                # Tailwind CSS import + global base styles
        ├── components/
        │   ├── model-info/
        │   │   └── ModelInfoCard.tsx       # model badges in the header (GET /api/model)
        │   └── image-analyze/
        │       ├── ImageAnalyzer.tsx       # two cards: image input | result (state + useAnalyze)
        │       ├── ImageDropzone.tsx       # click / drag & drop image picker with preview
        │       └── AnalysisResultView.tsx  # winning class, confidence badge, probability bars
        ├── constants/classLabels.ts # class name -> human-readable label + icon
        ├── hooks/                   # TanStack Query: useAnalyze (useMutation), useModel (useQuery)
        ├── services/                # API calls: client.ts (fetch wrapper), analyze/model.service.ts
        └── types/                   # TS types of API responses (mirror of Pydantic schemas)
```

## Requirements

- Python 3.11+
- Node.js 20+ and npm

## Quick start (PowerShell)

You need **two terminals**. The backend and the frontend run at the same time.

**1. First run (once only):** install dependencies

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -e ".[dev]"
cd ..\frontend
npm install
```

**2. Terminal 1: backend** (from the repository root)

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

**3. Terminal 2: frontend** (from the repository root)

```powershell
cd frontend
npm run dev
```

**4. Open** <http://localhost:5173> in your browser, drag & drop an image
(or click to browse) and click *Analyze*.

To stop, press `Ctrl+C` in each terminal.

Detailed steps follow below, including a cmd variant.

## Backend

PowerShell:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

cmd:

```bat
cd backend
python -m venv .venv
.venv\Scripts\activate.bat
pip install -e ".[dev]"
uvicorn app.main:app --reload --port 8000
```

> If PowerShell blocks `Activate.ps1`, run once:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

- API: <http://localhost:8000>
- Documentation (Swagger): <http://localhost:8000/docs>
- Health check: <http://localhost:8000/health>

Tests (with the venv activated):

```powershell
cd backend
pytest
```

Lint and format ([ruff](https://docs.astral.sh/ruff/), configured in `pyproject.toml`):

```powershell
cd backend
ruff check .          # find problems
ruff check . --fix    # fix what can be fixed safely
ruff format .         # format code
```

### Configuration

Settings can be overridden with environment variables prefixed with
`DRIVEVISION_` or in the `backend/.env` file, e.g.:

```
DRIVEVISION_MAX_UPLOAD_MB=20
DRIVEVISION_CORS_ORIGINS=["http://localhost:5173"]
```

## Frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

The app runs at <http://localhost:5173>. Vite forwards requests to `/api/*`
to the backend at `http://localhost:8000`, so the backend must be running.

Build (type check + production bundle) and formatting:

```powershell
npm run build              # tsc + vite build
npx prettier --write src   # format code (Prettier)
```

### UI

- **Header** – app name and badges of the loaded model (name + version, task,
  number of classes; hover shows the class list).
- **Image card** – drag & drop or click to pick an image, preview (portrait and
  landscape photos are shown whole), file name + size, *Analyze* button.
  Non-image files are rejected right away; the backend still validates the type.
- **Result card** – human-readable winning class with an icon, confidence with a
  colour badge (≥ 80 % high, ≥ 50 % medium, otherwise low – a UI choice, softmax
  scores are not calibrated), probability bars for all classes and prediction time.
- Styling: **Tailwind CSS v4** (utility classes directly in JSX, Vite plugin
  `@tailwindcss/vite`), dark theme.

### How a request flows

```
ImageAnalyzer.tsx ──mutate(file)──> hooks/useAnalyze.ts (useMutation)
                  ──> services/analyze.service.ts (FormData, field "file")
                  ──> services/client.ts (fetch, error -> FastAPI "detail")
                  ──> Vite proxy /api ──> FastAPI :8000
```

- Server state (result, error, loading) is managed by **TanStack Query**
  (`analyze.data`, `analyze.error`, `analyze.isPending`); `useState` is used only
  for UI state (selected file, preview).
- The API URL is relative by default (goes through the Vite proxy). To call an API
  on another host, set `VITE_API_URL` in `frontend/.env`, e.g.
  `VITE_API_URL=http://localhost:8000` (the backend must then allow that origin in CORS).

## API

| Method | Path           | Description                                                                          |
|--------|----------------|--------------------------------------------------------------------------------------|
| GET    | `/health`      | Checks that the server is running: `{"status": "ok"}`                                |
| GET    | `/api/model`   | Information about the loaded model: name, version, task type and list of classes     |
| POST   | `/api/analyze` | `multipart/form-data` with a `file` field (JPEG/PNG/WebP/BMP, max 10 MB), image classification |

`/api/analyze` errors: `415` unsupported file type, `413` file too large,
`422` missing `file` field.

Interactive documentation (Swagger UI): <http://localhost:8000/docs>

### `GET /api/model`: example response

```json
{
  "name": "steering_wheel",
  "version": "01",
  "task": "classification",
  "classes": ["not_hold", "one_hand_hold", "two_hand_hold"]
}
```

### `POST /api/analyze`: example response

```json
{
  "label": "one_hand_hold",
  "confidence": 0.9258,
  "model": "steering_wheel",
  "model_version": "01",
  "detections": [],
  "inference_ms": 41.3,
  "probabilities": [
    {"label": "one_hand_hold", "confidence": 0.9258},
    {"label": "two_hand_hold", "confidence": 0.0714},
    {"label": "not_hold", "confidence": 0.0028}
  ]
}
```

- `confidence`: model score (softmax) from 0 to 1, not calibrated accuracy.
- `inference_ms`: time of the model prediction only (without image preprocessing).
- `probabilities`: probabilities of all classes, sorted from highest.
- `detections`: empty for classification; filled by object detection models.

## Model weights

Weights belong in `backend/app/ml/` and are listed in `.gitignore`.

## TODO

Next steps (in order of priority):

- [ ] **Corrupted image → 4xx** – `PIL.UnidentifiedImageError` in `_preprocess` currently
  ends up as a 500. Catch it and return a client error (400 or 422) + a test.
- [ ] **`async def` and blocking the event loop** – prediction takes ~3 s and the server
  cannot handle other requests during it (not even `/health`). Investigate `def` vs.
  `async def` and the threadpool.
- [ ] **Model warm-up at startup (`lifespan`)** – the model is currently loaded only on
  the first request (~8 s). Load it when the server starts.
- [ ] **Generate TypeScript types from OpenAPI** – the response schemas currently exist
  twice (Pydantic in `backend/app/schemas/` and TS in `frontend/src/types/`) and must be
  kept in sync by hand. Generate the TS types from FastAPI's `/openapi.json`
  (e.g. with `openapi-typescript`) so the frontend cannot drift from the backend.
- [X] **Show model info in the UI** – call `GET /api/model` with `useQuery`
  (new `services/model.service.ts` + `hooks/useModel.ts`) and display the model name,
  version and classes.
- [ ] **Bilingual web UI (English / Slovak)** – move UI texts out of the components into
  translation files (e.g. with `react-i18next`), add a language switcher, remember the
  choice (`localStorage`) and keep `<html lang>` in sync. Also consider human-readable
  class names (`one_hand_hold` → "One hand on the wheel" / "Jedna ruka na volante").
