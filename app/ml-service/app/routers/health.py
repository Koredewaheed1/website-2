from fastapi import APIRouter
from app.pipelines.encoder import get_encoder_pipeline

router = APIRouter()

@router.get("/health")
async def health_check():
    pipeline = get_encoder_pipeline()
    model_loaded = pipeline.model is not None and pipeline.tokenizer is not None
    return {
        "status": "ok",
        "models_loaded": ["distilbert"] if model_loaded else [],
        "model_ready": model_loaded,
    }
