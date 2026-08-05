from fastapi import APIRouter
from backend.services.data_service import load_json_data

router = APIRouter()
FILENAME = "evaluation_components.json"

@router.get("/")
async def get_all():
    return load_json_data(FILENAME)
