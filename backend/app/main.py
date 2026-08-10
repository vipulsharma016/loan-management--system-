from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.leads import router as leads_router
from app.routers.auth import router as auth_router
from app.routers.admin import router as admin_router


app = FastAPI(
    title="Loan Eligibility & Lead Management API",
    description=(
        "REST API for customer loan applications, "
        "credit score integration, dynamic BRE evaluation, "
        "admin authentication, lead management, BRE rule "
        "management and Excel export."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(leads_router)
app.include_router(auth_router)
app.include_router(admin_router)


@app.get(
    "/",
    summary="API health check",
    description="Checks whether the Loan Management API is running.",
)
def root():
    return {
        "message": "Loan Management API is running",
        "version": "1.0.0",
        "documentation": "/docs",
    }