import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { streamHandle } from 'hono/aws-lambda'
import {
  CopilotRuntime,
  ExperimentalEmptyAdapter,
  copilotRuntimeNodeHttpEndpoint,
} from '@copilotkit/runtime';
import { HttpAgent } from "@ag-ui/client";

const serviceAdapter = new ExperimentalEmptyAdapter();

const app = new Hono()

// Add CORS middleware
app.use('/*', cors({
  origin: '*',
  allowMethods: ['POST', 'OPTIONS'],
  allowHeaders: ['content-type', 'authorization', 'accept', 'x-access-token', 'x-copilotkit-runtime-client-gql-version'],
  maxAge: 86400
}))

  // 環境変数からエージェントエンドポイントIDを取得
const BEDROCK_AGENT_CORE_ENDPOINT_URL = "https://bedrock-agentcore.ap-northeast-1.amazonaws.com"
const agentEndpoint = process.env.AGENT_RUNTIME_ARN || '';
const fullUrl = `${BEDROCK_AGENT_CORE_ENDPOINT_URL}/runtimes/${encodeURIComponent(agentEndpoint)}/invocations`;
console.log("fullUrl:", fullUrl);

app.post('/copilotkit', async (c) => {
  console.log("/copilotkit start")
  
  const accessToken = c.req.header('x-access-token');
  if (!accessToken) {
    throw new Error('Missing access token');
  }
  console.log("token:", accessToken)

  const runtime = new CopilotRuntime({
    agents: {
      strands_agent: new HttpAgent({
        url: fullUrl,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        }
      }),
    },
  });

  const handler = copilotRuntimeNodeHttpEndpoint({
    endpoint: '/copilotkit',
    runtime,
    serviceAdapter,
  });

  return handler.handle(c.req.raw, {});
})
export const handler = streamHandle(app)