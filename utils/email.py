import smtplib
from email.message import EmailMessage

EMAIL_ADDRESS = "ssangeethasri1507@gmail.com"   # sender
EMAIL_PASSWORD = "svrjyscsnumkkcoy"             # Gmail App Password

def send_claim_status_email(to_email, name, claim_id, status):
    msg = EmailMessage()
    msg["Subject"] = "Insurance Claim Status Update"
    msg["From"] = EMAIL_ADDRESS
    msg["To"] = to_email

    msg.set_content(f"""
Dear {name},

We hope you are doing well.

This is to inform you that the status of your insurance claim
(Claim ID: {claim_id}) has been updated.

Current Status: {status}

If you have any questions, feel free to contact our support team.

Thank you for choosing our service.

Regards,
Insurance Support Team
""")

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as smtp:
        smtp.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
        smtp.send_message(msg)
