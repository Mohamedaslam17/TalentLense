from fastapi import APIRouter, HTTPException
from backend.services.analytics_service import AnalyticsService

router = APIRouter()

@router.get("/global")
async def get_global():
    return AnalyticsService.get_global_analytics()

@router.get("/trainer/{id}")
async def get_trainer(id: int):
    return AnalyticsService.get_trainer_analytics(id)

@router.get("/trainee/{id}")
async def get_trainee(id: int):
    return AnalyticsService.get_trainee_analytics(id)

@router.get("/module/{id}")
async def get_module(id: int):
    return AnalyticsService.get_module_analytics(id)
