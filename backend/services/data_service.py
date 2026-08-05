import json
import os
from pathlib import Path

DATA_DIR = Path(__file__).parent.parent / "data"

def load_json_data(filename: str):
    file_path = DATA_DIR / filename
    if not file_path.exists():
        return []
    with open(file_path, "r") as f:
        return json.load(f)

def save_json_data(filename: str, data: list):
    file_path = DATA_DIR / filename
    with open(file_path, "w") as f:
        json.dump(data, f, indent=2)
