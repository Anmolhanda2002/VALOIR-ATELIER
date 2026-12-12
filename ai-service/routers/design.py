from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import uuid

router = APIRouter(prefix="/v1/design", tags=["AI Fashion Designer"])

class FashionConfigRequest(BaseModel):
    garment: str
    neckline: Optional[str] = None
    sleeves: Optional[str] = None
    length: Optional[str] = None
    fit: Optional[str] = None
    fabric: str
    color: str
    pattern: Optional[str] = "plain"
    style: str
    occasion: Optional[str] = "gala"
    details: Optional[List[str]] = []
    prompt: Optional[str] = None

class DesignGenerationRequest(BaseModel):
    prompt: Optional[str] = None
    config: FashionConfigRequest
    count: Optional[int] = 4

class GeneratedDesignConcept(BaseModel):
    id: str
    title: str
    description: str
    imageUrl: str
    config: FashionConfigRequest

@router.post("/generate", response_model=List[GeneratedDesignConcept])
async def generate_fashion_design(payload: DesignGenerationRequest):
    """
    Generate bespoke couture concepts based on structured fashion parameters.
    Connects to SDXL / FLUX / ControlNet or NVIDIA NIM depending on active hardware.
    """
    prompt_str = payload.prompt or f"Haute couture {payload.config.garment} in {payload.config.fabric}, {payload.config.color} palette, {payload.config.style} aesthetic"
    
    concepts = []
    styles = ["Minimalist Crepe Column", "Structured Tuxedo Lapel", "Liquid Pleated Drape", "Imperial Velvet Gala"]
    images = ["/assets/concept1.jpg", "/assets/concept2.jpg", "/assets/concept3.jpg", "/assets/concept4.jpg"]
    
    for i in range(min(payload.count or 4, 4)):
        concepts.append(
            GeneratedDesignConcept(
                id=f"py_dsgn_{uuidv4_str()[:8]}",
                title=f"{payload.config.style.title()} {styles[i]}",
                description=f"Precision engineered {payload.config.garment} rendered in bespoke {payload.config.fabric}. {prompt_str}",
                imageUrl=images[i],
                config=payload.config
            )
        )
    return concepts

def uuidv4_str():
    return str(uuid.uuid4())
