import { defineBackend } from '@aws-amplify/backend';
import * as aws_lambda from 'aws-cdk-lib/aws-lambda';
import * as path from "path";
import { fileURLToPath } from "url";
import { auth } from './auth/resource';
import { copilotkitFunction } from './functions/copilotkit/resource';
import * as agentcore from "@aws-cdk/aws-bedrock-agentcore-alpha";
import * as iam from "aws-cdk-lib/aws-iam";
import * as apigateway from "aws-cdk-lib/aws-apigateway";
import { ResponseTransferMode } from "aws-cdk-lib/aws-apigateway";

const __filename = fileURLToPath(import. meta.url);
const __dirname = path.dirname(__filename);

const backend = defineBackend({
  auth,
  copilotkitFunction
});

const agentRuntimeArtifact = agentcore.AgentRuntimeArtifact.fromAsset(
  path.join(__dirname, "../../agent")
);

const agentRuntime = new agentcore.Runtime(backend.stack, 'StrandsAgentRuntime', {
  runtimeName: 'strandsAgentRuntime', 
  agentRuntimeArtifact: agentRuntimeArtifact,
  authorizerConfiguration:
    agentcore.RuntimeAuthorizerConfiguration.usingCognito(
      backend.auth.resources.userPool,
      [backend.auth.resources.userPoolClient]
    )
});

agentRuntime.role.addToPrincipalPolicy(
  new iam.PolicyStatement({
    actions: [
      "bedrock:InvokeModel",
      "bedrock:InvokeModelWithResponseStream",
    ],
    resources: ["*"],
  }),
);

backend.copilotkitFunction.addEnvironment('USER_POOL_ID', backend.auth.resources.userPool.userPoolId);
backend.copilotkitFunction.addEnvironment('USER_POOL_CLIENT_ID', backend.auth.resources.userPoolClient.userPoolClientId);
backend.copilotkitFunction.addEnvironment('AGENT_RUNTIME_ARN', agentRuntime.agentRuntimeArn);

new aws_lambda.CfnUrl(backend.stack, 'copilotkitFunctionUrl', {
  targetFunctionArn: backend.copilotkitFunction.resources.lambda.functionArn,
  authType: 'NONE',
  invokeMode: 'RESPONSE_STREAM'
});

const restApi = new apigateway.RestApi(
  backend.copilotkitFunction.stack,
  "StreamingApi",
  {
    restApiName: "Streaming API",
    deployOptions: {
      stageName: "dev",
    },
    defaultCorsPreflightOptions: {
      allowOrigins: apigateway.Cors.ALL_ORIGINS,
      allowMethods: ["POST", "OPTIONS"],
      allowHeaders: ["*"],
    },
  }
);

restApi.root.addResource("copilotkit").addMethod(
  "POST",
  new apigateway.LambdaIntegration(
    backend.copilotkitFunction.resources.lambda,
    {
      proxy: true,
      responseTransferMode: ResponseTransferMode.STREAM,
    }
  )
);

backend.addOutput({
  custom: {
    copilotkitFunctionUrl: restApi.url,
    agentRuntimeArn: agentRuntime.agentRuntimeArn
  }
});
