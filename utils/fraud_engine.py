from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.models import Claim, FraudFlag

def run_fraud_checks(db: Session, claim: Claim):
    flags = []

    # 🚩 High amount
    if claim.claim_amount > 100000:
        flags.append(("High claim amount", "HIGH"))

    # 🚩 Rapid claims
    recent_claims = db.query(Claim).filter(
        Claim.user_id == claim.user_id,
        Claim.created_at >= datetime.utcnow() - timedelta(hours=24)
    ).count()

    if recent_claims > 2:
        flags.append(("Multiple claims in short time", "MEDIUM"))

    # 🚩 Duplicate document
    if claim.document:
        duplicate = db.query(Claim).filter(
            Claim.document == claim.document,
            Claim.id != claim.id
        ).first()

        if duplicate:
            flags.append(("Duplicate document detected", "HIGH"))

    for reason, severity in flags:
        db.add(FraudFlag(
            claim_id=claim.id,
            reason=reason,
            severity=severity
        ))

    db.commit()
