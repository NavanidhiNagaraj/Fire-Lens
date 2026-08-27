from typing import Optional, Any
from pydantic import BaseModel

class APIResponse(BaseModel):
    success: bool = True
    message: str = "Operation successful"
    data: Optional[Any] = None
