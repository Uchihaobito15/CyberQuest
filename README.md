# CyberQuest

**Learn. Defend. Conquer.**

CyberQuest is an interactive cybersecurity training platform that helps learners develop practical security awareness through gamified missions, assessments, experience points (XP), levels and achievements.

**Live Demo:** https://cyber-quest-fawn.vercel.app

**Repository:** https://github.com/Uchihaobito15/CyberQuest

---

## 1. Problem Statement

Cybersecurity awareness is essential, but traditional learning approaches often rely heavily on theoretical explanations and passive content consumption.

Learners need opportunities to apply security concepts, recognize threats and evaluate their understanding through practical exercises.

CyberQuest addresses this problem through an interactive, gamified cybersecurity learning environment.

## 2. Proposed Solution

CyberQuest provides a mission-based training platform where learners complete cybersecurity challenges, receive XP rewards and track their learning progress.

The platform combines interactive assessments, progress tracking and achievement-based motivation in a single dashboard.

## 3. Features

- **Interactive Dashboard:** Displays XP, current level, completed missions, remaining missions and recent activity.
- **Password Security:** Tests password security knowledge and authentication awareness.
- **Phishing Detection:** Challenges learners to investigate suspicious messages and identify phishing indicators.
- **Log Analysis:** Introduces security log investigation and suspicious activity detection.
- **XP and Level System:** Awards experience points for successfully completed missions.
- **Achievements:** Unlockable milestones based on learning progress.
- **Profile:** Displays learner progress and statistics.
- **Progress Persistence:** Saves mission completion data using browser LocalStorage.
- **Cross-Tab Synchronization:** Synchronizes validated progress changes between browser tabs.
- **Progress Recovery:** Validates stored progress and handles certain malformed or stale states.

## 4. Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| Vite 8 | Development server and production build |
| React Router 7 | Client-side navigation |
| Tailwind CSS 4 | Styling and responsive UI |
| Lucide React | Interface icons |
| JavaScript (ES Modules) | Application logic |
| Vitest | Automated testing |
| React Testing Library | Component and integration testing |
| Vercel | Production hosting |
| Git and GitHub | Version control and source management |

## 5. Application Architecture

CyberQuest follows a modular frontend architecture.

```text
CyberQuest/
|
|-- public/
|
|-- src/
|   |
|   |-- components/
|   |   |-- Navbar
|   |   |-- Sidebar
|   |
|   |-- pages/
|   |   |-- Dashboard
|   |   |-- Missions
|   |   |-- MissionDetails
|   |   |-- Profile
|   |   |-- Achievements
|   |
|   |-- data/
|   |   |-- missions.js
|   |   |-- achievements.js
|   |
|   |-- engine/
|   |   |-- progress.js
|   |   |-- scoring.js
|   |   |-- validator.js
|   |
|   |-- hooks/
|   |   |-- useProgress.js
|   |
|   |-- missions/
|   |   |-- phishing.js
|   |   |-- logAnalysis.js
|   |
|   |-- App.jsx
|   |-- main.jsx
|   |-- index.css
|
|-- tests/
|
|-- index.html
|-- package.json
|-- vite.config.js
|-- vercel.json
|-- README.md
```

## 6. Architecture and Data Flow

The application separates its user interface, mission definitions, assessment logic and progress management.

### User Interface Layer

React components and pages display the dashboard, missions, assessments, profile and achievements.

React Router handles navigation between application routes.

### Mission Layer

The mission catalogue defines mission identifiers, descriptions, objectives, difficulty levels and XP rewards.

Interactive challenges provide the assessment experience.

### Validation and Scoring Layer

The validation engine evaluates submitted answers and determines whether challenge requirements have been satisfied.

The scoring engine calculates XP, player levels and mission statistics.

### Progress Management Layer

The `useProgress` hook coordinates progress state and persistence.

The progress engine handles:

