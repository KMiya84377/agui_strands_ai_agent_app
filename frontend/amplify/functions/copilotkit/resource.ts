import { defineFunction } from '@aws-amplify/backend';


export const copilotkitFunction = defineFunction({
  name: 'copilotkit',
  entry: './handler.ts',
  timeoutSeconds: 180,
});
