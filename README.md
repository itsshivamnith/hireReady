# Project AI - System Design Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture Overview](#architecture-overview)
3. [Technology Stack](#technology-stack)
4. [System Components](#system-components)
5. [Microservices Architecture](#microservices-architecture)
6. [Data Flow](#data-flow)
7. [API Endpoints](#api-endpoints)
8. [Database Schema](#database-schema)
9. [Deployment Architecture](#deployment-architecture)
10. [Setup & Installation](#setup--installation)

---

## Project Overview

**Project AI** is a comprehensive AI-powered career development platform that combines multiple intelligent services to help users with:
- **Technical Interview Preparation**: AI-driven interview simulations with feedback
- **Resume Building & Scoring**: Intelligent resume creation and evaluation
- **Learning Roadmap Generation**: Personalized career development paths
- **Billing Management**: Flexible payment and credit system (Razorpay integration)
- **User Authentication**: Secure auth with Firebase

The platform is built as a scalable microservices architecture with a React frontend and Node.js backend services orchestrated through an API Gateway.

---

## Architecture Overview

### High-Level System Design

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React + Vite)                  │
│              Redux State Management | React Router           │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/REST
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Gateway (Port 6000)                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  CORS | Authentication Middleware | Request Routing  │   │
│  └──────────────────────────────────────────────────────┘   │
└────────┬─────────┬─────────┬─────────┬─────────┬────────────┘
         │         │         │         │         │
         ▼         ▼         ▼         ▼         ▼
    ┌────────┐┌────────┐┌────────┐┌────────┐┌────────┐
    │  Auth  ││Resume  ││Interview││Roadmap ││Billing │
    │Service ││Service ││Service  ││Service ││Service │
    │(6001)  ││(6002)  ││(6003)   ││(6004)  ││(6005)  │
    └────────┘└────────┘└────────┘└────────┘└────────┘
         │         │         │         │         │
         └─────────┴─────────┴─────────┴─────────┘
                   │
                   ▼
    ┌────────────────────────────────┐
    │   Shared Resources             │
    │ ┌──────────────┐  ┌──────────┐ │
    │ │   MongoDB    │  │  Redis   │ │
    │ │   (Mongoose) │  │(Caching) │ │
    │ └──────────────┘  └──────────┘ │
    └────────────────────────────────┘
         │                  │
         ▼                  ▼
    ┌──────────┐        ┌──────────┐
    │  Firebase│        │ Razorpay │
    │  (Auth)  │        │(Payments)│
    └──────────┘        └──────────┘
```

### Architectural Pattern: Microservices

- **Service Independence**: Each service is independently deployable and scalable
- **API Gateway Pattern**: Single entry point for all client requests
- **Database per Service**: Each microservice has its own MongoDB database
- **Async Communication**: Redis for caching and inter-service communication
- **Container Orchestration**: Docker & Docker Compose for deployment

---

## Technology Stack

### Frontend
- **Framework**: React 19.2.7 with Vite (build tool)
- **State Management**: Redux Toolkit 2.12.0
- **Routing**: React Router v7.18.1
- **Styling**: Tailwind CSS 4.3.3
- **UI Components**: React Icons, React Circular Progress Bar
- **Data Visualization**: Recharts 3.10.0
- **Code Editor**: Monaco Editor for inline code editing
- **Authentication**: Firebase Client SDK
- **HTTP Client**: Axios 1.18.1
- **Animation**: Motion.js 12.42.2
- **Document Export**: React-to-Print

### Backend
- **Runtime**: Node.js with ES Modules
- **Framework**: Express.js
- **API Gateway**: express-http-proxy (request routing)
- **Authentication**: Firebase Admin SDK
- **Database**: MongoDB with Mongoose ODM
- **Caching**: Redis with ioredis
- **Payment Processing**: Razorpay API
- **AI/LLM**: LangChain (Groq OpenAI/GPT-OSS-120B)
- **Agentic Workflows**: LangGraph (state management for AI agents)
- **Security**: JWT, cookies, CORS
- **Monitoring**: Morgan (logging)

### DevOps & Infrastructure
- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **Environment Management**: dotenv
- **Process Management**: Node child_process

---

## System Components

### 1. **API Gateway Service** (Port 6000)
**Location**: `backend/gateway/`

**Responsibilities**:
- Request routing to appropriate microservices
- Authentication middleware enforcement
- CORS policy enforcement
- Cookie and session management
- User context passing to services

**Key Routes**:
```
GET    /                        → Health check
GET    /api/me                  → Current user profile (protected)
POST   /api/auth/*              → Auth service proxy
POST   /api/resume/*            → Resume service (protected)
POST   /api/interview/*         → Interview service (protected)
POST   /api/roadmap/*           → Roadmap service (protected)
POST   /api/billing/*           → Billing service (protected)
```

**Technology**:
- Express.js
- express-http-proxy for routing
- Custom middleware for authentication
- CORS and cookie parsing

---

### 2. **Auth Service** (Port 6001)
**Location**: `backend/services/auth/`

**Responsibilities**:
- User authentication with Firebase
- Login/Logout operations
- JWT token management
- User credit/coins system management
- Profile management

**Key Endpoints**:
```
POST   /login              → Firebase authentication
GET    /logout             → Clear session
POST   /add-coins          → Add credits to user account
POST   /use-coins          → Deduct credits for services
```

**Database Models**:
- **User Model**: User profile, email, Firebase UID, credits/coins
- Coin transactions history

**Dependencies**:
- Firebase Admin SDK
- MongoDB + Mongoose
- Express

---

### 3. **Interview Service** (Port 6003)
**Location**: `backend/services/interview/`

**Responsibilities**:
- Interview simulation and execution
- AI-driven question generation
- Answer evaluation and scoring
- Interview feedback generation
- Interview summary report creation

**AI Architecture**:
Uses **LangGraph** state machine with three AI agents:

1. **Interview Agent** (`agents/interview.agent.js`)
   - Generates interview questions
   - Evaluates technical answers
   - Provides real-time feedback

2. **Feedback Agent** (`agents/feedback.agent.js`)
   - Detailed answer analysis
   - Improvement suggestions
   - Performance metrics

3. **Summary Agent** (`agents/summary.agent.js`)
   - Overall performance summary
   - Strong areas identification
   - Weak areas for improvement

**State Machine Flow**:
```
START → [router decision] → 
  ├─ "start" → interviewAgent → END
  ├─ "feedback" → feedbackAgent → [feedbackRouter] →
  │     ├─ if completed → summaryAgent → END
  │     └─ else → END
  └─ default → END
```

**Key Endpoints**:
```
POST   /start              → Start new interview session
POST   /answer             → Submit answer for evaluation
GET    /:id                → Get interview details
GET    /feedback/:id       → Get interview feedback
GET    /summary/:id        → Get interview summary
```

**Database Models**:
- **Interview Model**: Interview sessions, questions, answers, scores
- **State Management**: Interview session state in Redis

**Dependencies**:
- LangChain (AI framework)
- LangGraph (state orchestration)
- Groq LLM (openai/gpt-oss-120b)
- MongoDB + Mongoose
- Express

**Interview Types Supported**:
- Technical interviews (general)
- HR interviews
- Role-specific interviews

---

### 4. **Resume Service** (Port 6002)
**Location**: `backend/services/resume/`

**Responsibilities**:
- Resume building and editing
- Resume file upload and storage
- Resume scoring and analysis
- Resume template management
- ATS optimization suggestions

**Key Endpoints**:
```
POST   /create             → Create new resume
PUT    /:id                → Update resume
GET    /:id                → Get resume details
POST   /score              → Score and analyze resume
DELETE /:id                → Delete resume
POST   /upload             → Upload resume file
GET    /all                → List all user resumes
```

**Database Models**:
- **Resume Model**: Resume structure, content, metadata
- **Resume Versions**: Maintain resume history

**File Storage**:
- Local uploads directory: `resume/uploads/`
- Supports PDF, DOCX format handling

---

### 5. **Roadmap Service** (Port 6004)
**Location**: `backend/services/roadmap/`

**Responsibilities**:
- Generate personalized learning roadmaps
- Create skill development paths
- Track progress on roadmap goals
- Recommend resources and courses
- Milestone tracking and completion

**Key Endpoints**:
```
POST   /generate           → Generate personalized roadmap
GET    /:id                → Get roadmap details
PUT    /:id                → Update roadmap progress
DELETE /:id                → Delete roadmap
POST   /milestone/:id      → Mark milestone complete
GET    /progress/:id       → Get progress tracking
```

**Database Models**:
- **Roadmap Model**: Skills, milestones, timeline
- **Progress Tracking**: User progress on each milestone

---

### 6. **Billing Service** (Port 6005)
**Location**: `backend/services/billing/`

**Responsibilities**:
- Payment processing with Razorpay
- Subscription management
- Invoice generation
- Transaction history tracking
- Credit package management

**Key Endpoints**:
```
POST   /create-order       → Create Razorpay payment order
POST   /verify-payment     → Verify payment completion
GET    /transactions/:id   → Get transaction history
POST   /subscribe          → Create subscription
DELETE /unsubscribe        → Cancel subscription
```

**Database Models**:
- **Billing Model**: Payment records, subscriptions, invoices

**Third-party Integration**:
- Razorpay Payment Gateway
- Webhook handling for payment events

---

### 7. **Redis Service** (Shared Infrastructure)
**Location**: `backend/shared/redis/`

**Purpose**:
- Session management
- Caching layer
- Interview session state
- Rate limiting
- Inter-service communication

**Key Operations**:
```
SET/GET          → Cache key-value pairs
EXPIRE           → Auto-expire cached data
LPUSH/RPUSH      → Queue operations for interviews
SUBSCRIBE/PUBLISH → Pub/Sub for real-time updates
```

---

## Data Flow

### User Authentication Flow
```
Client (Browser)
    ↓
Frontend (React + Firebase SDK)
    ↓ POST /login with Firebase token
API Gateway
    ↓
Auth Service
    ↓ Verify Firebase token
    ↓ Check/Create user in MongoDB
    ↓ Generate JWT
    └─ Return JWT + Set Secure Cookie
    
Subsequent Requests:
    ↓ Include JWT in Authorization header
    ↓ isAuth middleware validates JWT
    ↓ Allow/Deny access to services
```

### Interview Workflow
```
User starts interview from Frontend
    ↓
Frontend POST /api/interview/start
    ↓
API Gateway validates authentication
    ↓
Interview Service receives request
    ↓
Create Interview Session (MongoDB)
    ↓
Initialize LangGraph state machine
    ↓
Interview Agent generates first question
    ├─ Cache session in Redis
    ├─ Return question to Frontend
    
User submits answer
    ↓
Frontend POST /api/interview/answer
    ↓
Interview Service processes answer
    ├─ Call Feedback Agent
    ├─ Evaluate response
    ├─ Generate next question
    ├─ Store answer in MongoDB
    └─ Update Redis cache
    
Interview completion
    ↓
Summary Agent generates report
    ↓
Store final scores and feedback
    ↓
Return comprehensive report to Frontend
```

### Payment Processing Flow
```
User initiates payment from Frontend
    ↓
POST /api/billing/create-order
    ↓
Billing Service creates Razorpay order
    ├─ Store order in MongoDB
    └─ Return order ID to Frontend
    
Frontend opens Razorpay payment modal
    ↓
User completes payment
    ↓
Razorpay webhook POST /webhook
    ↓
Billing Service verifies payment signature
    ├─ Update transaction status
    ├─ Call Auth Service to add coins
    └─ Emit success event
    
Frontend verifies payment
    └─ Update Redux state with new credits
```

---

## API Endpoints

### Auth Service
```
POST   /login
       Request: { email, password, firebaseToken }
       Response: { token, user: { id, email, coins } }

GET    /logout
       Response: { message: "Logged out successfully" }

POST   /add-coins
       Request: { userId, amount }
       Response: { user: { id, coins } }

POST   /use-coins
       Request: { userId, amount, service }
       Response: { user: { id, coins }, transaction: {} }
```

### Interview Service
```
POST   /start
       Request: { type: "technical|hr|roleSpecific", difficulty: "easy|medium|hard" }
       Response: { interviewId, questions: [...], sessionId }

POST   /answer
       Request: { interviewId, questionId, answer }
       Response: { feedback, nextQuestion, score }

GET    /:id
       Response: { interview: {...}, questions: [...], answers: [...] }

POST   /feedback/:id
       Response: { feedback: {...}, score, suggestions: [...] }

POST   /summary/:id
       Response: { summary: {...}, report: {...}, metrics: {...} }
```

### Resume Service
```
POST   /create
       Request: { title, content, template }
       Response: { resumeId, resume: {...} }

GET    /:id
       Response: { resume: {...} }

PUT    /:id
       Request: { content: {...} }
       Response: { resume: {...} }

POST   /score
       Request: { resumeId }
       Response: { score, analysis: {...}, suggestions: [...] }

POST   /upload
       Request: FormData { file }
       Response: { resumeId, filename, path }
```

### Billing Service
```
POST   /create-order
       Request: { amount, package: "basic|pro|premium" }
       Response: { orderId, amount, currency }

POST   /verify-payment
       Request: { razorpay_payment_id, razorpay_order_id, signature }
       Response: { success, transaction: {...} }

GET    /transactions/:id
       Response: { transactions: [...] }
```

### Roadmap Service
```
POST   /generate
       Request: { skillLevel, goals, timeframe }
       Response: { roadmapId, roadmap: {...}, milestones: [...] }

GET    /:id
       Response: { roadmap: {...}, progress: {...} }

PUT    /:id
       Request: { milestone, status }
       Response: { roadmap: {...} }
```

---

## Database Schema

### MongoDB Collections

#### 1. Auth Service - Users
```javascript
{
  _id: ObjectId,
  email: String (unique),
  firebaseUid: String (unique),
  password: String (hashed, optional),
  displayName: String,
  profilePicture: String,
  coins: Number (default: 0),
  credits: Number,
  subscription: {
    type: String, // "free" | "pro" | "premium"
    startDate: Date,
    endDate: Date,
    autoRenew: Boolean
  },
  settings: {
    notifications: Boolean,
    emailDigest: Boolean
  },
  createdAt: Date,
  updatedAt: Date
}
```

#### 2. Interview Service - Interviews
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  type: String, // "technical" | "hr" | "roleSpecific"
  difficulty: String, // "easy" | "medium" | "hard"
  subject: String,
  duration: Number, // in minutes
  status: String, // "ongoing" | "completed" | "paused"
  questions: [
    {
      questionId: String,
      text: String,
      type: String, // "coding" | "behavioral" | "technical"
      topic: String,
      difficulty: String,
      timeLimit: Number, // seconds
      userAnswer: String,
      score: Number,
      feedback: String,
      flagged: Boolean
    }
  ],
  overallScore: Number,
  performanceMetrics: {
    accuracyRate: Number,
    avgResponseTime: Number,
    topicsStrength: [String],
    topicsWeakness: [String]
  },
  feedback: {
    strengths: [String],
    improvements: [String],
    suggestedTopics: [String]
  },
  summary: {
    overallPerformance: String,
    detailedAnalysis: String,
    actionItems: [String]
  },
  coinsUsed: Number,
  startedAt: Date,
  completedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

#### 3. Resume Service - Resumes
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  title: String,
  template: String, // "modern" | "classic" | "minimal"
  content: {
    personalInfo: {
      fullName: String,
      email: String,
      phone: String,
      location: String,
      summary: String
    },
    experience: [
      {
        company: String,
        position: String,
        duration: { start: Date, end: Date },
        description: String,
        skills: [String]
      }
    ],
    education: [
      {
        institution: String,
        degree: String,
        field: String,
        graduationYear: Number
      }
    ],
    skills: [String],
    certifications: [String],
    projects: [
      {
        name: String,
        description: String,
        link: String,
        technologies: [String]
      }
    ]
  },
  scores: {
    atsScore: Number,
    contentScore: Number,
    formatScore: Number,
    overallScore: Number,
    lastScoreddAt: Date,
    suggestions: [String]
  },
  versions: [
    {
      versionNumber: Number,
      content: Object,
      createdAt: Date
    }
  ],
  filePath: String, // for uploaded resumes
  fileType: String, // "pdf" | "docx" | "json"
  createdAt: Date,
  updatedAt: Date
}
```

#### 4. Billing Service - Transactions
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  razorpayOrderId: String (unique),
  razorpayPaymentId: String,
  amount: Number,
  currency: String,
  status: String, // "pending" | "completed" | "failed" | "refunded"
  package: String, // "basic" | "pro" | "premium"
  coinsAwarded: Number,
  description: String,
  paymentMethod: String,
  metadata: Object,
  createdAt: Date,
  completedAt: Date
}
```

#### 5. Roadmap Service - Roadmaps
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  title: String,
  goal: String,
  skillLevel: String, // "beginner" | "intermediate" | "advanced"
  estimatedDuration: Number, // in weeks
  milestones: [
    {
      title: String,
      description: String,
      resources: [String],
      skills: [String],
      estimatedHours: Number,
      completed: Boolean,
      completedAt: Date,
      dueDate: Date
    }
  ],
  progress: {
    milestonesCompleted: Number,
    totalMilestones: Number,
    percentageComplete: Number
  },
  createdAt: Date,
  updatedAt: Date
}
```

---

## Deployment Architecture

### Docker Setup

Each service is containerized with its own Dockerfile:

```dockerfile
# Example: Interview Service Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 6003
CMD ["npm", "start"]
```

### Docker Compose Orchestration

```yaml
version: '3.8'
services:
  redis:
    image: redis:latest
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  gateway:
    build: ./backend/gateway
    ports:
      - "6000:6000"
    depends_on:
      - redis
    environment:
      - FRONTEND_URL=http://localhost:5173
      - AUTH_SERVICE_URL=http://auth:6001
      - RESUME_SERVICE_URL=http://resume:6002
      - INTERVIEW_SERVICE_URL=http://interview:6003
      - ROADMAP_SERVICE_URL=http://roadmap:6004
      - BILLING_SERVICE_URL=http://billing:6005

  auth:
    build: ./backend/services/auth
    ports:
      - "6001:6001"
    depends_on:
      - redis
    environment:
      - MONGODB_URL=mongodb+srv://...
      - FIREBASE_PROJECT_ID=...

  interview:
    build: ./backend/services/interview
    ports:
      - "6003:6003"
    depends_on:
      - redis
    environment:
      - MONGODB_URL=mongodb+srv://...
      - GROQ_API_KEY=...

  # ... other services
```

### Environment Variables

Each service requires:

**Gateway**:
- `PORT=6000`
- `FRONTEND_URL=http://localhost:5173`
- `*_SERVICE_URL` for each backend service

**Auth Service**:
- `PORT=6001`
- `MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/dbname`
- `FIREBASE_PROJECT_ID`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_CLIENT_EMAIL`
- `JWT_SECRET=your_secret_key`
- `REDIS_URL=redis://redis:6379`

**Interview Service**:
- `PORT=6003`
- `MONGODB_URL`
- `GROQ_API_KEY=your_groq_api_key`
- `REDIS_URL`

**Billing Service**:
- `PORT=6005`
- `MONGODB_URL`
- `RAZORPAY_KEY_ID=your_razorpay_key`
- `RAZORPAY_KEY_SECRET=your_razorpay_secret`

**Resume Service**:
- `PORT=6002`
- `MONGODB_URL`
- `UPLOAD_DIR=./uploads`

---

## Setup & Installation

### Prerequisites
- Node.js (v18+)
- npm or yarn
- MongoDB Atlas account (or local MongoDB)
- Docker & Docker Compose
- Firebase project setup
- Razorpay account
- Groq API key

### Local Development Setup

1. **Clone Repository**
```bash
cd projectAI
```

2. **Install Dependencies**
```bash
# Install backend dependencies
cd backend/gateway && npm install
cd ../services/auth && npm install
cd ../services/interview && npm install
cd ../services/resume && npm install
cd ../services/roadmap && npm install
cd ../services/billing && npm install

# Install frontend dependencies
cd frontend && npm install
```

3. **Configure Environment Variables**
Create `.env` files in each service directory:

```bash
# backend/gateway/.env
PORT=6000
FRONTEND_URL=http://localhost:5173
AUTH_SERVICE_URL=http://localhost:6001
RESUME_SERVICE_URL=http://localhost:6002
INTERVIEW_SERVICE_URL=http://localhost:6003
ROADMAP_SERVICE_URL=http://localhost:6004
BILLING_SERVICE_URL=http://localhost:6005
```

4. **Start Redis**
```bash
docker-compose up redis -d
```

5. **Start Services**
```bash
# From root directory - starts all services
node start_all.js

# Or start individually:
cd backend/gateway && npm start
cd backend/services/auth && npm start
cd backend/services/interview && npm start
# etc...
```

6. **Start Frontend**
```bash
cd frontend
npm run dev
```

Access at `http://localhost:5173`

### Docker Production Deployment

```bash
# Build and run all services
docker-compose up --build

# Run in background
docker-compose up -d

# View logs
docker-compose logs -f [service_name]

# Stop services
docker-compose down
```

### API Testing

Use Postman or Insomnia with provided collection or test endpoints:

```bash
# Test Gateway
curl http://localhost:6000/

# Test Auth
curl -X POST http://localhost:6000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'

# Test Interview
curl http://localhost:6000/api/interview/start \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Key Design Decisions

1. **Microservices Architecture**: Independent scaling and deployment of services
2. **API Gateway Pattern**: Single entry point ensures security and routing consistency
3. **LangGraph State Machine**: Reliable, scalable AI workflow orchestration
4. **Redis Caching**: Improved performance for session management and inter-service communication
5. **Firebase Authentication**: Leverages established security infrastructure
6. **MongoDB**: Flexible schema for varied data structures across services
7. **Docker Containerization**: Ensures consistency across development and production
8. **Service-per-port**: Easy debugging and independent service development

---

## Scaling Considerations

### Horizontal Scaling
- Each microservice can be scaled independently
- Load balancers can distribute requests across multiple instances
- Redis acts as shared state for session management

### Vertical Scaling
- Increase Node.js process memory and CPU allocation
- Optimize database queries and indexing
- Implement connection pooling

### Caching Strategy
- Redis caching for frequently accessed data
- MongoDB aggregation pipelines for complex queries
- CDN for static frontend assets

---

## Security Best Practices

1. **Authentication**: JWT tokens stored in secure HTTP-only cookies
2. **Authorization**: Role-based access control via isAuth middleware
3. **CORS**: Restricted to frontend domain
4. **Rate Limiting**: Implement on gateway level
5. **Data Validation**: Input sanitization on all endpoints
6. **Environment Variables**: Sensitive data in .env files
7. **HTTPS**: Required in production

---

## Monitoring & Logging

- **Morgan Logger**: HTTP request logging on all services
- **Error Tracking**: Centralized error handling
- **Performance Metrics**: Response time monitoring
- **Database Metrics**: MongoDB query performance tracking

---

## Future Enhancements

- Real-time notifications via WebSockets
- Video interview simulation
- Advanced analytics dashboard
- Mobile application
- Internationalization (i18n)
- GraphQL API layer
- AI model fine-tuning for personalized interviews
- Blockchain integration for credentials

---

**Last Updated**: 2026-08-21
**Version**: 1.0.0
