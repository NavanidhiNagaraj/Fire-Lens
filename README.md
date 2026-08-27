# 🔥 FireLens — Wildfire Intelligence & Response Planning Platform

FireLens is an AI-powered wildfire monitoring and response planning platform that converts raw satellite fire detections (NASA FIRMS) into actionable disaster intelligence.

## 🌟 Key Features
- **🛰️ NASA FIRMS Live Feeds**: Automated VIIRS/MODIS satellite data ingestion with 3-hour lookback prioritization and duplicate prevention.
- **🗺️ Geospatial Threat Modeling**: Accurate distance and bearing calculation to critical human assets (villages, hospitals, schools, transport routes, protected forests).
- **💨 Real-Time Weather & Wind Analysis**: Dynamic Open-Meteo integration evaluating wind velocity and compass alignment towards populated settlements.
- **🧮 5-Factor Risk Scoring Engine**: Weighted multi-factor index (Population Proximity, Wind Risk, Fire Intensity, Critical Infrastructure, Verification Confidence).
- **🧠 Explainable AI & Response Planning**: Data-grounded operational reasoning and recommended actions (Monitor, Verify, Deploy, Escalate).
- **🛡️ Human-in-the-Loop Admin Approvals**: Safe alert authorization preventing false public emergency alarms.
- **🚒 NGO Task Coordination**: Automated response task creation, acceptance tracking, and field workflow.
- **📱 Field Verification Loop**: Community observation reporting with photo evidence, status upgrade, and real-time risk recalculation.
- **📜 Complete Audit Timeline**: Event logging tracking each incident from satellite detection to ground resolution.

---

## 🏗️ Backend Documentation & API Reference
The complete backend is located in [`backend/`](./backend).

- For backend setup, installation, environment variables, testing, and architecture, see [backend/README.md](./backend/README.md).
- Interactive OpenAPI / Swagger documentation is available at `http://localhost:8000/docs`.
