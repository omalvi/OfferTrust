
from fastapi import FastAPI

app = FastAPI(
    title="OfferTrust AI Service",
    description="AI and document processing service for OfferTrust",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "status": "OK",
        "project": "OfferTrust AI Service",
        "message": "AI service is running successfully"
    }

@app.get("/api/health")
def health():
    return {
        "status": "OK",
        "service": "OfferTrust AI Service"
    }
