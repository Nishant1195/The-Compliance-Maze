# Mehta & Associates Compliance Co-pilot

**Mehta & Associates Compliance Co-pilot** is a premium statutory management system designed for professional CA firms. It bridges the gap between raw accounting data and complex legal requirements through automation and state-of-the-art AI.

![System Overview](https://img.shields.io/badge/Status-Production--Ready-emerald?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Stack-Next.js%2014%20|%20TypeScript%20|%20Tailwind%204-blue?style=for-the-badge)
![AI Powered](https://img.shields.io/badge/AI-Gemini%203%20Flash%20Preview-emerald?style=for-the-badge)
![Theme](https://img.shields.io/badge/Theme-White%20%26%20Green-emerald?style=for-the-badge)

## 🚀 Key Features

### 1. Compliance Dashboard
*   **Real-time Monitoring**: Instant visibility into total clients, upcoming deadlines, and overdue obligations.
*   **Client Directory**: Searchable database of 68 clients with automated compliance tagging (GST, PF, ESIC).
*   **Deadline Engine**: Dynamic calculation of due dates and urgency levels (Critical, Warning, OK).

### 2. Statutory Q&A Assistant
*   **Expert Advisory**: AI-powered assistant grounded in Indian compliance law.
*   **Mandatory Citations**: Every answer includes the specific Act, Section, and CBIC Circular reference.
*   **Accuracy Benchmark**: Automated performance report page to verify model precision against training data.

### 3. GSTR-3B Auto-Generator
*   **Raw Tally Parser**: Transforms messy, unformatted CSV exports directly from Tally into structured tax drafts.
*   **HSN Aggregation**: Automatically groups transactions by HSN code for precise tax liability calculation.
*   **AI Analysis**: Generates filing summaries and detects anomalies in IGST/CGST/SGST splits using **Gemini 3**.
*   **Export Ready**: Download draft summaries in JSON or CSV format.

### 4. Gmail Reminder System
*   **Automated Dispatch**: Identifies deadlines exactly 7 days or 1 day away.
*   **Premium Templates**: Branded HTML emails with interactive "Share Documents" CTAs.
*   **Secure Delivery**: Throttled sequential dispatch to ensure high deliverability via Gmail SMTP.

## 🛠️ Technology Stack
*   **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS 4.
*   **AI**: Google Gemini 3 Flash Preview (Experimental reasoning).
*   **Data**: PapaParse (CSV processing), Mongoose (MongoDB Atlas connection).
*   **Communications**: Nodemailer (Gmail SMTP integration).

## 📦 Getting Started

### Prerequisites
*   Node.js 20+
*   MongoDB Atlas URI
*   Google Gemini API Key
*   Gmail App Password

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/Nishant1195/The-Compliance-Maze.git
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables in `.env.local`:
   ```env
   GEMINI_API_KEY=...
   MONGODB_URI=...
   GMAIL_USER=...
   GMAIL_APP_PASSWORD=...
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## 📈 System Architecture
The system follows a clean **Separation of Concerns** architecture:
*   `/lib`: Core business logic (Parser, Mailer, AI Client).
*   `/app/api`: Server-side REST endpoints.
*   `/components`: Modular, reusable UI components.
*   `/data`: Statutory datasets and circular indices.

---
Developed for **Mehta & Associates** — Professional Statutory Advisory.
