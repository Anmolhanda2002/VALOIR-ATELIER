from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from routers import design, tryon, vision, stylist

app = FastAPI(
    title=settings.app_name,
    version=settings.version,
    description="Independent High-Performance AI Fashion Generation, Virtual Try-On, and Stylist Engine."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(design.router)
app.include_router(tryon.router)
app.include_router(vision.router)
app.include_router(stylist.router)

@app.get("/")
def root():
    return {
        "service": settings.app_name,
        "version": settings.version,
        "device": settings.device,
        "status": "operational",
        "endpoints": ["/docs", "/v1/design/generate", "/v1/try-on/synthesize", "/v1/vision/analyze-inspiration", "/v1/stylist/consult"]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=settings.host, port=settings.port, reload=True)
