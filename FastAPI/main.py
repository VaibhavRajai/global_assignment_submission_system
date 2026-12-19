# Zaroori libraries aur RAG engine import kar rahe hain
import os
from typing import Optional, List
from fastapi import FastAPI, HTTPException, status, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from rag_engine import RAGEngine

# .env file se environment variables load kar rahe hain
load_dotenv()

# Yahan FastAPI app initialize ho raha hai jo RAG aur document Q&A handle karega
app = FastAPI(
    title="GlobalAssign RAG & Document Q&A Microservice",
    description="Vector search using HuggingFace embeddings, ChromaDB storage, and Gemini AI context summarization.",
    version="1.0.0"
)

# CORS enable kar rahe hain taaki Next.js frontend aur Express backend bina issue ke API hit kar sakein
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Abhi dev mode ke liye sab origins allowed hain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# RAGEngine ka singleton instance rakhenge taaki baar-baar heavy model load na ho
_rag_engine_instance = None

def get_rag_engine() -> RAGEngine:
    # Pehli baar call hone par hi RAGEngine banega, uske baad wahi reuse hoga
    global _rag_engine_instance
    if _rag_engine_instance is None:
        print("[FastAPI] Initializing RAGEngine...")
        _rag_engine_instance = RAGEngine()
    return _rag_engine_instance


# Request aur Response validate karne ke liye Pydantic schemas
class IngestMongoTextRequest(BaseModel):
    doc_id: str = Field(..., description="Document or Submission ObjectId from MongoDB")
    text: Optional[str] = Field(None, description="Extracted text of document stored in MongoDB")
    file_url: Optional[str] = Field(None, description="S3 or HTTP file URL to download and extract text if text is empty")
    title: Optional[str] = Field(None, description="Optional document title or filename")


class RAGQueryRequest(BaseModel):
    doc_id: Optional[str] = Field(None, description="Document or Submission ObjectId from MongoDB")
    text: Optional[str] = Field(None, description="Extracted text from MongoDB if not already embedded")
    file_url: Optional[str] = Field(None, description="S3 / HTTP URL of the document file to extract text from if MongoDB text is empty")
    query: str = Field(..., description="Teacher's question or search query (e.g. 'is Java present in doc')")
    top_k: int = Field(5, description="Number of top matching chunks to retrieve from ChromaDB")


class RAGQueryResponse(BaseModel):
    status: str
    doc_id: Optional[str]
    query: str
    answer: str
    present: bool
    occurrences: int
    sources: List[str]


# Background worker jo chupchaap document ko vectorize karke ChromaDB mein daal dega
def process_bg_ingest(doc_id: str, text: Optional[str], file_url: Optional[str], title: Optional[str]):
    """
    Background worker task to extract text and pre-embed vector chunks in ChromaDB.
    """
    try:
        engine = get_rag_engine()
        # Agar document pehle se indexed hai toh dobara mehnat nahi karni
        if engine.is_document_indexed(doc_id):
            return

        # Agar MongoDB se valid text nahi mila toh S3/file URL se download karke nikalenge
        doc_text = text if text and "No text could be extracted" not in text else ""
        if not doc_text and file_url:
            doc_text = engine.download_and_extract_text(file_url)

        # Text mil gaya toh ChromaDB mein store kar do
        if doc_text:
            engine.ingest_mongo_text(doc_id=doc_id, text=doc_text, metadata={"title": title or ""})
    except Exception as e:
        print(f"[FastAPI] Background ingestion failed for {doc_id}: {e}")


# API Routes yahan se shuru hote hain
@app.get("/")
def read_root():
    # Basic service info dikhane ke liye root endpoint
    return {
        "service": "GlobalAssign RAG Microservice",
        "status": "online",
        "embeddings": "HuggingFace (all-MiniLM-L6-v2)",
        "vector_store": "ChromaDB",
        "llm": "Gemini AI"
    }


@app.get("/health")
def health_check():
    # Server zinda hai ya nahi check karne ke liye health endpoint
    return {"status": "healthy"}


@app.get("/api/v1/rag/status/{doc_id}")
def check_indexing_status(doc_id: str):
    # Check karta hai ki specific document ChromaDB mein index ho chuka hai ya nahi
    engine = get_rag_engine()
    is_indexed = engine.is_document_indexed(doc_id)
    return {
        "doc_id": doc_id,
        "is_indexed": is_indexed
    }


@app.post("/api/v1/rag/ingest")
def ingest_text_from_mongo(request: IngestMongoTextRequest, background_tasks: BackgroundTasks):
    # Document ko background mein index karne ke liye endpoint, taaki user ko wait na karna pade
    engine = get_rag_engine()
    if engine.is_document_indexed(request.doc_id):
        return {
            "status": "already_indexed",
            "doc_id": request.doc_id,
            "message": "Document is already pre-indexed in ChromaDB."
        }

    # Background task queue mein daal rahe hain
    background_tasks.add_task(
        process_bg_ingest,
        doc_id=request.doc_id,
        text=request.text,
        file_url=request.file_url,
        title=request.title
    )

    return {
        "status": "background_indexing_started",
        "doc_id": request.doc_id,
        "message": "Background vector indexing launched for instant Q&A retrieval."
    }


@app.post("/api/v1/rag/query", response_model=RAGQueryResponse)
def query_rag_microservice(request: RAGQueryRequest):
    # Teacher ke sawaal ka jawab dhoondhne wala main RAG query endpoint
    engine = get_rag_engine()
    res = engine.query_rag(
        doc_id=request.doc_id,
        text=request.text,
        file_url=request.file_url or "",
        query=request.query,
        top_k=request.top_k
    )

    # Agar query process karte waqt koi error aaya toh 400 Bad Request bhej do
    if res.get("status") == "error":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=res.get("message", "RAG Query processing failed")
        )

    return res


if __name__ == "__main__":
    # Local development mein direct run karne ke liye uvicorn server start kar rahe hain
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
