"""
PhishGuard AI - ML Service
FastAPI backend for phishing email detection using encoder/decoder transformers.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import predict, models, scenarios, health

app = FastAPI(
    title="PhishGuard AI ML Service",
    description="Phishing email detection with encoder/decoder transformer architectures",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, tags=["health"])
app.include_router(predict.router, prefix="/predict", tags=["predictions"])
app.include_router(models.router, prefix="/models", tags=["models"])
app.include_router(scenarios.router, prefix="/scenarios", tags=["scenarios"])

@app.get("/")
async def root():
    return {
        "service": "PhishGuard AI ML Service",
        "version": "1.0.0",
        "docs": "/docs",
    }
