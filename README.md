# 🚨 AI Incident Summarizer
### Paste logs → Get instant incident report in seconds

Built by **Shraddha Khanapure** · DevOps Engineer · Siemens Healthineers

---

## 🎯 What it does

Paste your messy Azure Monitor / Grafana / PagerDuty logs and get back:
- ✅ Incident title & severity (P1/P2/P3/P4)
- ✅ Plain English summary (no jargon)
- ✅ Root cause analysis
- ✅ Impact assessment
- ✅ Timeline of events
- ✅ Next steps to resolve
- ✅ Affected services

**No more writing incident reports at 2am.** 🙏

---

## 🏗️ Stack

| Layer | Tech |
|---|---|
| Frontend | React + Vite |
| Backend | FastAPI (Python) |
| AI Brain | Azure OpenAI (GPT-4o) |

---

## 🚀 Quick Start

### Backend
```bash
cd backend
cp .env.example .env
# Fill in your Azure OpenAI credentials

pip install -r requirements.txt
python -m uvicorn main:app --reload
# API running at http://localhost:8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# UI running at http://localhost:5173
```

---

## 💡 How to use

1. Open `http://localhost:5173`
2. Select your log source (Azure Monitor, Grafana, etc.)
3. Paste your logs OR click "Load Sample Logs"
4. Click **Analyze Incident**
5. Get your complete incident report in seconds 🎉

---

## 📱 LinkedIn Post

> *"Paste your logs. Get a full incident report in 4 seconds.*
> *Built this so I never have to write a 2am incident summary again."*

---

*Built with ❤️ · Azure OpenAI · FastAPI · React*
