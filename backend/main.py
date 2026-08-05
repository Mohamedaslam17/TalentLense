from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.core.config import get_settings
from backend.routes import dashboard, bootcamp, batch, trainer, trainee, assessment, report, intelligence, modules, evaluations, analytics

settings = get_settings()

app = FastAPI(
    title="TalentLense API",
    description="Backend APIs for the TalentLense platform",
    version="1.0.0",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.ALLOWED_ORIGINS.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
api_prefix = settings.API_PREFIX
app.include_router(dashboard.router, prefix=f"{api_prefix}/dashboard", tags=["Dashboard"])
app.include_router(bootcamp.router, prefix=f"{api_prefix}/bootcamps", tags=["Bootcamps"])
app.include_router(batch.router, prefix=f"{api_prefix}/batches", tags=["Batches"])
app.include_router(trainer.router, prefix=f"{api_prefix}/trainers", tags=["Trainers"])
app.include_router(trainee.router, prefix=f"{api_prefix}/trainees", tags=["Trainees"])
app.include_router(assessment.router, prefix=f"{api_prefix}/assessments", tags=["Assessments"])
app.include_router(report.router, prefix=f"{api_prefix}/reports", tags=["Reports"])
app.include_router(intelligence.router, prefix=f"{api_prefix}/intelligence", tags=["Intelligence"])
app.include_router(modules.router, prefix=f"{api_prefix}/modules", tags=["Modules"])
app.include_router(evaluations.router, prefix=f"{api_prefix}/evaluations", tags=["Evaluations"])
app.include_router(analytics.router, prefix=f"{api_prefix}/analytics", tags=["Analytics"])

@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "ok"}