- Loading saved progress.
- Validating stored data.
- Completing missions.
- Awarding XP through mission completion records.
- Merging progress updates.
- Synchronizing browser tabs.
- Recovering certain inconsistent storage states.
- Handling explicit progress resets.

### Data Flow

```text
User Interaction
       |
       v
React Pages and Components
       |
       v
Mission Assessment
       |
       v
Validation Engine
       |
       v
Progress Management Hook
       |
       v
Progress Engine
       |
       v
Browser LocalStorage
       |
       v
Dashboard / Profile / Achievements
```

## 7. XP and Level System

CyberQuest currently includes three missions.

| Mission | Difficulty | XP Reward |
|---|---|---:|
| Password Security | Easy | 100 XP |
| Phishing Detection | Medium | 150 XP |
| Log Analysis | Hard | 250 XP |

The level system uses a threshold of 300 XP per level.

Player statistics are calculated from completed mission records and the mission catalogue.

XP is awarded through successful mission completion, rather than arbitrary dashboard values.

## 8. Installation and Execution

### Prerequisites

- Node.js
- npm
- Git

### Clone the Repository

```bash
git clone https://github.com/Uchihaobito15/CyberQuest.git

cd CyberQuest
```

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

Open the local URL displayed by Vite.

### Run Automated Tests

```bash
npm test
```

### Create Production Build

```bash
npm run build
```

### Preview Production Build Locally

```bash
npm run preview
```

## 9. Application Routes

| Route | Description |
|---|---|
| `/` | Dashboard |
| `/missions` | Mission catalogue |
| `/missions/:missionId` | Mission details and challenges |
| `/profile` | Learner profile |
| `/achievements` | Achievement collection |

Unknown routes redirect to the dashboard.

## 10. Deployment

CyberQuest is deployed using Vercel and connected to the GitHub repository.

**Production URL:** https://cyber-quest-fawn.vercel.app

### Deployment Configuration

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`
- Production branch: `main`

The `vercel.json` configuration rewrites application routes to `index.html`, allowing React Router to handle direct navigation and page refreshes.

## 11. Testing and Quality Assurance

The project includes automated tests covering:

- Progress engine operations.
- Progress validation and recovery.
- XP calculation and scoring.
- Password challenge validation.
- Phishing challenge validation.
- Log analysis validation.
- React component rendering.
- Mission interactions.
- Progress integration.
- Cross-tab progress synchronization.
- Progress reset integrity.

**Last recorded verification:**

- 138 automated tests passed.
- 14 test files passed.
- Production build successful.

Production browser testing also verified direct routes, mission completion, cross-tab synchronization and refresh persistence.

These results describe the recorded verification run and may change as the project evolves.

## 12. Security Limitations

CyberQuest is an educational frontend application, not a production authentication or security enforcement system.

### LocalStorage Limitations

Progress is stored in the user's browser through LocalStorage.

Consequently:

- Users can inspect and modify stored values.
- Browser data can be deleted.
- Progress is not automatically synchronized across different devices.
- LocalStorage does not provide transactional guarantees for simultaneous multi-tab writes.
- Client-side validation is not authoritative server-side verification.

The progress validation and recovery mechanisms improve application integrity but do not make browser storage tamper-proof.

### No Server-Side Authority

The current application does not provide a backend database or server-authoritative mission completion system.

It should not be used to issue trusted certifications, enforce identities or establish independently verified cybersecurity competency.

## 13. Future Scope

Potential future improvements include:

- Backend integration and database-backed progress.
- Secure user authentication.
- Cloud synchronization across devices.
- Server-side assessment validation.
- Additional cybersecurity missions.
- Advanced incident response scenarios.
- Leaderboards and multiplayer challenges.
- More detailed learning analytics.
- Instructor and administrator dashboards.

These are proposed extensions, not currently implemented features.

## 14. Project Objective

CyberQuest aims to make cybersecurity education more interactive, accessible and engaging by combining practical challenges with gamified learning and measurable progress.

**Learn. Defend. Conquer.**

---

Developed as a team hackathon project.
