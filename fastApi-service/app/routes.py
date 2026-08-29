import json
from typing import Annotated, Any

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from .config import SETTINGS
from .schemas import ChatRequest
from .services.chat_service import create_chat_response, create_chat_stream
from .services.inference_service import health_payload, predict_image
from .state import STATE

router = APIRouter()


def _parse_history_param(raw: str) -> list[dict[str, str]]:
    """Parse the JSON-encoded chat_history query param used by /chat/stream.

    GET requests can't carry a JSON body, so the caller (Node backend)
    sends the same [{sender, text}, ...] shape as a JSON string query
    param instead.
    """
    if not raw:
        return []
    try:
        parsed = json.loads(raw)
    except (TypeError, ValueError):
        raise HTTPException(status_code=400, detail="chat_history must be valid JSON")

    if not isinstance(parsed, list):
        raise HTTPException(status_code=400, detail="chat_history must be a JSON array")

    turns: list[dict[str, str]] = []
    for item in parsed:
        if isinstance(item, dict) and "text" in item:
            turns.append({"sender": str(item.get("sender", "user")), "text": str(item["text"])})
    return turns


@router.api_route("/", methods=["GET", "HEAD"])
def root() -> dict[str, str]:
    return {
        "status": "ok",
        "message": "Plant Disease Inference API is running",
        "health": "/health",
        "docs": "/docs",
    }


@router.get("/health")
def health() -> dict[str, Any]:
    return health_payload(SETTINGS, STATE)


@router.post(
    "/predict",
    responses={
        400: {"description": "Only image uploads are supported"},
        413: {"description": "Uploaded file is too large"},
        500: {"description": "Inference failed"},
        503: {"description": "Model is not loaded"},
    },
)
async def predict(file: Annotated[UploadFile, File(...)]) -> dict[str, Any]:
    content = await file.read()
    return predict_image(file.content_type, content, SETTINGS, STATE)


@router.post("/chat")
async def chat(request: ChatRequest) -> dict[str, Any]:
    history = [turn.model_dump() for turn in request.chat_history]
    return create_chat_response(
        request.user_message,
        request.detected_disease,
        request.session_id,
        request.language,
        history,
    )


@router.get(
    "/chat/stream",
    responses={
        400: {"description": "user_message is required"},
    },
)
async def chat_stream(
    user_message: str,
    detected_disease: str | None = None,
    session_id: str | None = None,
    language: str = "English",
    chat_history: str = "[]",
) -> StreamingResponse:
    history = _parse_history_param(chat_history)
    return create_chat_stream(user_message, detected_disease, session_id, language, history)
