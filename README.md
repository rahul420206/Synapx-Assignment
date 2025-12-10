# AutoClaim AI Agent

### Autonomous FNOL (First Notice of Loss) Extraction & Routing System

AutoClaim AI Agent is a lightweight, intelligent claims-processing tool
designed to:

- Extract key information from FNOL documents\
- Validate mandatory fields\
- Detect missing or inconsistent values\
- Classify and route claims automatically\
- Provide human-readable reasoning for routing decisions

It supports **raw text, PDF uploads, and .txt files**, enabling quick
ingestion of claim data.

---

## 🚀 Features

✔ Upload FNOL documents in PDF/TXT formats\
✔ Extract claim information using an LLM (Gemini)\
✔ Automatic classification (Fast-track, Manual Review, Special Handling,
etc.)\
✔ Validation of mandatory fields\
✔ Clean, minimal UI designed for enterprise/internal tools\
✔ Analysis dashboard with policy, incident, and party information\
✔ Error handling and file/text fallback

---

## 📁 Project Structure

    src/
     ├── components/
     │     ├── Header.tsx
     │     ├── ClaimInput.tsx
     │     └── AnalysisDashboard.tsx
     ├── services/
     │     └── geminiService.ts
     ├── types/
     │     └── types.ts
     ├── App.tsx
     ├── index.tsx
     └── styles/
           └── global.css

---

# 🧠 Approach

## 1. Input Handling

The agent accepts either: - Raw text typed by the user, or\

- A file (PDF/TXT) uploaded by the user

Both are normalized into a unified input object before analysis.

---

## 2. Pre-processing

For PDFs: - The file is converted to text\

- Text is cleaned (removed extra breaks/spaces)

For raw text: - Used as-is

---

## 3. Document Interpretation (LLM Processing)

`processClaimDocument()` sends the input FNOL content to an AI model
using a structured system prompt requiring:

- Policy number\
- Incident date\
- Location\
- Vehicle details\
- Involved parties\
- Damage estimate\
- Routing recommendation\
- Explanation paragraph

Model response is forced into JSON and validated before rendering.

---

## 4. Agent Decision Logic

Routing logic examples:

- **Fast‑Track:**\
  If _all mandatory fields are present_ AND _estimated damage \<
  \$25,000_

Otherwise → Assigned to one of:\

- Manual Review\
- Missing Information\
- High‑Value Claim\
- Special Investigation\
- Inconsistency Detected

---

## 5. UI Layout

### Left Panel (Input Section)

- Free‑text FNOL entry\
- PDF/TXT file upload\
- Process button\
- Reset button\
- Error display

### Right Panel (Analysis Dashboard)

- Recommended Action\
- Reasoning\
- Extracted policy/incident info\
- Validation results\
- Involved parties

---

# ⚙️ How to Run the Project

## 1. Clone Repository

```bash
git clone https://github.com/your-repo/auto-claim-agent.git
cd auto-claim-agent
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Add API Key

Inside `src/services/geminiService.ts` ensure the API key is read from
environment:

    REACT_APP_GEMINI_API_KEY=your_key_here

Create a `.env` file:

    REACT_APP_GEMINI_API_KEY=your_api_key_here

Restart your server after editing environment variables.

---

## 4. Start Dev Server

```bash
npm start
```

Run at:

    http://localhost:3000

---

## 5. Build for Production

```bash
npm run build
```

Output goes to `/build`.

---

# 🧪 Testing

You can test by:

- Uploading sample FNOL PDFs\
- Typing FNOL text manually\
- Intentionally removing mandatory fields\
- Testing inconsistent values\
- Checking routing + reasoning correctness

---

# 🔒 Notes

- No sample FNOL text is preloaded\
- Text field starts empty\
- User must provide text or file\
- JSON parsing errors are caught safely\
- The system is modular and can integrate additional claim rules

---

# 📬 Credits

Developed by **Rahul Matta**\
AutoClaim AI Agent --- 2025
