from pydantic import BaseModel


class ModelInfo(BaseModel):
    name: str
    version: str
    task: str
    classes: list[str]
