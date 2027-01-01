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
    └── src/
        ├── main.tsx                 # vstupný bod, QueryClientProvider
        ├── App.tsx                  # rozloženie stránky: hlavička + analyzátor
        ├── index.css                # import Tailwind CSS + globálne základné štýly
        ├── components/
        │   ├── model-info/
        │   │   └── ModelInfoCard.tsx       # odznaky modelu v hlavičke (GET /api/model)
        │   └── image-analyze/
        │       ├── ImageAnalyzer.tsx       # dve karty: vstup obrázka | výsledok (stav + useAnalyze)
        │       ├── ImageDropzone.tsx       # výber obrázka kliknutím / drag & drop s náhľadom
        │       └── AnalysisResultView.tsx  # víťazná trieda, odznak istoty, pruhy pravdepodobností
        ├── constants/classLabels.ts # názov triedy -> čitateľný text + ikona
        ├── hooks/                   # TanStack Query: useAnalyze (useMutation), useModel (useQuery)
        ├── services/                # volania API: client.ts (obal nad fetch), analyze/model.service.ts
        └── types/                   # TS typy odpovedí API (zrkadlo Pydantic schém)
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

**4. Otvor v prehliadači** <http://localhost:5173>, pretiahni obrázok
(alebo klikni a vyber súbor) a klikni na *Analyze*.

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

Linter a formátovanie ([ruff](https://docs.astral.sh/ruff/), nastavený v `pyproject.toml`):

```powershell
cd backend
ruff check .          # nájde problémy
ruff check . --fix    # opraví, čo sa dá bezpečne opraviť
ruff format .         # naformátuje kód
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

Build (kontrola typov + produkčný bundle) a formátovanie:

```powershell
npm run build              # tsc + vite build
npx prettier --write src   # formátovanie kódu (Prettier)
```

### UI

- **Hlavička** – názov aplikácie a odznaky načítaného modelu (názov + verzia,
  typ úlohy, počet tried; po prejdení myšou sa zobrazí zoznam tried).
- **Karta obrázka** – výber obrázka pretiahnutím alebo kliknutím, náhľad (fotky
  na výšku aj na šírku sa zobrazia celé), názov a veľkosť súboru, tlačidlo *Analyze*.
  Súbory, ktoré nie sú obrázok, sa odmietnu hneď; backend typ aj tak overuje.
- **Karta výsledku** – čitateľný názov víťaznej triedy s ikonou, istota s farebným
  odznakom (≥ 80 % vysoká, ≥ 50 % stredná, inak nízka – voľba UI, softmax skóre
  nie je kalibrované), pruhy pravdepodobností všetkých tried a čas predikcie.
- Štýly: **Tailwind CSS v4** (utility triedy priamo v JSX, Vite plugin
  `@tailwindcss/vite`), tmavá téma.

### Ako prebieha request

```
ImageAnalyzer.tsx ──mutate(file)──> hooks/useAnalyze.ts (useMutation)
                  ──> services/analyze.service.ts (FormData, pole "file")
                  ──> services/client.ts (fetch, chyba -> "detail" z FastAPI)
                  ──> Vite proxy /api ──> FastAPI :8000
```

- Serverový stav (výsledok, chyba, načítavanie) spravuje **TanStack Query**
  (`analyze.data`, `analyze.error`, `analyze.isPending`); `useState` je len pre
  stav UI (vybraný súbor, náhľad).
- URL API je predvolene relatívna (ide cez Vite proxy). Na volanie API na inom
  serveri nastavte `VITE_API_URL` vo `frontend/.env`, napr.
  `VITE_API_URL=http://localhost:8000` (backend musí ten origin povoliť v CORS).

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

- [ ] **Poškodený obrázok → 4xx** – `PIL.UnidentifiedImageError` v `_preprocess` dnes
  skončí ako 500. Zachytiť ju a vrátiť chybu klienta (400 alebo 422) + test.
- [ ] **`async def` a blokovanie event loopu** – predikcia trvá ~3 s a počas nej server
  nevybaví iné requesty (ani `/health`). Preskúmať `def` vs. `async def` a threadpool.
- [ ] **Warm-up modelu pri štarte (`lifespan`)** – model sa teraz načíta až pri prvom
  requeste (~8 s). Načítať ho pri štarte servera.
- [ ] **Generovanie TypeScript typov z OpenAPI** – schémy odpovedí sú teraz dvakrát
  (Pydantic v `backend/app/schemas/` a TS vo `frontend/src/types/`) a treba ich ručne
  udržiavať zhodné. Generovať TS typy z `/openapi.json`, ktorý vytvára FastAPI
  (napr. nástrojom `openapi-typescript`), aby sa frontend nerozišiel s backendom.
- [X] **Informácie o modeli v UI** – zavolať `GET /api/model` cez `useQuery`
  (nový `services/model.service.ts` + `hooks/useModel.ts`) a zobraziť názov modelu,
  verziu a triedy.
- [ ] **Dvojjazyčné webové UI (angličtina / slovenčina)** – presunúť texty UI z komponentov
  do prekladových súborov (napr. knižnicou `react-i18next`), pridať prepínač jazyka,
  zapamätať si voľbu (`localStorage`) a udržiavať `<html lang>` v súlade. Zvážiť aj
  čitateľné názvy tried (`one_hand_hold` → "One hand on the wheel" / "Jedna ruka na volante").
