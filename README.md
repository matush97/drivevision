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

**4. Open** <http://localhost:5173> in your browser, pick an image and click
*Analyze*.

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

- [ ] **Frontend for the new API response** – `frontend/src/api.ts` and `App.tsx` still
  expect the old mock response (`filename`, `width`, `mock`, `detections` with `bbox`).
  Rewrite the types according to `backend/app/schemas/analysis.py` (`label`, `confidence`,
  `model_version`, `inference_ms`, `probabilities`) and display the classification result.
- [ ] **Corrupted image → 4xx** – `PIL.UnidentifiedImageError` in `_preprocess` currently
  ends up as a 500. Catch it and return a client error (400 or 422) + a test.
- [ ] **`async def` and blocking the event loop** – prediction takes ~3 s and the server
  cannot handle other requests during it (not even `/health`). Investigate `def` vs.
  `async def` and the threadpool.
- [ ] **Model warm-up at startup (`lifespan`)** – the model is currently loaded only on
  the first request (~8 s). Load it when the server starts.
