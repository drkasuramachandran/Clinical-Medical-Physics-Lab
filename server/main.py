"""Educational calculation API for the Clinical Medical Physics Lab.

These simplified equations are for learning only. They are not clinical
calculation, commissioning, treatment-planning, or patient-care software.
"""
import math
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Clinical Medical Physics Lab API",
    version="1.0.0",
    description="Educational physics demonstrations only; not for clinical use.",
)

origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "name": "Clinical Medical Physics Lab API",
        "status": "ok",
        "notice": "Educational use only; not for clinical decisions.",
    }


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "medphys-api"}


@app.get("/api/calc/decay")
def decay(a0: float, half_life: float, t: float):
    if a0 < 0 or half_life <= 0 or t < 0:
        raise HTTPException(
            status_code=422,
            detail="A0 and time must be non-negative; half-life must be positive.",
        )
    activity = a0 * math.exp(-math.log(2) * t / half_life)
    return {"activity": activity, "remaining_fraction": activity / a0 if a0 else 0}


@app.get("/api/calc/ct-dose")
def ct_dose(ctdi_w: float, pitch: float, length_cm: float):
    if ctdi_w < 0 or pitch <= 0 or length_cm < 0:
        raise HTTPException(
            status_code=422,
            detail="CTDIw and scan length must be non-negative; pitch must be positive.",
        )
    ctdi_vol = ctdi_w / pitch
    return {
        "ctdi_vol_mgy": ctdi_vol,
        "dlp_mgy_cm": ctdi_vol * length_cm,
        "educational_note": "CTDIvol and DLP are scanner-output indices, not individual patient dose.",
    }


@app.get("/api/calc/mri-larmor")
def mri_larmor(field_t: float):
    if field_t <= 0:
        raise HTTPException(status_code=422, detail="Magnetic field must be positive.")
    gamma_mhz_t = 42.577
    return {
        "proton_frequency_mhz": gamma_mhz_t * field_t,
        "field_t": field_t,
        "model": "Proton Larmor frequency; simplified educational calculation.",
    }


@app.get("/api/calc/ktp")
def ktp(temp_c: float, pressure_kpa: float):
    if pressure_kpa <= 0 or temp_c < -50:
        raise HTTPException(status_code=422, detail="Pressure must be positive and temperature realistic.")
    return {
        "k_tp": (273.2 + temp_c) / 295.2 * 101.33 / pressure_kpa,
        "model": "TG-51 style temperature-pressure correction; educational only.",
    }


@app.get("/api/calc/doppler")
def doppler(freq_mhz: float, velocity_cm_s: float, angle_deg: float):
    if freq_mhz <= 0 or not 0 <= angle_deg < 90:
        raise HTTPException(status_code=422, detail="Frequency must be positive; angle must be 0 to <90 degrees.")
    shift_hz = 2 * freq_mhz * 1e6 * (velocity_cm_s / 100) * math.cos(math.radians(angle_deg)) / 1540
    return {"doppler_shift_hz": shift_hz, "sound_speed_m_s": 1540}
