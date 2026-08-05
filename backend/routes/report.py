from fastapi import APIRouter
from backend.services.report_service import ReportService

router = APIRouter()

@router.get("/dashboard")
async def get_dashboard():
    return ReportService.get_dashboard()

@router.get("/executive")
async def get_executive_report():
    return ReportService.get_executive_report()

@router.get("/bootcamp/{id}")
async def get_bootcamp_report(id: int):
    return ReportService.get_bootcamp_report(id)

@router.get("/batch/{id}")
async def get_batch_report(id: int):
    return ReportService.get_batch_report(id)

@router.get("/trainer/{id}")
async def get_trainer_report(id: int):
    return ReportService.get_trainer_report(id)

@router.get("/trainee/{id}")
async def get_trainee_report(id: int):
    return ReportService.get_trainee_report(id)
