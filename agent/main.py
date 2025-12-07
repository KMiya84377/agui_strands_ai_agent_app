import os

from ag_ui_strands import StrandsAgent, create_strands_app
from strands import Agent
from strands.models import BedrockModel

model = BedrockModel(
    model_id="jp.anthropic.claude-haiku-4-5-20251001-v1:0",
    region="ap-northeast-1"
)

agent = Agent(
    model=model,
    system_prompt="You are a helpful AI assistant.",
)

agui_agent = StrandsAgent(
    agent=agent,
    name="strands_agent",
)

app = create_strands_app(agui_agent, "/invocations")

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)