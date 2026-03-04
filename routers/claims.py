from fastapi import APIRouter, Form, File, UploadFile, HTTPException, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Claim, Policies, FraudFlag
from datetime import datetime, timedelta
from fastapi.responses import StreamingResponse
from io import StringIO
import csv
import shutil
import os

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# ============================
# FRAUD RULES ENGINE
# ============================
def run_fraud_checks(db: Session, claim: Claim):
    flags = []

    # 🚩 High claim amount
    if claim.claim_amount > 100000:
        flags.append(FraudFlag(
            claim_id=claim.id,
            flag_type="HIGH_AMOUNT",
            severity="HIGH",
            description="Claim amount exceeds allowed threshold",
            created_at=datetime.utcnow()
        ))

    # 🚩 Rapid submissions
    recent_claims = db.query(Claim).filter(
        Claim.user_id == claim.user_id,
        Claim.created_at >= datetime.utcnow() - timedelta(hours=24)
    ).count()

    if recent_claims > 2:
        flags.append(FraudFlag(
            claim_id=claim.id,
            flag_type="RAPID_SUBMISSION",
            severity="MEDIUM",
            description="Multiple claims submitted within 24 hours",
            created_at=datetime.utcnow()
        ))

    # 🚩 Duplicate document
    duplicate = db.query(Claim).filter(
        Claim.document_path == claim.document_path,
        Claim.id != claim.id
    ).first()

    if duplicate:
        flags.append(FraudFlag(
            claim_id=claim.id,
            flag_type="DUPLICATE_DOCUMENT",
            severity="HIGH",
            description="Duplicate document used in another claim",
            created_at=datetime.utcnow()
        ))

    if flags:
        db.add_all(flags)
        db.commit()


# ============================
# CREATE CLAIM (USER)
# ============================
@router.post("/claims/")
def create_claim(
    policy_id: int = Form(...),
    claim_amount: float = Form(...),
    reason: str = Form(...),
    document: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    policy = db.query(Policies).filter(Policies.id == policy_id).first()
    if not policy:
        raise HTTPException(status_code=400, detail="Policy not found")

    file_path = os.path.join(UPLOAD_DIR, document.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(document.file, buffer)

    claim = Claim(
        user_id=1,  # TEMP user
        policy_id=policy_id,
        claim_amount=claim_amount,
        reason=reason,
        document_path=file_path,
        status="Submitted",
        created_at=datetime.utcnow()
    )

    db.add(claim)
    db.commit()
    db.refresh(claim)

    run_fraud_checks(db, claim)

    return {
        "message": "Claim submitted successfully",
        "claim_id": claim.id
    }


# ============================
# ✅ GET MY CLAIMS (FOR MyClaims.js)
# ============================
@router.get("/claims/")
def get_my_claims(db: Session = Depends(get_db)):
    claims = db.query(Claim).filter(Claim.user_id == 1).all()

    return [
        {
            "id": c.id,
            "policy_id": c.policy_id,
            "claim_amount": c.claim_amount,
            "status": c.status,
            "created_at": c.created_at
        }
        for c in claims
    ]


# ============================
# GET USER CLAIMS (EXPLICIT USER)
# ============================
@router.get("/claims/user/{user_id}")
def get_user_claims(user_id: int, db: Session = Depends(get_db)):
    claims = db.query(Claim).filter(Claim.user_id == user_id).all()

    return [
        {
            "id": c.id,
            "policy_id": c.policy_id,
            "claim_amount": c.claim_amount,
            "status": c.status,
            "created_at": c.created_at
        }
        for c in claims
    ]


# ============================
# ADMIN DASHBOARD – CLAIMS + FRAUD 🚩
# ============================
@router.get("/admin/claims")
def get_all_claims_admin(db: Session = Depends(get_db)):
    claims = db.query(Claim).all()
    response = []

    for c in claims:
        flags = db.query(FraudFlag).filter(FraudFlag.claim_id == c.id).all()

        response.append({
            "id": c.id,
            "policy_name": c.policy.policy_name if c.policy else "N/A",
            "amount": c.claim_amount,
            "status": c.status,
            "fraud_count": len(flags),
            "fraud_reasons": [f.description for f in flags]
        })

    return response


# ============================
# UPDATE CLAIM STATUS (ADMIN)
# ============================
@router.put("/admin/claims/{claim_id}")
def update_claim_status(
    claim_id: int,
    status: str = Query(..., enum=["Approved", "Rejected"]),
    db: Session = Depends(get_db)
):
    claim = db.query(Claim).filter(Claim.id == claim_id).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")

    claim.status = status
    db.commit()

    return {"message": f"Claim {status} successfully"}


# ============================
# EXPORT FRAUD FLAGS (CSV)
# ============================
@router.get("/admin/fraud-flags/export")
def export_fraud_flags(db: Session = Depends(get_db)):
    flags = db.query(FraudFlag).all()

    csv_file = StringIO()
    writer = csv.writer(csv_file)

    writer.writerow([
        "Flag ID",
        "Claim ID",
        "Flag Type",
        "Severity",
        "Description",
        "Created At"
    ])

    for f in flags:
        writer.writerow([
            f.id,
            f.claim_id,
            f.flag_type,
            f.severity,
            f.description,
            f.created_at
        ])

    csv_file.seek(0)

    return StreamingResponse(
        csv_file,
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=fraud_flags_report.csv"
        }
    )
