"""SSE Streaming Routes for Query Optimizer

Provides Server-Sent Events endpoints for real-time agent progress visibility.
"""
import asyncio
import json
import logging
import uuid
from dataclasses import asdict, dataclass, field
from typing import Optional

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from ..config import SUPPORTED_MODELS, get_llm_credentials
from ..llm.client import LLMClient
from ..data.loader import get_query
from ..data import snowflake_connector
from ..agents.advisor import run_advisor_agent_async
from ..agents.optimizer import run_optimizer_agent_async
from ..agents.snowflake_context import fetch_snowflake_context
from ..agents.query_runner import build_comparison

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/stream", tags=["SSE Streaming"])

# ── In-memory job store (use Redis in production) ────────────────────────────
_jobs: dict[str, dict] = {}


def _make_event(event: str, data: dict, job_id: Optional[str] = None) -> str:
    """Format a Server-Sent Event string."""
    lines = [f"event: {event}"]
    if job_id:
        lines.append(f"id: {job_id}")
    lines.append(f"data: {json.dumps(data)}")
    return "\n".join(lines) + "\n\n"


class StreamAnalyzeRequest(BaseModel):
    query_id: str
    model: str
    strategy: str = ""


class StreamOptimizeRequest(BaseModel):
    query_id: str
    model: str
    selected_suggestions: list[str]
    strategy: str = ""
    resolved_flags: list[dict] = []


class StreamCustomAnalyzeRequest(BaseModel):
    query_text: str
    credits: float = 0.0
    model: str
    strategy: str = ""


class StreamCustomOptimizeRequest(BaseModel):
    query_text: str
    credits: float = 0.0
    model: str
    selected_suggestions: list[str]
    strategy: str = ""
    resolved_flags: list[dict] = []


class StreamExecuteRequest(BaseModel):
    original_query: str
    optimized_query: str


# ── Helper: emit agent progress ──────────────────────────────────────────────

async def _emit(
    queue: asyncio.Queue,
    event: str,
    data: dict,
    job_id: str,
) -> None:
    await queue.put(_make_event(event, data, job_id))


async def _run_analyze_stream(
    queue: asyncio.Queue,
    job_id: str,
    query_text: str,
    model: str,
    strategy: str,
    credits: float = 0.0,
    query_id: str = "custom",
) -> None:
    """Run advisor agent with streaming progress events."""
    try:
        # ── Agent 3: Snowflake Context ──
        await _emit(queue, "agent_start", {
            "agent": "snowflake_context",
            "label": "Fetching Snowflake schema metadata",
            "status": "running",
            "timestamp": asyncio.get_event_loop().time(),
        }, job_id)

        sf_context = None
        sf_errors = []
        tables_fetched = []
        try:
            sf_context = fetch_snowflake_context(query_text)
            sf_errors = sf_context.fetch_errors if sf_context else []
            tables_fetched = list(sf_context.tables.keys()) if sf_context else []
        except Exception as exc:
            sf_errors = [str(exc)]
            logger.warning("Snowflake context fetch failed: %s", exc)

        await _emit(queue, "agent_complete", {
            "agent": "snowflake_context",
            "label": "Schema metadata fetched",
            "status": "complete",
            "tables_fetched": tables_fetched,
            "errors": sf_errors,
            "timestamp": asyncio.get_event_loop().time(),
        }, job_id)

        # ── Agent 1: Advisor ──
        await _emit(queue, "agent_start", {
            "agent": "advisor",
            "label": "Analyzing query for optimization opportunities",
            "status": "running",
            "timestamp": asyncio.get_event_loop().time(),
        }, job_id)

        creds = get_llm_credentials(model)
        client = LLMClient(api_key=creds["api_key"], base_url=creds["base_url"], model=model)

        advisor_result = await run_advisor_agent_async(
            client, query_text, strategy, sf_context
        )

        token_usage = advisor_result.get("token_usage", {})
        await _emit(queue, "agent_complete", {
            "agent": "advisor",
            "label": f"Found {len(advisor_result.get('parsed_suggestions', []))} suggestions",
            "status": "complete",
            "suggestions_count": len(advisor_result.get("parsed_suggestions", [])),
            "human_flags_count": len(advisor_result.get("human_flags", [])),
            "prompt_tokens": token_usage.get("prompt_tokens"),
            "completion_tokens": token_usage.get("completion_tokens"),
            "cost_usd": token_usage.get("total_cost"),
            "timestamp": asyncio.get_event_loop().time(),
        }, job_id)

        # ── Job Complete ──
        await _emit(queue, "job_complete", {
            "job_id": job_id,
            "query_id": query_id,
            "original_query": query_text,
            "credits": credits,
            "suggestions_raw": advisor_result["suggestions_raw"],
            "parsed_suggestions": advisor_result["parsed_suggestions"],
            "human_flags": advisor_result.get("human_flags", []),
            "snowflake_context": {
                "available": sf_context.available if sf_context else False,
                "tables_fetched": tables_fetched,
                "errors": sf_errors,
            },
            "token_usage": token_usage,
        }, job_id)

    except Exception as exc:
        logger.exception("Analyze stream failed")
        await _emit(queue, "job_error", {
            "job_id": job_id,
            "agent": "advisor",
            "error": str(exc),
            "timestamp": asyncio.get_event_loop().time(),
        }, job_id)


