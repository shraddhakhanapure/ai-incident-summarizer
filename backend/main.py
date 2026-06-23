from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import AzureOpenAI
import os, json
from datetime import datetime

app = FastAPI(title="AI Incident Summarizer", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = AzureOpenAI(
    azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
    api_key=os.getenv("AZURE_OPENAI_KEY"),
    api_version="2024-02-01"
)

SYSTEM_PROMPT = """
You are an expert SRE (Site Reliability Engineer) incident analyst.
Analyze the provided logs/alerts and return ONLY valid JSON with this structure:

{
  "title": "Short incident title (max 10 words)",
  "severity": "P1 | P2 | P3 | P4",
  "status": "Ongoing | Resolved | Investigating",
  "summary": "2-3 sentence plain English summary of what happened",
  "root_cause": "Most likely root cause in 1-2 sentences",
  "impact": "What was affected and how many users/services impacted",
  "timeline": [
    {"time": "HH:MM", "event": "what happened"}
  ],
  "next_steps": [
    "Immediate action 1",
    "Immediate action 2",
    "Immediate action 3"
  ],
  "affected_services": ["service1", "service2"],
  "tags": ["tag1", "tag2", "tag3"]
}

Be specific, actionable, and use the actual data from the logs.
"""

class IncidentRequest(BaseModel):
    logs: str
    source: str = "Azure Monitor"

class IncidentResponse(BaseModel):
    title: str
    severity: str
    status: str
    summary: str
    root_cause: str
    impact: str
    timeline: list
    next_steps: list
    affected_services: list
    tags: list
    generated_at: str
    raw_logs_length: int

@app.post("/api/analyze", response_model=IncidentResponse)
async def analyze_incident(request: IncidentRequest):
    try:
        response = client.chat.completions.create(
            model=os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4o"),
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": f"Source: {request.source}\n\nLogs:\n{request.logs}"}
            ],
            temperature=0.1,
            max_tokens=1000
        )

        raw = response.choices[0].message.content.strip()
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]

        parsed = json.loads(raw)
        parsed["generated_at"] = datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")
        parsed["raw_logs_length"] = len(request.logs)

        return IncidentResponse(**parsed)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/sample-logs")
async def get_sample_logs():
    """Return sample logs for demo purposes"""
    return {
        "azure_monitor": """[2025-06-10 02:14:33] CRITICAL: CPU utilization on vm-imaging-prod-03 reached 98%
[2025-06-10 02:14:45] ERROR: aks-prod-cluster - Pod imaging-api-7d9f8b-xk2p9 CrashLoopBackOff
[2025-06-10 02:14:52] ERROR: aks-prod-cluster - Pod imaging-api-7d9f8b-mn3q1 CrashLoopBackOff  
[2025-06-10 02:15:01] WARNING: PostgreSQL connection pool exhausted - 500/500 connections used
[2025-06-10 02:15:03] ERROR: HTTP 503 Service Unavailable - imaging-api endpoint
[2025-06-10 02:15:10] CRITICAL: Health check failed for imaging-api - 3 consecutive failures
[2025-06-10 02:15:15] ERROR: Azure Load Balancer - removing imaging-api-7d9f8b-xk2p9 from backend pool
[2025-06-10 02:15:20] WARNING: Request queue depth: 2847 pending requests
[2025-06-10 02:17:44] INFO: HPA scaling imaging-api from 3 to 8 replicas
[2025-06-10 02:19:12] INFO: New pods imaging-api-7d9f8b-abc12 Running
[2025-06-10 02:19:45] INFO: PostgreSQL connections normalizing - 124/500 used
[2025-06-10 02:20:03] INFO: Health check passing - imaging-api recovered
[2025-06-10 02:20:15] INFO: All 2847 queued requests processed""",

        "grafana_alerts": """ALERT FIRING: [P1] High Error Rate - imaging-service
  Started: 2025-06-10 02:14:33
  Error rate: 94.2% (threshold: 5%)
  Affected endpoint: /api/v2/imaging/process
  
ALERT FIRING: [P2] Pod CrashLoopBackOff
  Namespace: production
  Deployment: imaging-api
  Pods affected: 2/3
  Restarts: 14 in last 5 minutes

ALERT RESOLVED: [P1] High Error Rate - imaging-service  
  Resolved: 2025-06-10 02:20:03
  Duration: 5m 30s
  Resolution: HPA auto-scaled to 8 replicas"""
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "version": "1.0.0"}
