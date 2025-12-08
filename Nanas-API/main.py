import base64
import cv2
import numpy as np
from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel
from ultralytics import YOLO
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model YOLO
model = YOLO("best.pt")

# Response model
class Detection(BaseModel):
    class_id: int
    confidence: float
    bbox: list[float]

class PredictionResponse(BaseModel):
    message: str
    total: int
    detections: list[Detection]
    image_result: str\

# Endpoint
@app.post("/predict", response_model=PredictionResponse)
async def predict(file: UploadFile = File(...)):
    # Validasi file
    if not file.filename.lower().endswith((".jpg", ".jpeg", ".png")):
        raise HTTPException(status_code=400, detail="File must be an image")

    # Baca image
    contents = await file.read()
    img = cv2.imdecode(np.frombuffer(contents, np.uint8), cv2.IMREAD_COLOR)

    # Prediksi
    results = model(img)
    detections = []

    for box in results[0].boxes:
        x1, y1, x2, y2 = box.xyxy[0].tolist()
        class_id = int(box.cls)
        conf = float(box.conf)

        detections.append({
            "class_id": class_id,
            "confidence": conf,
            "bbox": [x1, y1, x2, y2]
        })

        # Gambar bounding box
        cv2.rectangle(img, (int(x1), int(y1)), (int(x2), int(y2)), (0,255,0), 2)
        cv2.putText(img, f"{class_id} {conf:.2f}", (int(x1), int(y1)-5),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0,255,0), 2)

    # Encode ke base64
    img_base64 = base64.b64encode(cv2.imencode(".jpg", img)[1]).decode("utf-8")

    return PredictionResponse(
        message="success",
        total=len(detections),
        detections=detections,
        image_result=img_base64
    )