async def _run_optimize_stream(
    queue: asyncio.Queue,
    job_id: str,
    query_text: str,
    model: str,
    selected_suggestions: list[str],
    strategy: str,
    resolved_flags: list[dict],
    credits: float = 0.0,
    query_id: str = "custom",
) -> None:
    """Run optimizer agent with streaming progress events."""
    try:
        # ── Agent 3: Snowflake Context (re-fetch) ──
        await _emit(queue, "agent_start", {
            "agent": "snowflake_context",
            "label": "Refreshing schema metadata",
            "status": "running",
            "timestamp": asyncio.get_event_loop().time(),
        }, job_id)

        sf_context = None
        sf_errors = []
        tables_fetched = []
        try:
            sf_context = fetch_snowflake_context(query_text)
            sf_errors = sf_context.fetch_errors if sf_context else []
            tables_fetched = list(sf_context.tables.keys()) if sf_context else []
        except Exception as exc:
            sf_errors = [str(exc)]

        await _emit(queue, "agent_complete", {
            "agent": "snowflake_context",
            "label": "Schema refreshed",
            "status": "complete",
            "tables_fetched": tables_fetched,
            "errors": sf_errors,
            "timestamp": asyncio.get_event_loop().time(),
        }, job_id)

        # ── Agent 2: Optimizer ──
        await _emit(queue, "agent_start", {
            "agent": "optimizer",
            "label": "Rewriting query with selected optimizations",
            "status": "running",
            "timestamp": asyncio.get_event_loop().time(),
        }, job_id)

        # Build suggestions with flags
        valued = [f for f in resolved_flags if f.get("value", "").strip()]
        suggestions_text = "\n\n".join(selected_suggestions)
        if valued:
            lines = ["Human-Validated Inputs (apply these when rewriting the query):"]
            for f in valued:
                lines.append(f"- {f.get('id')} ({f.get('type')}): {f.get('value')}")
            suggestions_text = "\n".join(lines) + "\n\n" + suggestions_text

        creds = get_llm_credentials(model)
        client = LLMClient(api_key=creds["api_key"], base_url=creds["base_url"], model=model)

        optimizer_result = await run_optimizer_agent_async(
            client, query_text, suggestions_text, strategy, sf_context
        )

        savings = optimizer_result.get("credit_savings", {})
        savings_pct = savings.get("percentage", 0.0)
        est_credits = round(credits * (1 - savings_pct / 100), 6)
        credits_saved = round(credits - est_credits, 6)

        token_usage = optimizer_result.get("token_usage", {})
        await _emit(queue, "agent_complete", {
            "agent": "optimizer",
            "label": f"Query optimized — estimated {savings_pct:.1f}% credit savings",
            "status": "complete",
            "savings_percentage": round(savings_pct, 2),
            "prompt_tokens": token_usage.get("prompt_tokens"),
            "completion_tokens": token_usage.get("completion_tokens"),
            "cost_usd": token_usage.get("total_cost"),
            "timestamp": asyncio.get_event_loop().time(),
        }, job_id)

        # ── Job Complete ──
        await _emit(queue, "job_complete", {
            "job_id": job_id,
            "query_id": query_id,
            "original_query": query_text,
            "optimizer_result": {
                "optimized_query": optimizer_result["optimized_query"],
                "explanation": optimizer_result["explanation"],
                "credit_savings": optimizer_result["credit_savings"],
                "change_summary": optimizer_result.get("change_summary", ""),
                "schema_violations": optimizer_result.get("schema_violations", []),
            },
            "cost_comparison": {
                "original_credits": credits,
                "estimated_optimized_credits": est_credits,
                "credits_saved": credits_saved,
                "savings_percentage": round(savings_pct, 2),
                "savings_reasoning": savings.get("reasoning", ""),
            },
            "snowflake_context": {
                "available": sf_context.available if sf_context else False,
                "tables_fetched": tables_fetched,
                "errors": sf_errors,
            },
            "token_usage": token_usage,
        }, job_id)

    except Exception as exc:
        logger.exception("Optimize stream failed")
        await _emit(queue, "job_error", {
            "job_id": job_id,
            "agent": "optimizer",
            "error": str(exc),
            "timestamp": asyncio.get_event_loop().time(),
        }, job_id)


