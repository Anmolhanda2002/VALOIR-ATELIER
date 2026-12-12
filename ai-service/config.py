import os
from pydantic import BaseModel

class Settings(BaseModel):
    app_name: str = "VALOIR ATELIER AI Microservice"
    version: str = "1.0.0"
    port: int = int(os.getenv("AI_SERVICE_PORT", "8000"))
    host: str = os.getenv("AI_SERVICE_HOST", "0.0.0.0")
    
    # Model Configurations
    sdxl_model_id: str = os.getenv("SDXL_MODEL_ID", "stabilityai/stable-diffusion-xl-base-1.0")
    vton_model_id: str = os.getenv("VTON_MODEL_ID", "yisol/IDM-VTON")
    nvidia_nim_endpoint: str = os.getenv("NVIDIA_NIM_ENDPOINT", "https://integrate.api.nvidia.com/v1/genai/fashion-nim")
    nvidia_api_key: str = os.getenv("NVIDIA_API_KEY", "")
    
    # Compute Target
    device: str = os.getenv("TORCH_DEVICE", "cuda" if os.getenv("USE_CUDA") == "1" else "cpu")

settings = Settings()
