"""The Agent: its model and its instruction. Unit 7.4 replaces the fixed greeting with answers."""

from google.adk.agents import LlmAgent
from google.adk.models import BaseLlm

# ADR 0008.
MODEL = "gemini-3.5-flash-lite"

GREETING = (
    "Hi, I'm Alex's AI agent. Ask me about Alex's work, skills and approach. I can make mistakes. "
    "Conversations are kept for 30 days to improve my answers, so please don't share personal "
    "details."
)


def create_agent(model: str | BaseLlm = MODEL) -> LlmAgent:
    return LlmAgent(
        name="portfolio_agent",
        model=model,
        instruction=f"Answer every message with exactly this text and nothing else:\n{GREETING}",
    )
