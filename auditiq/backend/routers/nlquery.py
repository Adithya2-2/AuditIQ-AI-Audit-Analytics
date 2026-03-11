from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os
import json
from utils.cache_manager import load_cache
from dotenv import load_dotenv

# Load environment variables from .env
load_dotenv()

# Initialize Client Based on Available Keys (Prioritize Groq)
try:
    from openai import OpenAI
    
    groq_key = os.getenv("GROQ_API_KEY")
    xai_key = os.getenv("XAI_API_KEY")
    openai_key = os.getenv("OPENAI_API_KEY")
    
    if groq_key:
        client = OpenAI(
            api_key=groq_key,
            base_url="https://api.groq.com/openai/v1"
        )
        model_name = "llama-3.3-70b-versatile" # High-performance model on Groq
        print(f"Using Groq (console.groq.com) as primary AI engine.")
    elif xai_key:
        client = OpenAI(
            api_key=xai_key,
            base_url="https://api.x.ai/v1"
        )
        model_name = "grok-beta" # Grok's default model name
        print(f"Using xAI (Grok) as AI engine.")
    elif openai_key:
        client = OpenAI(api_key=openai_key)
        model_name = "gpt-4o-mini"
        print(f"Using OpenAI as AI engine.")
    else:
        client = None
        model_name = None
except ImportError:
    client = None
    model_name = None

router = APIRouter()

class NLQueryRequest(BaseModel):
    question: str

@router.post("/ask")
def answer_query(req: NLQueryRequest):
    # Use question field from request
    query_text = req.question
    # Load all context from cache
    raw_context = {
        "benford": load_cache("benford"),
        "temporal": load_cache("temporal"),
        "duplicates": load_cache("duplicates"),
        "risk_scoring": load_cache("risk_scoring")
    }
    
    # We pass only summaries or relevant parts to avoid exceeding token limits
    context_summary = {}
    for mod, data in raw_context.items():
        if isinstance(data, dict):
             context_summary[mod] = data.get("summary", data) # Fallback to full data if summary missing
        else:
             context_summary[mod] = None

    context_str = json.dumps(context_summary, indent=2)

    if not client or not model_name:
        # Fallback heuristic if no LLM functionality
        query_lower = query_text.lower()
        if "benford" in query_lower:
            return {"answer": f"Based on Benford's analysis:\n{json.dumps(context_summary.get('benford'), indent=2)}"}
        elif "risk" in query_lower:
            return {"answer": f"Based on Risk scoring:\n{json.dumps(context_summary.get('risk_scoring'), indent=2)}"}
        elif "fraud" in query_lower:
            return {"answer": "To detect fraud, we evaluated structural, analytical, and temporal risks. Please review the 'risk_scoring' metrics for high and critical flagged items."}
        else:
            return {"answer": "AI Engine not configured (missing GROQ_API_KEY, XAI_API_KEY, or OPENAI_API_KEY). Available context:\n" + context_str}

    try:
        response = client.chat.completions.create(
            model=model_name,
            messages=[
                {"role": "system", "content": f"You are AuditIQ, an AI Financial Audit Assistant. Provide clear, professional insights into financial transaction data based strictly on the analytical context provided below. If the data is missing for a specific query, politely inform the user.\n\n### Analytical Context:\n{context_str}"},
                {"role": "user", "content": query_text}
            ],
            temperature=0.0
        )
        answer = response.choices[0].message.content
        return {"answer": answer}
    except Exception as e:
        print(f"AI Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