async def _run_comparison_stream(
    queue: asyncio.Queue,
    job_id: str,
    original_query: str,
    optimized_query: str,
) -> None:
    """Run comparison with streaming progress."""
    try:
        if not snowflake_connector.is_connected():
            raise HTTPException(status_code=503, detail="Not connected to Snowflake.")

        conn = snowflake_connector._conn
        if conn is None:
            raise HTTPException(status_code=503, detail="Not connected to Snowflake.")

        await _emit(queue, "agent_start", {
            "agent": "query_runner",
            "label": "Executing original and optimized queries on Snowflake",
            "status": "running",
            "timestamp": asyncio.get_event_loop().time(),
        }, job_id)

        result = await asyncio.to_thread(
            build_comparison, conn, original_query, optimized_query
        )

        pre_error = result.pre.error
        post_error = result.post.error

        if pre_error and post_error:
            status = "both_failed"
        elif pre_error:
            status = "original_failed"
        elif post_error:
            status = "optimized_failed"
        else:
            status = "success"

        response = asdict(result)
        response["pre_query_id"] = getattr(result, "pre_query_id", None)
        response["post_query_id"] = getattr(result, "post_query_id", None)
        response["pre_source"] = getattr(result, "pre_source", "live")
        response["status"] = status

        await _emit(queue, "agent_complete", {
            "agent": "query_runner",
            "label": f"Comparison complete — status: {status}",
            "status": "complete",
            "status_detail": status,
            "timestamp": asyncio.get_event_loop().time(),
        }, job_id)

        await _emit(queue, "job_complete", response, job_id)

    except Exception as exc:
        logger.exception("Comparison stream failed")
        await _emit(queue, "job_error", {
            "job_id": job_id,
            "agent": "query_runner",
            "error": str(exc),
            "timestamp": asyncio.get_event_loop().time(),
        }, job_id)


# ── SSE Generators ───────────────────────────────────────────────────────────

async def _sse_generator(job_id: str, runner_coro) -> None:
    """Generic SSE generator that runs a coroutine and yields events."""
    queue: asyncio.Queue = asyncio.Queue()

    # Start the runner in background
    task = asyncio.create_task(runner_coro(queue, job_id))

    # Yield keep-alive and events
    try:
        while True:
            try:
                event = await asyncio.wait_for(queue.get(), timeout=30.0)
                yield event
                if "job_complete" in event or "job_error" in event:
                    break
            except asyncio.TimeoutError:
                yield _make_event("heartbeat", {"timestamp": asyncio.get_event_loop().time()}, job_id)
    finally:
        if not task.done():
            task.cancel()
        try:
            await task
        except asyncio.CancelledError:
            pass


