from fastapi import APIRouter

router = APIRouter()

MODELS = [
    {
        "name": "distilbert-base-uncased",
        "type": "encoder",
        "description": "Lightweight BERT variant - 66M parameters, ~8ms inference. Best for high-throughput production filters.",
        "f1_supervised": 0.9721,
        "f1_zeroshot": 0.4431,
        "f1_fewshot_20": 0.6577,
        "inference_ms": 8.4,
    },
    {
        "name": "bert-base-uncased",
        "type": "encoder",
        "description": "Canonical BERT baseline - 110M parameters. Strong supervised performance.",
        "f1_supervised": 0.9812,
        "f1_zeroshot": 0.4476,
        "f1_fewshot_20": 0.6603,
        "inference_ms": 13.57,
    },
    {
        "name": "roberta-base",
        "type": "encoder",
        "description": "Optimized BERT variant - 125M parameters. Best encoder F1 on supervised tasks.",
        "f1_supervised": 0.9695,
        "f1_zeroshot": 0.1250,
        "f1_fewshot_20": 0.6577,
        "inference_ms": 14.10,
    },
    {
        "name": "qwen2.5-1.5b-instruct",
        "type": "decoder",
        "description": "Instruction-tuned decoder LLM - 1.5B parameters. Excels at zero-shot, few-shot ICL, and CoT explanations.",
        "f1_supervised": 0.941,
        "f1_zeroshot": 0.6078,
        "f1_fewshot_20": 0.8735,
        "f1_cot": 0.9275,
        "inference_ms": 75.0,
    },
]

@router.get("")
async def list_models():
    return {"models": MODELS}
