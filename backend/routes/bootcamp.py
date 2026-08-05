from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List
from backend.services.data_service import load_json_data, save_json_data

router = APIRouter()
FILENAME = "bootcamps.json"

@router.get("/")
async def get_all():
    return load_json_data(FILENAME)

@router.get("/{id}")
async def get_one(id: int):
    data = load_json_data(FILENAME)
    item = next((x for x in data if x["id"] == id), None)
    if not item:
        raise HTTPException(status_code=404, detail="Not found")
    return item

@router.post("/")
async def create(payload: Dict[Any, Any]):
    data = load_json_data(FILENAME)
    new_id = max([x["id"] for x in data] + [0]) + 1
    payload["id"] = new_id
    data.append(payload)
    save_json_data(FILENAME, data)
    return payload

@router.put("/{id}")
async def update(id: int, payload: Dict[Any, Any]):
    data = load_json_data(FILENAME)
    for i, item in enumerate(data):
        if item["id"] == id:
            payload["id"] = id
            data[i] = payload
            save_json_data(FILENAME, data)
            return payload
    raise HTTPException(status_code=404, detail="Not found")

@router.delete("/{id}")
async def delete(id: int):
    data = load_json_data(FILENAME)
    initial_len = len(data)
    data = [x for x in data if x["id"] != id]
    if len(data) == initial_len:
        raise HTTPException(status_code=404, detail="Not found")
    save_json_data(FILENAME, data)
    return {"status": "success"}
