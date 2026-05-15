from fastapi import APIRouter

router = APIRouter()

SCENARIOS = [
    {
        "id": "supervised",
        "name": "S1: Supervised Fine-Tuning",
        "description": "Full labeled dataset training. Encoders dominate with F1 > 0.97. Best when >1000 labeled emails available.",
        "parameters": {
            "epochs": {"type": "int", "default": 3, "min": 1, "max": 10},
            "learning_rate": {"type": "float", "default": 2e-5, "min": 1e-6, "max": 1e-4},
            "batch_size": {"type": "int", "default": 16, "options": [8, 16, 32]},
        },
        "recommended_models": ["distilbert-base-uncased", "roberta-base"],
    },
    {
        "id": "zero_shot",
        "name": "S2: Zero-Shot Classification",
        "description": "No labeled training data. Decoder LLMs achieve F1=0.61 vs near-zero for encoders. Cold-start deployment.",
        "parameters": {
            "prompt_style": {"type": "enum", "default": "structured", "options": ["structured", "minimal", "role_framed"]},
            "max_length": {"type": "int", "default": 512, "min": 128, "max": 2048},
        },
        "recommended_models": ["qwen2.5-1.5b-instruct"],
    },
    {
        "id": "few_shot",
        "name": "S3: Few-Shot In-Context Learning",
        "description": "k examples in prompt without weight updates. Decoder achieves F1=0.87 at k=20 vs encoder F1=0.66.",
        "parameters": {
            "k_shot": {"type": "int", "default": 10, "options": [5, 10, 20]},
            "example_selection": {"type": "enum", "default": "random", "options": ["random", "diverse", "similar"]},
        },
        "recommended_models": ["qwen2.5-1.5b-instruct", "distilbert-base-uncased"],
    },
    {
        "id": "cot",
        "name": "S4: Chain-of-Thought Fine-Tuning",
        "description": "Explanation-augmented training. Decoder generates human-readable detection rationales. F1=0.9275 with explainability.",
        "parameters": {
            "rationale_style": {"type": "enum", "default": "rule_based", "options": ["rule_based", "llm_generated"]},
            "explanation_depth": {"type": "enum", "default": "detailed", "options": ["brief", "detailed", "technical"]},
        },
        "recommended_models": ["qwen2.5-1.5b-instruct"],
    },
    {
        "id": "cross_corpus",
        "name": "S5: Cross-Corpus Domain Generalisation",
        "description": "Train on one corpus, test on another. Decoder shows 2.7-3.1pp F1 advantage on domain transfer.",
        "parameters": {
            "source_corpus": {"type": "enum", "default": "enron", "options": ["enron", "spamassassin", "trec-07", "ceas-08", "ling-spam"]},
            "target_corpus": {"type": "enum", "default": "ling-spam", "options": ["enron", "spamassassin", "trec-07", "ceas-08", "ling-spam"]},
            "class_weighting": {"type": "bool", "default": True},
        },
        "recommended_models": ["qwen2.5-1.5b-instruct", "roberta-base"],
    },
    {
        "id": "adversarial",
        "name": "S6: Adversarial Robustness",
        "description": "Test resistance to email obfuscation. 4 perturbation types: synonym, homoglyph, whitespace, char noise.",
        "parameters": {
            "perturbation": {"type": "enum", "default": "synonym", "options": ["synonym", "homoglyph", "whitespace", "char_noise", "all"]},
            "perturbation_prob": {"type": "float", "default": 0.15, "min": 0.01, "max": 0.5},
        },
        "recommended_models": ["roberta-base", "qwen2.5-1.5b-instruct"],
    },
]

CORPORA = [
    {"id": "enron", "name": "Enron", "size": 23834, "description": "Corporate emails from Enron corpus"},
    {"id": "spamassassin", "name": "SpamAssassin", "size": 4584, "description": "SpamAssassin public corpus"},
    {"id": "trec-07", "name": "TREC-07", "size": 42913, "description": "Text REtrieval Conference 2007"},
    {"id": "ceas-08", "name": "CEAS-08", "size": 31144, "description": "Collaborative European Anti-Spam 2008"},
    {"id": "ling-spam", "name": "Ling-Spam", "size": 2291, "description": "Linguistics department emails"},
    {"id": "trec-05", "name": "TREC-05", "size": 44393, "description": "Text REtrieval Conference 2005"},
    {"id": "trec-06", "name": "TREC-06", "size": 13102, "description": "Text REtrieval Conference 2006"},
]

@router.get("")
async def list_scenarios():
    return {"scenarios": SCENARIOS, "corpora": CORPORA}
