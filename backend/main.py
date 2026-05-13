from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from typing import List, Optional
from generator import generate_data
from exporter import to_json, to_csv, to_sql, to_excel
from config import TEMPLATES

app = FastAPI(title="Test Data Factory")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Request Models ---
class GenerateRequest(BaseModel):
    prompt: str
    rows: int = 10
    columns: Optional[List[str]] = None


class ExportRequest(BaseModel):
    data: list
    format: str
    table_name: Optional[str] = "test_data"
    custom_columns: Optional[List[str]] = None


# --- Routes ---
@app.get("/")
def root():
    return {"status": "Test Data Factory is running"}


@app.get("/templates")
def get_templates():
    return {"templates": TEMPLATES}


@app.post("/generate")
def generate(request: GenerateRequest):
    try:
        if request.rows < 1 or request.rows > 500:
            raise HTTPException(
                status_code=400,
                detail="Rows must be between 1 and 500"
            )

        data = generate_data(
            prompt=request.prompt,
            rows=request.rows,
            columns=request.columns
        )

        if not data:
            raise HTTPException(
                status_code=500,
                detail="Failed to generate data — try rephrasing your prompt"
            )

        columns = list(data[0].keys()) if data else []

        return {
            "status": "success",
            "rows_generated": len(data),
            "columns": columns,
            "data": data,
            "preview": data[:5]
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/export")
def export(request: ExportRequest):
    try:
        data = request.data
        fmt = request.format.lower()

        if not data:
            raise HTTPException(status_code=400, detail="No data to export")

        if fmt == "json":
            content = to_json(data)
            return Response(
                content=content,
                media_type="application/json",
                headers={"Content-Disposition": "attachment; filename=test_data.json"}
            )

        elif fmt == "csv":
            content = to_csv(data)
            return Response(
                content=content,
                media_type="text/csv",
                headers={"Content-Disposition": "attachment; filename=test_data.csv"}
            )

        elif fmt == "sql":
            content = to_sql(data, request.table_name or "test_data")
            return Response(
                content=content,
                media_type="text/plain",
                headers={"Content-Disposition": "attachment; filename=test_data.sql"}
            )

        elif fmt == "excel":
            content = to_excel(data, request.custom_columns)
            return Response(
                content=content,
                media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                headers={"Content-Disposition": "attachment; filename=test_data.xlsx"}
            )

        else:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported format: {fmt}"
            )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))