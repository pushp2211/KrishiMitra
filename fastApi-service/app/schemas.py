from pydantic import BaseModel


class ChatHistoryTurn(BaseModel):
    """One prior turn, supplied by the caller (Node backend).

    `sender` is either "user" or "bot" to match the Node/Mongo message
    shape, so the caller can forward its stored history unmodified.
    """

    sender: str
    text: str


class ChatRequest(BaseModel):
    user_message: str
    detected_disease: str | None = None
    session_id: str | None = None
    language: str = "English"
    # Caller-supplied conversation context. FastAPI does not store or
    # remember this between requests - it is used only to build the
    # prompt for this single call.
    chat_history: list[ChatHistoryTurn] = []
