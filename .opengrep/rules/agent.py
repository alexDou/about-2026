# Fixtures for agent.yml, run with `opengrep test .opengrep/rules`.
from starlette.exceptions import HTTPException
from starlette.responses import JSONResponse


async def chat(request: ChatRequest) -> ChatResponse:
    try:
        return ChatResponse(text=await answer(request.message))
    except ValueError as err:
        # ruleid: agent-exception-text-in-response
        raise HTTPException(503, str(err)) from err
    except KeyError as err:
        # ruleid: agent-exception-text-in-response
        raise HTTPException(status_code=503, detail=f"failed: {err}") from err
    except TypeError as err:
        # ruleid: agent-exception-text-in-response
        return JSONResponse({"detail": str(err)}, status_code=503)
    except OSError as err:
        # ruleid: agent-exception-text-in-response
        return JSONResponse(status_code=503, content={"detail": repr(err)})
    except LookupError as err:
        # ruleid: agent-exception-text-in-response
        return ChatResponse(text=str(err))
    except EOFError as err:
        # ruleid: agent-exception-text-in-response
        return error_response(503, str(err))
    except ArithmeticError as err:
        # ruleid: agent-exception-text-in-response
        return error_response(503, detail=str(err))
    except UnicodeError as err:
        log(err)
        # ok: agent-exception-text-in-response
        return error_response(503, "The Agent is unavailable")
    except RuntimeError as err:
        log(err)
        # ok: agent-exception-text-in-response
        raise HTTPException(503, "The Agent is unavailable") from err
