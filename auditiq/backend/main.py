from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import upload, benford, temporal, risk, duplicates, report, nlquery
from utils import state, cache_manager, context_builder

app = FastAPI(title="AuditIQ API", description="AI-powered Financial Audit Analytics Platform")

# CORS enabled for http://localhost:5173
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/upload", tags=["Upload"])
app.include_router(benford.router, prefix="/benford", tags=["Benford"])
app.include_router(temporal.router, prefix="/temporal", tags=["Temporal"])
app.include_router(risk.router, prefix="/risk", tags=["Risk"])
app.include_router(duplicates.router, prefix="/duplicates", tags=["Duplicates"])
app.include_router(report.router, prefix="/report", tags=["Report"])
app.include_router(nlquery.router, prefix="/nlquery", tags=["NL Query"])
@app.get("/")
def read_root():
    return {"status": "AuditIQ API running"}
