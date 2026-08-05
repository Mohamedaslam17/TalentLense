from fastapi import APIRouter
from backend.services.talent_intelligence_service import TalentIntelligenceService

router = APIRouter()

@router.get("/trainee/{id}")
async def get_trainee_intelligence(id: int):
    return TalentIntelligenceService.get_trainee_intelligence(id)

@router.get("/dashboard")
async def get_dashboard_intelligence():
    return TalentIntelligenceService.get_dashboard_intelligence()
