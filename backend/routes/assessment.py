from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List
from datetime import datetime
from backend.services.data_service import load_json_data, save_json_data

router = APIRouter()
DEF_FILENAME = "assessment_definitions.json"
RES_FILENAME = "assessment_results.json"

@router.get("/definitions")
async def get_definitions():
    return load_json_data(DEF_FILENAME)

@router.get("/results")
async def get_results():
    return load_json_data(RES_FILENAME)

@router.post("/definitions")
async def create_definition(payload: Dict[Any, Any]):
    data = load_json_data(DEF_FILENAME)
    # Check for duplicates based on bootcamp, batch, module, component
    for existing in data:
        if (existing.get("bootcampId") == payload.get("bootcampId") and
            existing.get("batchId") == payload.get("batchId") and
            existing.get("moduleId") == payload.get("moduleId") and
            existing.get("evaluationComponentId") == payload.get("evaluationComponentId")):
            return existing # Return existing definition instead of recreating

    new_id = max([x["id"] for x in data] + [0]) + 1
    payload["id"] = new_id
    payload["status"] = payload.get("status", "Scheduled")
    data.append(payload)
    save_json_data(DEF_FILENAME, data)
    return payload

@router.post("/results")
async def create_or_update_results(payloads: List[Dict[Any, Any]]):
    data = load_json_data(RES_FILENAME)
    
    for payload in payloads:
        # Find existing
        existing_idx = next((i for i, x in enumerate(data) if x["assessmentId"] == payload["assessmentId"] and x["traineeId"] == payload["traineeId"]), None)
        
        # Validation checks
        marks = float(payload.get("marksObtained", 0))
        max_marks = float(payload.get("maxMarks", 100))
        if marks > max_marks:
            raise HTTPException(status_code=400, detail="Marks cannot exceed maximum marks.")

        percentage = (marks / max_marks) * 100
        
        record = {
            "assessmentId": payload["assessmentId"],
            "traineeId": payload["traineeId"],
            "marksObtained": marks,
            "percentage": percentage,
            "strengths": payload.get("strengths", ""),
            "improvementAreas": payload.get("improvementAreas", ""),
            "overallRemarks": payload.get("overallRemarks", ""),
            "submissionStatus": payload.get("submissionStatus", "Completed"),
            "lastUpdated": datetime.utcnow().isoformat()
        }

        if existing_idx is not None:
            record["id"] = data[existing_idx]["id"]
            data[existing_idx] = record
        else:
            record["id"] = max([x["id"] for x in data] + [0]) + 1
            data.append(record)

    save_json_data(RES_FILENAME, data)
    return {"status": "success", "processed": len(payloads)}
