import io
import numpy as np
import pandas as pd
from fastapi import APIRouter, File, UploadFile, HTTPException
from fastapi.responses import StreamingResponse
from utils import state

router = APIRouter()

REQUIRED_COLUMNS = [
    "step", "type", "amount", "nameOrig", "oldbalanceOrg",
    "newbalanceOrig", "nameDest", "oldbalanceDest", "newbalanceDest",
    "isFraud", "isFlaggedFraud"
]


@router.post("/file")
async def upload_file(file: UploadFile = File(...)):
    # Validate file type
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported.")

    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {str(e)}")

    # Validate columns
    missing = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required columns: {', '.join(missing)}"
        )

    # Compute stats
    fraud_count = int(df["isFraud"].sum())
    flagged_count = int(df["isFlaggedFraud"].sum())
    transaction_types = df["type"].value_counts().to_dict()
    amount_stats = {
        "min": float(df["amount"].min()),
        "max": float(df["amount"].max()),
        "mean": float(df["amount"].mean()),
        "median": float(df["amount"].median()),
    }

    # Store in shared state
    state.data["df"] = df
    state.data["filename"] = file.filename
    state.data["rows"] = len(df)
    state.data["fraud_count"] = fraud_count
    state.data["flagged_count"] = flagged_count
    state.data["transaction_types"] = transaction_types
    state.data["amount_stats"] = amount_stats

    # Preview — first 100 rows
    preview = df.head(100).replace({np.nan: None}).to_dict(orient="records")

    return {
        "status": "success",
        "filename": file.filename,
        "rows": len(df),
        "columns": len(df.columns),
        "fraud_count": fraud_count,
        "flagged_count": flagged_count,
        "transaction_types": transaction_types,
        "amount_stats": amount_stats,
        "preview": preview,
    }


@router.get("/status")
def upload_status():
    if state.data["df"] is not None:
        return {
            "loaded": True,
            "rows": state.data["rows"],
            "filename": state.data["filename"],
            "fraud_count": state.data["fraud_count"],
            "flagged_count": state.data["flagged_count"],
            "transaction_types": state.data["transaction_types"],
            "amount_stats": state.data["amount_stats"],
        }
    return {"loaded": False}


@router.get("/preview")
def upload_preview():
    if state.data["df"] is None:
        raise HTTPException(status_code=400, detail="No dataset loaded")
    preview = state.data["df"].head(200).replace({np.nan: None}).to_dict(orient="records")
    return preview


@router.get("/sample")
def download_sample():
    rng = np.random.default_rng(42)
    n = 500

    types = rng.choice(
        ["PAYMENT", "CASH-OUT", "CASH-IN", "TRANSFER", "DEBIT"],
        size=n,
        p=[0.35, 0.25, 0.20, 0.15, 0.05],
    )
    amounts = np.round(rng.lognormal(mean=8.5, sigma=1.5, size=n), 2)
    steps = rng.integers(1, 745, size=n)
    name_origs = ["C" + "".join(rng.choice(list("0123456789"), size=10)) for _ in range(n)]
    old_balance_orgs = np.round(rng.uniform(0, 500000, size=n), 2)
    new_balance_origs = np.maximum(old_balance_orgs - amounts, 0)
    name_dests = [
        rng.choice(["C", "M"]) + "".join(rng.choice(list("0123456789"), size=10))
        for _ in range(n)
    ]
    old_balance_dests = np.round(rng.uniform(0, 500000, size=n), 2)
    new_balance_dests = old_balance_dests + amounts
    is_fraud = (rng.random(n) < 0.013).astype(int)
    is_flagged_fraud = ((is_fraud == 1) & (amounts > 200000)).astype(int)

    df = pd.DataFrame({
        "step": steps,
        "type": types,
        "amount": amounts,
        "nameOrig": name_origs,
        "oldbalanceOrg": old_balance_orgs,
        "newbalanceOrig": np.round(new_balance_origs, 2),
        "nameDest": name_dests,
        "oldbalanceDest": old_balance_dests,
        "newbalanceDest": np.round(new_balance_dests, 2),
        "isFraud": is_fraud,
        "isFlaggedFraud": is_flagged_fraud,
    })

    stream = io.StringIO()
    df.to_csv(stream, index=False)
    stream.seek(0)

    return StreamingResponse(
        iter([stream.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=paysim_sample_500.csv"},
    )
