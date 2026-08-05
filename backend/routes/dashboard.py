from fastapi import APIRouter
from backend.services.data_service import load_json_data

router = APIRouter()

@router.get("/")
async def get_dashboard_data():
    return load_json_data("intelligence.json")
