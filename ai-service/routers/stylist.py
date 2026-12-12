from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional, Dict, Any

router = APIRouter(prefix="/v1/stylist", tags=["AI Fashion Stylist Agent"])

class StylistChatRequest(BaseModel):
    message: str
    user_name: Optional[str] = "Client"
    style_profile: Optional[Dict[str, Any]] = None
    wardrobe: Optional[List[Dict[str, Any]]] = []
    occasion: Optional[str] = None

class OutfitRec(BaseModel):
    title: str
    description: str
    imageUrl: str
    config: Dict[str, Any]

class StylistChatResponse(BaseModel):
    reply: str
    suggested_actions: List[str]
    outfit_recommendations: Optional[List[OutfitRec]] = []

@router.post("/consult", response_model=StylistChatResponse)
async def consult_stylist(payload: StylistChatRequest):
    return StylistChatResponse(
        reply=f"Welcome {payload.user_name or 'Client'}. Based on your wardrobe and minimalist luxury preference, I recommend a bias-cut column silhouette or structured tuxedo lapels.",
        suggested_actions=["SHOW LOOKS", "CREATE OUTFIT", "TRY ON"],
        outfit_recommendations=[
            OutfitRec(
                title="Minimalist Ivory Silk Column Gown",
                description="Integrated cape drape with sculpted bias lines.",
                imageUrl="/assets/concept1.jpg",
                config={"garment": "gown", "fabric": "silk", "color": "#F9F6F0"}
            )
        ]
    )
