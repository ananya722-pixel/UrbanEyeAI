# 🚍 URBAN EYE AI
### AI-Powered Mobile Urban Intelligence Platform Using Public Transport Fleet

**URBAN EYE AI** is an AI-powered urban monitoring platform that turns public buses into moving monitoring units. As buses travel through the city, cameras capture road conditions, and AI analyses the footage to identify problems such as potholes, road damage, traffic conditions, pedestrians, and possible safety risks.

The detected information is processed and displayed on a centralized dashboard, helping authorities monitor urban problems and decide where attention is needed.

---

## 📌 Problem Statement

Cities face several challenges, including damaged roads, traffic congestion, pedestrian safety risks, and delayed reporting of road problems.

Traditional monitoring often depends on fixed CCTV cameras and manual inspections, which may not cover every road regularly.

URBAN EYE AI proposes using public buses that already travel through different parts of the city as mobile monitoring units.

## 💡 Our Solution

URBAN EYE AI combines computer vision, artificial intelligence, and a web dashboard to make urban monitoring smarter and more efficient.

The system is designed to:

- Detect potholes and road damage from camera footage.
- Monitor vehicles and traffic conditions.
- Identify pedestrians and potential road-safety risks.
- Detect possible emergency situations.
- Record detected events with relevant information, such as location and risk level.
- Display events on a centralized dashboard.
- Support local data storage when internet connectivity is unavailable.

The goal is to help authorities identify problems earlier and make better decisions about road safety and urban management.

## ✨ Key Features

### 🛣️ 1. Road Damage Detection
Uses computer vision to identify road damage, such as potholes and cracks, from video footage.

### 🚦 2. Traffic Monitoring
Analyses road footage to detect vehicles and support traffic-condition monitoring.

### 🚶 3. Pedestrian Safety
Identifies pedestrians and helps highlight potential road-safety risks.

### 🚨 4. Emergency Monitoring
Supports the detection and monitoring of possible emergency-related incidents.

### 📍 5. Centralized Dashboard
Displays detected events, their locations, and their risk levels in one place.

### ⚠️ 6. Risk Assessment
Helps prioritize detected events according to their potential severity.

### 💾 7. Local Data Storage
Supports saving event information locally when internet connectivity is limited, with synchronization planned as part of the system.

---

## 🔄 How It Works

The basic workflow of URBAN EYE AI is:

```text
Public Bus Camera / Video
          ↓
    OpenCV Processing
          ↓
     YOLO Detection
          ↓
     Event Generation
          ↓
   Risk Assessment
          ↓
    FastAPI Backend
          ↓
     SQLite Database
          ↓
   Web Dashboard
          ↓
 Monitoring and Action
```

1. **Video Input:** Camera footage is collected from a bus or a video file used for testing.
2. **Video Processing:** OpenCV processes the video frames.
3. **AI Detection:** YOLO identifies supported objects or events.
4. **Event Generation:** Relevant detections are converted into event information.
5. **Risk Assessment:** The system evaluates the event's risk where applicable.
6. **Backend Processing:** FastAPI handles requests and processes event data.
7. **Data Storage:** SQLite stores relevant information.
8. **Dashboard Display:** The dashboard presents events and their associated details.

*Note: The workflow represents the intended system design. Actual functionality depends on the modules implemented and integrated in the repository.*

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Python | Main programming language |
| OpenCV | Video and image processing |
| YOLO | AI-based object detection |
| FastAPI | Backend API development |
| SQLite | Database and event storage |
| React.js | Frontend dashboard |
| JavaScript | Frontend functionality |
| HTML and CSS | Webpage structure and styling |
| Leaflet | Map integration |
| NumPy | Numerical operations |
| Pandas | Data processing and analysis |
| Git and GitHub | Version control and collaboration |

---

## 📂 Project Structure

```text
URBAN-EYE-AI/
│
├── edge/
│   ├── detection/
│   │   ├── object_detection.py
│   │   ├── pothole_detection.py
│   │   ├── pedestrian_detection.py
│   │   └── traffic_analysis.py
│   ├── tracking/
│   │   └── vehicle_tracking.py
│   ├── anpr/
│   │   └── number_plate.py
│   ├── emergency/
│   │   └── emergency_detection.py
│   ├── storage/
│   │   ├── local_db.py
│   │   └── sync_manager.py
│   ├── camera.py
│   └── edge_main.py
│
├── backend/
│   ├── api/
│   │   ├── events.py
│   │   ├── buses.py
│   │   ├── emergencies.py
│   │   └── analytics.py
│   ├── database/
│   │   ├── models.py
│   │   ├── database.py
│   │   └── schemas.py
│   ├── services/
│   │   ├── risk_engine.py
│   │   ├── assistance_engine.py
│   │   └── traffic_engine.py
│   ├── main.py
│   └── config.py
│
├── dashboard/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── models/
├── datasets/
├── demo_videos/
├── tests/
├── docs/
├── requirements.txt
├── .gitignore
└── README.md
```

*This structure describes the planned organization of the project. Keep only files and folders that actually exist in your repository, or label planned modules accordingly.*

---

## 🚀 Getting Started

### Prerequisites

Install the following before running the project:

- Python 3.12 or a compatible version
- Node.js and npm for the React dashboard
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd URBAN-EYE-AI
```

Replace `<YOUR_GITHUB_REPOSITORY_URL>` with your repository's actual URL.

### 2. Create a Python Virtual Environment

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

### 3. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### 4. Start the Backend

From the project root, run:

```bash
uvicorn backend.main:app --reload
```

This command assumes that `backend/main.py` contains the FastAPI application and exposes it as `app`. Adjust the command if your entry point differs.

Once the server starts, open:

```text
http://127.0.0.1:8000/docs
```

This opens the FastAPI interactive API documentation.

### 5. Start the Dashboard

Open another terminal:

```bash
cd dashboard
npm install
npm run dev
```

Open the local URL displayed in the terminal.

*The backend and dashboard commands may require adjustment depending on your current configuration.*

---

## 🔮 Future Scope

The project can be improved further through:

- **Live Camera Integration:** Process footage directly from bus cameras.
- **Advanced AI Detection:** Improve the accuracy of road-damage and safety detection.
- **SMS Alerts:** Notify authorities about high-priority incidents.
- **Emergency Response Integration:** Connect verified incidents with appropriate response teams.
- **Predictive Maintenance:** Use historical road-damage data to help identify roads that may need maintenance.
- **Multi-City Deployment:** Extend the platform to more buses, routes, and cities.
- **Edge AI Optimization:** Improve local processing on devices installed in buses.
- **Enhanced Privacy:** Protect sensitive information captured in camera footage.

---

## 🌍 Expected Impact

URBAN EYE AI aims to contribute to:

- Safer roads and improved pedestrian safety.
- Better monitoring of traffic conditions.
- Faster identification of road damage.
- More efficient urban monitoring.
- Reduced dependence on manual road inspections.
- Better prioritization of maintenance and safety issues.
- Smarter and more data-driven urban planning.

---

## 🎯 Our Vision

Our vision is to make cities safer and smarter by using existing public transport infrastructure to monitor roads and identify urban problems.

**URBAN EYE AI — Turning Every Bus into the Moving Eyes of the City.**

---

## 👥 Team

**Team Name:** Synapse Squad

**Problem Statement ID:** SIH26124

**Problem Statement:** AI-Powered Mobile Urban Intelligence Platform Using Public Transport Fleet

**Theme:** Smart Automation

**Hackathon:** Smart India Hackathon 2026

---

