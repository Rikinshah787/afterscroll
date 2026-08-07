"""EverOS memory layer helpers for agent recall / persist / flush."""

from __future__ import annotations

import os
from typing import Any

from dotenv import load_dotenv

try:
    from everos_cloud import EverOS
except ModuleNotFoundError as exc:
    EverOS = Any
    _EVEROS_IMPORT_ERROR: ModuleNotFoundError | None = exc
else:
    _EVEROS_IMPORT_ERROR = None

load_dotenv()

DEFAULT_APP_ID = "default"
DEFAULT_PROJECT_ID = "default"


def get_client(api_key: str | None = None) -> Any:
    if _EVEROS_IMPORT_ERROR is not None:
        raise RuntimeError(
            "EverOS SDK is unavailable. Install the `everos-cloud` dependency."
        ) from _EVEROS_IMPORT_ERROR
    key = api_key or os.getenv("EVEROS_API_KEY")
    if not key:
        raise RuntimeError("EVEROS_API_KEY is not set")
    return EverOS(api_key=key)


def recall(
    client: EverOS,
    query: str,
    *,
    user_id: str,
    top_k: int = 5,
    method: str = "hybrid",
    include_profile: bool = True,
    session_id: str | None = None,
    app_id: str = DEFAULT_APP_ID,
    project_id: str = DEFAULT_PROJECT_ID,
) -> Any:
    """Search memory for context to inject into the next LLM turn."""
    filters = {"session_id": session_id} if session_id else None
    return client.search(
        query,
        user_id=user_id,
        method=method,
        top_k=top_k,
        include_profile=include_profile,
        filters=filters,
        app_id=app_id,
        project_id=project_id,
    )


def persist_turn(
    client: EverOS,
    *,
    session_id: str,
    user_id: str,
    user_message: str,
    assistant_message: str,
    async_mode: bool | None = None,
    app_id: str = DEFAULT_APP_ID,
    project_id: str = DEFAULT_PROJECT_ID,
) -> Any:
    """Store both sides of a chat turn under consistent sender_ids."""
    return client.add(
        session_id=session_id,
        messages=[
            {"sender_id": user_id, "role": "user", "content": user_message},
            {
                "sender_id": "assistant",
                "role": "assistant",
                "content": assistant_message,
            },
        ],
        async_mode=async_mode,
        app_id=app_id,
        project_id=project_id,
    )


def persist_messages(
    client: EverOS,
    *,
    session_id: str,
    messages: list[dict[str, Any]],
    async_mode: bool | None = None,
    app_id: str = DEFAULT_APP_ID,
    project_id: str = DEFAULT_PROJECT_ID,
) -> Any:
    """Store an arbitrary message batch (chat or agent mode)."""
    return client.add(
        session_id=session_id,
        messages=messages,
        async_mode=async_mode,
        app_id=app_id,
        project_id=project_id,
    )


def flush_session(
    client: EverOS,
    session_id: str,
    *,
    app_id: str = DEFAULT_APP_ID,
    project_id: str = DEFAULT_PROJECT_ID,
) -> Any:
    """Force extraction so the latest turn becomes searchable immediately."""
    return client.flush(session_id, app_id=app_id, project_id=project_id)


def context_block(search_result: Any) -> str:
    """Flatten episode narratives (+ profile) into prompt-ready text."""
    parts: list[str] = []
    for episode in getattr(search_result, "episodes", None) or []:
        text = getattr(episode, "episode", None) or getattr(episode, "summary", None)
        if text:
            parts.append(str(text))
    for profile in getattr(search_result, "profiles", None) or []:
        data = getattr(profile, "profile_data", None)
        if data:
            parts.append(f"Profile: {data}")
    # Unprocessed buffer (useful right after sync before extraction completes)
    for msg in getattr(search_result, "unprocessed_messages", None) or []:
        content = getattr(msg, "content", None)
        if content:
            parts.append(str(content))
    return "\n".join(parts)


def store_compact_memory(
    *,
    user_id: str,
    bookmark_id: str,
    memory_text: str,
    app_id: str = DEFAULT_APP_ID,
    project_id: str = DEFAULT_PROJECT_ID,
) -> str:
    """Persist one compact memory and flush so it becomes searchable."""
    session_id = f"bookmark_{bookmark_id}"
    with get_client() as client:
        client.add(
            session_id=session_id,
            messages=[
                {
                    "sender_id": user_id,
                    "role": "user",
                    "content": memory_text,
                },
                {
                    "sender_id": "assistant",
                    "role": "assistant",
                    "content": f"Remembered compact AfterScroll memory for {bookmark_id}.",
                },
            ],
            async_mode=False,
            app_id=app_id,
            project_id=project_id,
        )
        client.flush(session_id, app_id=app_id, project_id=project_id)
    return session_id