# ── Endpoints ─────────────────────────────────────────────────────────────────

@router.post("/analyze")
async def stream_analyze(request: StreamAnalyzeRequest):
    if request.model not in SUPPORTED_MODELS:
        raise HTTPException(
            status_code=400,
            detail=f"Model '{request.model}' not supported. Choose from: {SUPPORTED_MODELS}",
        )
    try:
        query_data = get_query(request.query_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    job_id = str(uuid.uuid4())
    _jobs[job_id] = {"type": "analyze", "status": "running", "created_at": asyncio.get_event_loop().time()}

    return StreamingResponse(
        _sse_generator(
            job_id,
            lambda q, jid: _run_analyze_stream(
                q, jid,
                query_data["query_text"],
                request.model,
                request.strategy,
                query_data.get("credits", 0.0),
                request.query_id,
            )
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/optimize")
async def stream_optimize(request: StreamOptimizeRequest):
    if request.model not in SUPPORTED_MODELS:
        raise HTTPException(
            status_code=400,
            detail=f"Model '{request.model}' not supported. Choose from: {SUPPORTED_MODELS}",
        )
    if not request.selected_suggestions:
        raise HTTPException(status_code=400, detail="No suggestions selected.")
    try:
        query_data = get_query(request.query_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    job_id = str(uuid.uuid4())
    _jobs[job_id] = {"type": "optimize", "status": "running", "created_at": asyncio.get_event_loop().time()}

    return StreamingResponse(
        _sse_generator(
            job_id,
            lambda q, jid: _run_optimize_stream(
                q, jid,
                query_data["query_text"],
                request.model,
                request.selected_suggestions,
                request.strategy,
                request.resolved_flags,
                query_data.get("credits", 0.0),
                request.query_id,
            )
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/analyze-custom")
async def stream_analyze_custom(request: StreamCustomAnalyzeRequest):
    if request.model not in SUPPORTED_MODELS:
        raise HTTPException(
            status_code=400,
            detail=f"Model '{request.model}' not supported. Choose from: {SUPPORTED_MODELS}",
        )
    if not request.query_text.strip():
        raise HTTPException(status_code=400, detail="query_text must not be empty.")

    job_id = str(uuid.uuid4())
    _jobs[job_id] = {"type": "analyze_custom", "status": "running", "created_at": asyncio.get_event_loop().time()}

    return StreamingResponse(
        _sse_generator(
            job_id,
            lambda q, jid: _run_analyze_stream(
                q, jid,
                request.query_text,
                request.model,
                request.strategy,
                request.credits,
                "custom",
            )
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/optimize-custom")
async def stream_optimize_custom(request: StreamCustomOptimizeRequest):
    if request.model not in SUPPORTED_MODELS:
        raise HTTPException(
            status_code=400,
            detail=f"Model '{request.model}' not supported. Choose from: {SUPPORTED_MODELS}",
        )
    if not request.selected_suggestions:
        raise HTTPException(status_code=400, detail="No suggestions selected.")
    if not request.query_text.strip():
        raise HTTPException(status_code=400, detail="query_text must not be empty.")

    job_id = str(uuid.uuid4())
    _jobs[job_id] = {"type": "optimize_custom", "status": "running", "created_at": asyncio.get_event_loop().time()}

    return StreamingResponse(
        _sse_generator(
            job_id,
            lambda q, jid: _run_optimize_stream(
                q, jid,
                request.query_text,
                request.model,
                request.selected_suggestions,
                request.strategy,
                request.resolved_flags,
                request.credits,
                "custom",
            )
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/execute-comparison")
async def stream_execute_comparison(request: StreamExecuteRequest):
    job_id = str(uuid.uuid4())
    _jobs[job_id] = {"type": "comparison", "status": "running", "created_at": asyncio.get_event_loop().time()}

    return StreamingResponse(
        _sse_generator(
            job_id,
            lambda q, jid: _run_comparison_stream(
                q, jid,
                request.original_query,
                request.optimised_query,
            )
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
