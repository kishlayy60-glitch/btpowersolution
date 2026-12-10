# HelioTrack — Solar Project Management System (Web + Android)

Production-oriented Solar EPC (Engineering, Procurement, and Construction) operations management system. HelioTrack connects business owners with their 4-technician crew to create projects, divide milestones into percentage-weighted tasks, track real-time field progress, upload photographic evidence, and generate audit-ready daily reports.

---

## 1. System Architecture

```
                  ┌──────────────────────────────────────────────┐
                  │     Shared Firebase Cloud Backend            │
                  │   - Firebase Auth (Boss & Worker Roles)      │
                  │   - Cloud Firestore (Enterprise DB)          │
                  │   - Firebase Storage (Photo Evidence)        │
                  │   - Hardened Security Rules (8 Pillars)      │
                  └──────────────┬───────────────────────────────┘
                                 │
                 ┌───────────────┴───────────────┐
                 │                               │
                 ▼                               ▼
     ┌───────────────────────┐       ┌───────────────────────┐
     │  Web Application      │       │  Android Application  │
     │  - React + TypeScript │       │  - Flutter + Dart     │
     │  - Tailwind CSS       │       │  - Material 3 Native  │
     │  - Desktop & Mobile   │       │  - Camera & Storage   │
     └───────────────────────┘       └───────────────────────┘
```

### The 4 Dedicated Installation Workers:
1. **Rajesh Kumar** — Electrical Wiring, Inverter Configuration & Grid Sync
2. **Suresh Patel** — Mechanical Mounting Structure & Heavy Anchor Fastening
3. **Amit Sharma** — PV Panel Array Mounting, Torque Clamping & Tilt Alignment
4. **Priya Verma** — Chemical Earthing, Megger Insulation & Testing Quality

---

## 2. Percentage Weight Progress Formula

Unlike simple task-count ratios, HelioTrack calculates real engineering progress using **weighted contributions**:

$$\text{Project Progress (\%)} = \sum_{i=1}^{n} \left(\text{Task Weight}_i \times \text{Task Completion Fraction}_i\right)$$

- **Standard 10-Task Solar Milestone Template**:
  1. Site Survey & Shadow Analysis — 10%
  2. Material Delivery & Inspection — 10%
  3. Structure Installation & Anchor Bolting — 10%
  4. Panel Mounting & Array Clamping — 10%
  5. DC Electrical Wiring & MC4 Crimping — 10%
  6. Inverter Setup & AC/DC DB Mounting — 10%
  7. Earthing Installation & Chemical Pits — 10%
  8. Cable Insulation & Continuity Testing — 10%
  9. System Commissioning & Grid Sync — 10%
  10. Final Inspection & Customer Handover — 10%
  **Total Sum = 100%**

- **Status Fractions**:
  - `Pending`: 0%
  - `Under Process`: Configurable partial progress (0–95%)
  - `Completed`: 100% of task weight

---

## 3. Web Application Deployment & Running

### Requirements:
- Node.js 18+
- npm or bun

### Commands:
```bash
# Install dependencies
npm install

# Start local development server on port 3000
npm run dev

# Build for production
npm run build
```

---

## 4. Android Flutter Release Instructions

The complete native Android Flutter codebase is located in `/android_app`.

### Prerequisites:
- Flutter SDK (3.0.0+)
- Android Studio / Android SDK (API 34)

### Build Commands:
```bash
cd android_app
flutter pub get

# Run on connected Android device / emulator
flutter run

# Build release APK
flutter build apk --release

# Build Google Play App Bundle (AAB) for Play Console
flutter build appbundle --release
```

---

## 5. Security Invariants & Rules

1. **Company Isolation**: Multi-tenant boundaries prevent cross-company data leakage.
2. **Role Separation**: Workers can update task status and submit reports, but cannot alter project weights or delete records.
3. **Audit History**: Append-only `activityLogs` and `workUpdates` collections ensure complete chain of custody.
4. **Photo Evidence**: Uploads are restricted to valid image MIME types and capped at 10 MB per photo.
