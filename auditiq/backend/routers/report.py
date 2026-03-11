from fastapi import APIRouter
from utils.cache_manager import load_cache

router = APIRouter()

@router.get("/")
def generate_audit_report():
    benford = load_cache("benford")
    temporal = load_cache("temporal")
    duplicates = load_cache("duplicates")
    risk = load_cache("risk_scoring")
    
    return {
        "benford": benford,
        "temporal": temporal,
        "duplicates": duplicates,
        "risk_scoring": risk
    }
