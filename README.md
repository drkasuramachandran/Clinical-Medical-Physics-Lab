# Clinical Medical Physics Interactive Lab

A local-first React/Vite learning platform with a FastAPI educational calculation API. The current curriculum is organised into Diagnostic Imaging Physics and Radiation Oncology Physics.

> **Safety boundary:** This is an educational prototype. It is not validated for clinical calculations, equipment commissioning, patient-specific QA, treatment planning, diagnosis or treatment approval. Clinical work must follow current institutional procedures and validated systems.

## Quick start on Windows

1. Install **Node.js LTS** (includes npm): https://nodejs.org/
2. Install **Python 3.11 or 3.12** and enable "Add Python to PATH".
3. Extract the ZIP file to a normal writable folder (for example, `C:\Users\YourName\Desktop\medphys-platform`).
4. Double-click `START_MEDPHYS_LAB.bat`.
5. The launcher creates a Python virtual environment, installs dependencies, starts the API and frontend in separate terminal windows, and opens the browser.

Open manually if needed:
- Web application: http://127.0.0.1:5173
- API health: http://127.0.0.1:8000/api/health
- Interactive API documentation: http://127.0.0.1:8000/docs

Keep both terminal windows open while using the app. Run `STOP_MEDPHYS_LAB.bat` to stop processes listening on ports 8000 and 5173.

## Manual start

### Backend
```powershell
cd server
py -3.11 -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### Frontend (second terminal)
```powershell
cd client
npm install
npm run dev
```

## Project structure
```text
medphys-platform/
├── START_MEDPHYS_LAB.bat
├── STOP_MEDPHYS_LAB.bat
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── modules.js
│   │   ├── sims.js
│   │   ├── quiz.js
│   │   └── styles.css
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── main.py
│   └── requirements.txt
├── render.yaml
└── README.md
```

## Current learning areas

**Diagnostic Imaging:** X-ray/DR, CT, MRI, ultrasound, nuclear medicine and PET/SPECT.

**Radiation Oncology:** LINAC physics, treatment planning, dosimetry, QA/commissioning and brachytherapy.

Interactive models currently demonstrate selected concepts: X-ray spectrum trends, CT pitch/dose-index relationships, spin-echo signal, ultrasound attenuation, radioactive decay, approximate depth-dose behaviour, cumulative DVH shape and an inverse-square brachytherapy illustration.

These are intentionally simplified teaching models. They do not replace validated reference data, measurement protocols or clinical software.

## Configuration and deployment

For local use, the frontend can run without a configured remote API. The backend is available at `http://127.0.0.1:8000`.

For a hosted frontend, configure `VITE_API_URL` to the deployed API URL. Set the backend `ALLOWED_ORIGINS` environment variable to a comma-separated list of exact frontend origins. Update `render.yaml` before deployment; do not leave the placeholder domain in production.

## Development notes

- Curriculum and competency targets: `client/src/modules.js`
- Simulation parameters and mathematical models: `client/src/sims.js`
- Frontend layout and interaction: `client/src/App.jsx`
- Educational API endpoints: `server/main.py`

Recommended next development stages: structured lesson pages with references, measurement-workflow walkthroughs, uncertainty budgets, QA data-entry exercises, case-based interpretation, assessment banks and progress persistence.

## Version notes (v2)
Every module now has at least one interactive model (17 in total) and a self-check quiz (`client/src/quiz.js`). Learning-checklist progress is saved in the browser (localStorage). New API endpoints: `/api/calc/ktp`, `/api/calc/doppler`.
