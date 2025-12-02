from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import random
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class VitalReading(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    heart_rate: int
    spo2: int
    temperature: float
    motion_level: int
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class VitalReadingCreate(BaseModel):
    heart_rate: int
    spo2: int
    temperature: float
    motion_level: int

class HealthAlert(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    alert_type: str
    severity: str
    message: str
    vital_reading_id: Optional[str] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    read: bool = False

class HealthAnalysis(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    health_score: int
    risk_level: str
    insights: str
    recommendations: List[str]
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Simulated sensor data generation
def generate_mock_vitals():
    """Generate realistic mock vital signs"""
    return {
        "heart_rate": random.randint(60, 100),
        "spo2": random.randint(95, 100),
        "temperature": round(random.uniform(36.5, 37.2), 1),
        "motion_level": random.randint(0, 100)
    }

async def analyze_vitals_with_ai(vital: VitalReading):
    """Analyze vitals using Gemini 2.5 Flash"""
    try:
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            raise Exception("EMERGENT_LLM_KEY not found")
        
        chat = LlmChat(
            api_key=api_key,
            session_id=f"health-analysis-{vital.id}",
            system_message="You are a health monitoring AI assistant. Analyze vital signs and provide health risk assessment with actionable recommendations."
        ).with_model("gemini", "gemini-2.5-flash")
        
        prompt = f"""Analyze these vital signs and provide a health assessment:
- Heart Rate: {vital.heart_rate} bpm
- SpO2: {vital.spo2}%
- Temperature: {vital.temperature}°C
- Motion/Activity Level: {vital.motion_level}/100

Provide:
1. Health score (0-100, where 100 is perfect health)
2. Risk level (Low, Moderate, High, Critical)
3. Brief insights (2-3 sentences)
4. 3-4 specific recommendations

Format as JSON:
{{
  "health_score": <number>,
  "risk_level": "<level>",
  "insights": "<text>",
  "recommendations": ["<rec1>", "<rec2>", "<rec3>"]
}}"""
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        # Extract JSON from response
        import json
        import re
        json_match = re.search(r'\{.*\}', response, re.DOTALL)
        if json_match:
            analysis_data = json.loads(json_match.group())
            return HealthAnalysis(**analysis_data)
        else:
            # Fallback if AI doesn't return proper JSON
            return generate_fallback_analysis(vital)
            
    except Exception as e:
        logging.error(f"AI analysis error: {e}")
        return generate_fallback_analysis(vital)

def generate_fallback_analysis(vital: VitalReading):
    """Generate rule-based analysis as fallback"""
    score = 100
    risk_level = "Low"
    insights = []
    recommendations = []
    
    # Heart rate assessment
    if vital.heart_rate < 60:
        score -= 15
        risk_level = "Moderate"
        insights.append("Heart rate below normal range.")
        recommendations.append("Consider consulting a cardiologist.")
    elif vital.heart_rate > 100:
        score -= 20
        risk_level = "High" if vital.heart_rate > 120 else "Moderate"
        insights.append("Elevated heart rate detected.")
        recommendations.append("Monitor stress levels and rest adequately.")
    
    # SpO2 assessment
    if vital.spo2 < 95:
        score -= 25
        risk_level = "Critical" if vital.spo2 < 90 else "High"
        insights.append("Low oxygen saturation detected.")
        recommendations.append("Seek immediate medical attention if breathing difficulty persists.")
    
    # Temperature assessment
    if vital.temperature > 37.5:
        score -= 15
        risk_level = "Moderate" if risk_level == "Low" else risk_level
        insights.append("Elevated body temperature indicating possible fever.")
        recommendations.append("Stay hydrated and monitor temperature regularly.")
    elif vital.temperature < 36.0:
        score -= 10
        insights.append("Lower than normal body temperature.")
        recommendations.append("Stay warm and monitor closely.")
    
    if not insights:
        insights.append("All vital signs are within normal ranges.")
        recommendations.extend([
            "Maintain regular physical activity.",
            "Stay hydrated throughout the day.",
            "Ensure adequate sleep (7-9 hours)."
        ])
    
    return HealthAnalysis(
        health_score=max(0, score),
        risk_level=risk_level,
        insights=" ".join(insights),
        recommendations=recommendations[:4]
    )

async def create_alert_if_needed(vital: VitalReading):
    """Create health alerts for abnormal readings"""
    alerts = []
    
    if vital.heart_rate > 120:
        alert = HealthAlert(
            alert_type="high_heart_rate",
            severity="high",
            message=f"High heart rate detected: {vital.heart_rate} bpm",
            vital_reading_id=vital.id
        )
        alerts.append(alert)
    elif vital.heart_rate < 50:
        alert = HealthAlert(
            alert_type="low_heart_rate",
            severity="moderate",
            message=f"Low heart rate detected: {vital.heart_rate} bpm",
            vital_reading_id=vital.id
        )
        alerts.append(alert)
    
    if vital.spo2 < 92:
        alert = HealthAlert(
            alert_type="low_oxygen",
            severity="critical",
            message=f"Low oxygen saturation: {vital.spo2}%",
            vital_reading_id=vital.id
        )
        alerts.append(alert)
    
    if vital.temperature > 38.0:
        alert = HealthAlert(
            alert_type="fever",
            severity="moderate",
            message=f"Fever detected: {vital.temperature}°C",
            vital_reading_id=vital.id
        )
        alerts.append(alert)
    
    # Save alerts to database
    for alert in alerts:
        alert_dict = alert.model_dump()
        alert_dict['timestamp'] = alert_dict['timestamp'].isoformat()
        await db.alerts.insert_one(alert_dict)
    
    return alerts

# API Endpoints
@api_router.get("/")
async def root():
    return {"message": "Health Monitor API"}

@api_router.post("/vitals/mock")
async def generate_mock_reading():
    """Generate and save a mock vital reading"""
    mock_data = generate_mock_vitals()
    vital_dict = VitalReading(**mock_data).model_dump()
    vital_dict['timestamp'] = vital_dict['timestamp'].isoformat()
    
    await db.vitals.insert_one(vital_dict)
    
    # Check for alerts
    vital = VitalReading(**mock_data)
    await create_alert_if_needed(vital)
    
    return {"message": "Mock vital reading generated", "data": mock_data}

@api_router.post("/vitals", response_model=VitalReading)
async def create_vital_reading(input: VitalReadingCreate):
    """Submit new vital reading"""
    vital = VitalReading(**input.model_dump())
    vital_dict = vital.model_dump()
    vital_dict['timestamp'] = vital_dict['timestamp'].isoformat()
    
    await db.vitals.insert_one(vital_dict)
    
    # Check for alerts
    await create_alert_if_needed(vital)
    
    return vital

@api_router.get("/vitals/latest")
async def get_latest_vitals():
    """Get the latest vital reading"""
    vitals = await db.vitals.find({}, {"_id": 0}).sort("timestamp", -1).limit(1).to_list(1)
    
    if not vitals:
        return None
    
    vital = vitals[0]
    if isinstance(vital['timestamp'], str):
        vital['timestamp'] = datetime.fromisoformat(vital['timestamp'])
    
    return vital

@api_router.get("/vitals/history")
async def get_vitals_history(limit: int = 50):
    """Get historical vital readings"""
    vitals = await db.vitals.find({}, {"_id": 0}).sort("timestamp", -1).limit(limit).to_list(limit)
    
    for vital in vitals:
        if isinstance(vital['timestamp'], str):
            vital['timestamp'] = datetime.fromisoformat(vital['timestamp'])
    
    return list(reversed(vitals))

@api_router.post("/analyze")
async def analyze_health():
    """Analyze latest vitals and generate health report"""
    # Get latest vital
    latest_vital_data = await get_latest_vitals()
    
    if not latest_vital_data:
        raise HTTPException(status_code=404, detail="No vital readings found")
    
    vital = VitalReading(**latest_vital_data)
    
    # Generate AI analysis
    analysis = await analyze_vitals_with_ai(vital)
    
    # Save analysis
    analysis_dict = analysis.model_dump()
    analysis_dict['timestamp'] = analysis_dict['timestamp'].isoformat()
    await db.analyses.insert_one(analysis_dict)
    
    return analysis

@api_router.get("/analysis/latest")
async def get_latest_analysis():
    """Get the latest health analysis"""
    analyses = await db.analyses.find({}, {"_id": 0}).sort("timestamp", -1).limit(1).to_list(1)
    
    if not analyses:
        return None
    
    analysis = analyses[0]
    if isinstance(analysis['timestamp'], str):
        analysis['timestamp'] = datetime.fromisoformat(analysis['timestamp'])
    
    return analysis

@api_router.get("/alerts", response_model=List[HealthAlert])
async def get_alerts(limit: int = 20, unread_only: bool = False):
    """Get health alerts"""
    query = {"read": False} if unread_only else {}
    alerts = await db.alerts.find(query, {"_id": 0}).sort("timestamp", -1).limit(limit).to_list(limit)
    
    for alert in alerts:
        if isinstance(alert['timestamp'], str):
            alert['timestamp'] = datetime.fromisoformat(alert['timestamp'])
    
    return alerts

@api_router.put("/alerts/{alert_id}/read")
async def mark_alert_read(alert_id: str):
    """Mark an alert as read"""
    result = await db.alerts.update_one(
        {"id": alert_id},
        {"$set": {"read": True}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    return {"message": "Alert marked as read"}

@api_router.get("/stats")
async def get_health_stats():
    """Get overall health statistics"""
    # Get vitals from last 24 hours
    last_24h = datetime.now(timezone.utc) - timedelta(hours=24)
    vitals = await db.vitals.find({}, {"_id": 0}).to_list(1000)
    
    # Filter vitals from last 24 hours
    recent_vitals = []
    for v in vitals:
        ts = v['timestamp'] if isinstance(v['timestamp'], datetime) else datetime.fromisoformat(v['timestamp'])
        if ts > last_24h:
            recent_vitals.append(v)
    
    if not recent_vitals:
        return {
            "total_readings": 0,
            "avg_heart_rate": 0,
            "avg_spo2": 0,
            "avg_temperature": 0,
            "total_alerts": 0
        }
    
    # Calculate averages
    avg_hr = sum(v['heart_rate'] for v in recent_vitals) / len(recent_vitals)
    avg_spo2 = sum(v['spo2'] for v in recent_vitals) / len(recent_vitals)
    avg_temp = sum(v['temperature'] for v in recent_vitals) / len(recent_vitals)
    
    # Count alerts
    alert_count = await db.alerts.count_documents({"read": False})
    
    return {
        "total_readings": len(recent_vitals),
        "avg_heart_rate": round(avg_hr, 1),
        "avg_spo2": round(avg_spo2, 1),
        "avg_temperature": round(avg_temp, 1),
        "total_alerts": alert_count
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
