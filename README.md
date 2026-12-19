# GlobalAssign | Global Assignment Submission System

## 📖 About Project
**GlobalAssign** is a modern, enterprise-grade academic management platform designed for **Educators/Teachers** and **Students**. Built with Next.js 16, Express.js, FastAPI, MongoDB, Docker-based Redis, ChromaDB, and AWS S3, GlobalAssign simplifies assignment workflows:
- **Teachers** can draft assignments with 6-digit class codes, track turn-ins in real-time, edit assignment details, and inspect submissions using an **interactive RAG-powered AI grading chatbot & document viewer split view**.
- **Students** can enroll using 6-digit codes, upload files safely to AWS S3, track submission deadlines with remaining time badges, and receive cryptographically verified turn-in receipts with non-blocking background OCR, PDF text extraction, and vector embedding indexing via ChromaDB & FastAPI.

---

## 🌟 Key Features

### 👩‍🏫 Educator & Teacher Suite
* **6-Digit Class Code Generation**: Draft assignments with title, due date, description, and total marks. Automatically generates a unique 6-digit class code (e.g. `801372`).
* **Real-Time Search & Dashboard**: Search assignments live by Title or 6-Digit Class Code.
* **Inline Assignment Editing**: Edit assignment titles, deadlines, and descriptions directly from the dashboard.
* **AWS S3 Pre-Signed Viewing**: Secure, time-limited S3 pre-signed URLs to view or download student files safely.
* **Dual-View Submission Inspection**:
  * **Assignment Overview Mode**: View overall submission statistics, class code, and searchable student turn-in list.
  * **Student Inspection Mode (Split View)**:
    * **Left Side**: **RAG & ChromaDB AI Grading Chatbot Assistant** powered by FastAPI microservices for vector search, context retrieval, grade suggestions, and one-click remark buttons (`Pass`, `Fail`, `Checked`).
    * **Right Side**: High-resolution **Document Viewer** embedding the student's submission file directly from AWS S3.

### 🎓 Student Safe Upload Vault
* **Instant 6-Digit Code Enrollment**: Enter your teacher's 6-digit class code to join the assignment instantly with `● Joined` status.
* **Device File Selection**: Choose `.pdf`, `.docx`, `.png`, `.jpg`, `.jpeg`, `.zip`, or `.txt` files up to 25MB.
* **AWS S3 Direct Upload**: Upload binary buffers securely to AWS S3 storage.
* **FastAPI & RAG Document Extraction Pipeline**: Non-blocking background tasks process documents via FastAPI microservices, extracting text with `pdf-parse` & `tesseract.js` OCR and storing embeddings in ChromaDB without delaying upload response.
* **Live Status & Remaining Time Badges**: Track progress from `● Joined` to `✓ Uploaded` to `★ Graded`, complete with live remaining time countdown badges (e.g. `12 days remaining` or `Overdue`).
* **Submission Management**: Delete/remove uploaded submissions with one click, reverting status back to `Joined`.
* **Cryptographic Turn-in Proof**: Generates SHA-256 file checksums and millisecond-accurate timestamps for indisputable submission receipts.

---

## 🏗️ Project Architecture

```
GlobalAssign/
├── Frontend/                  # Next.js 16 (React 19, Tailwind CSS v4, Lucide Icons)
│   └── src/app/submission/[id]/page.js   # Teacher split-view inspector & document viewer
├── Server/                    # Node.js + Express.js + MongoDB + Redis + AWS S3 + OCR
├── FastAPI/                   # Python FastAPI RAG Microservice
│   ├── main.py                # FastAPI routes (/api/v1/rag/ingest, /api/v1/rag/query, /health)
│   ├── rag_engine.py          # ChromaDB + all-MiniLM-L6-v2 + Gemini AI / local fallback
│   ├── requirements.txt
│   └── Dockerfile
├── docker-compose.yml         # MongoDB, Redis & FastAPI services
├── README.md
└── .gitignore
```

---

## 🛠️ Tech Stack

| Component | Technology |
| :--- | :--- |
| **Frontend Framework** | Next.js 16, React 19 |
| **Styling & Icons** | TailwindCSS v4, Lucide React Icons |
| **Backend Server** | Node.js, Express.js (`Server/`) |
| **Microservice** | FastAPI (`FastAPI/`) |
| **Databases & Cache** | MongoDB (Mongoose ODM), Docker-based Redis |
| **Vector Store & RAG Engine** | ChromaDB (`all-MiniLM-L6-v2`), Gemini AI |
| **Cloud Storage** | AWS S3 v3 (`@aws-sdk/client-s3` + presigner) |
| **Security & Auth** | JWT (Access & Refresh Tokens), Bcrypt password hashing |
| **AI & Document Parsing** | ChromaDB embeddings, `pdf-parse`, `pdfplumber`, `PyPDF2`, `tesseract.js` OCR |

---

## 🚀 Quick Start

### 1. Infrastructure (MongoDB, Redis, FastAPI)
```bash
cp FastAPI/.env.example FastAPI/.env
cp Server/.env.example Server/.env
cp Frontend/.env.example Frontend/.env.local
docker compose up -d
```

### 2. Local Development (Manual)
* **FastAPI:**
  ```bash
  cd FastAPI
  pip install -r requirements.txt
  uvicorn main:app --host 0.0.0.0 --port 8000 --reload
  ```
* **Express Server:**
  ```bash
  cd Server
  npm install
  npm run dev
  ```
* **Next.js Frontend:**
  ```bash
  cd Frontend
  npm install
  npm run dev
  ```

---

## 📊 Retrieval Technique Benchmark Results

Evaluated on an 8-chunk academic submission corpus across 7 queries (2 semantic, 2 exact-keyword, 3 hybrid) at `K = 3` using **ChromaDB + `all-MiniLM-L6-v2`** (Dense), **BM25** (Sparse), and **Reciprocal Rank Fusion** (`k_rrf = 60`, Hybrid RRF):

| Technique | Recall@3 | Precision@3 | MRR | NDCG@3 | Avg Latency |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Dense (`all-MiniLM-L6-v2` + ChromaDB)** | `1.0000` | `0.4286` | `1.0000` | `1.0000` | `21.66 ms` |
| **Sparse (BM25)** | `0.9286` | `0.7143` | `0.8333` | `0.8482` | `0.07 ms` |
| **Hybrid RRF (`k_rrf = 60`)** | `1.0000` | `0.4286` | `1.0000` | `1.0000` | `18.98 ms` |

* **Mean Jaccard Overlap (Dense vs. Sparse):** `0.3667` — Dense and Sparse retrieve complementary chunks (~37% overlap).
* **Takeaway:**
  * **Sparse (BM25)** is fastest (`0.07 ms`) and achieves the highest `Precision@3` (`0.7143`) on exact-keyword queries, but misses purely semantic phrasing (`Recall@3 = 0.9286`, `MRR = 0.8333`).
  * **Dense** and **Hybrid RRF** both achieve `1.0000` `Recall@3`, `MRR`, and `NDCG@3` across all query types, with **Hybrid RRF** combining semantic recall and exact-term ranking without requiring score calibration.
