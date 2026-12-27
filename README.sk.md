# DriveVision

🌐 [English](README.md) | **Slovensky**

Monorepo pre analýzu obrázkov z jazdy.

```
drivevision/
├── backend/            # Python FastAPI
│   ├── app/
│   │   ├── main.py                # FastAPI aplikácia, CORS, /health
│   │   ├── core/config.py         # nastavenia (pydantic-settings)
│   │   ├── routers/analyze.py     # POST /api/analyze
│   │   ├── routers/model.py       # GET /api/model
│   │   ├── services/inference.py  # načítanie modelu, predspracovanie, predikcia
│   │   ├── schemas/               # Pydantic schémy (analysis.py, model.py)
│   │   └── ml/                    # váhy modelov (necommitujú sa) + zoznam tried
│   ├── tests/
│   └── pyproject.toml
└── frontend/           # Vite + React + TypeScript
```

## Požiadavky

- Python 3.11+
- Node.js 20+ a npm

## Rýchly štart (PowerShell)

Potrebuješ **dva terminály**. Backend a frontend bežia súčasne.

**1. Prvé spustenie (len raz):** nainštaluj závislosti

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -e ".[dev]"
cd ..\frontend
npm install
```

**2. Terminál 1: backend** (z koreňa repozitára)

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

**3. Terminál 2: frontend** (z koreňa repozitára)

```powershell
cd frontend
npm run dev
```

**4. Otvor v prehliadači** <http://localhost:5173>, vyber obrázok a klikni
na *Analyzovať*.

Na zastavenie stlač `Ctrl+C` v každom termináli.

Nižšie je podrobný postup, vrátane variantu pre cmd.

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

> Ak PowerShell zablokuje `Activate.ps1`, spusti raz
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

- API: <http://localhost:8000>
- Dokumentácia (Swagger): <http://localhost:8000/docs>
- Health check: <http://localhost:8000/health>

Testy (s aktivovaným venv):

```powershell
cd backend
pytest
```

### Konfigurácia

Nastavenia sa dajú prepísať env premennými s prefixom `DRIVEVISION_`
alebo v súbore `backend/.env`, napr.:

```
DRIVEVISION_MAX_UPLOAD_MB=20
DRIVEVISION_CORS_ORIGINS=["http://localhost:5173"]
```

## Frontend

V druhom termináli:

```powershell
cd frontend
npm install
npm run dev
```

Aplikácia beží na <http://localhost:5173>. Požiadavky na `/api/*` Vite
presmeruje na backend na `http://localhost:8000`, takže backend musí bežať.

## API

| Metóda | Cesta          | Popis                                                                                   |
|--------|----------------|-----------------------------------------------------------------------------------------|
| GET    | `/health`      | Kontrola, či server beží: `{"status": "ok"}`                                            |
| GET    | `/api/model`   | Informácie o načítanom modeli: názov, verzia, typ úlohy a zoznam tried                  |
| POST   | `/api/analyze` | `multipart/form-data` s poľom `file` (JPEG/PNG/WebP/BMP, max. 10 MB), klasifikácia obrázka |

Chyby `/api/analyze`: `415` nepodporovaný typ súboru, `413` príliš veľký súbor,
`422` chýbajúce pole `file`.

Interaktívna dokumentácia (Swagger UI): <http://localhost:8000/docs>

### `GET /api/model`: príklad odpovede

```json
{
  "name": "steering_wheel",
  "version": "01",
  "task": "classification",
  "classes": ["not_hold", "one_hand_hold", "two_hand_hold"]
}
```

### `POST /api/analyze`: príklad odpovede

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

- `confidence`: skóre modelu (softmax) od 0 do 1, nie kalibrovaná presnosť.
- `inference_ms`: čas samotnej predikcie modelu (bez predspracovania obrázka).
- `probabilities`: pravdepodobnosti všetkých tried, zoradené od najvyššej.
- `detections`: pri klasifikácii prázdne; vyplní sa pri modeloch na detekciu objektov.

## Váhy modelov

Váhy patria do `backend/app/ml/` a sú v `.gitignore`.

## TODO

Ďalšie kroky (v poradí podľa priority):

- [ ] **Frontend na novú odpoveď API** – `frontend/src/api.ts` a `App.tsx` stále čakajú
  starú mock odpoveď (`filename`, `width`, `mock`, `detections` s `bbox`). Prepísať typy
  podľa `backend/app/schemas/analysis.py` (`label`, `confidence`, `model_version`,
  `inference_ms`, `probabilities`) a zobraziť výsledok klasifikácie.
- [ ] **Poškodený obrázok → 4xx** – `PIL.UnidentifiedImageError` v `_preprocess` dnes
  skončí ako 500. Zachytiť ju a vrátiť chybu klienta (400 alebo 422) + test.
- [ ] **`async def` a blokovanie event loopu** – predikcia trvá ~3 s a počas nej server
  nevybaví iné requesty (ani `/health`). Preskúmať `def` vs. `async def` a threadpool.
- [ ] **Warm-up modelu pri štarte (`lifespan`)** – model sa teraz načíta až pri prvom
  requeste (~8 s). Načítať ho pri štarte servera.
