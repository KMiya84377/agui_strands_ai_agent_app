import { useState, useEffect } from "react";
import { CopilotKit } from "@copilotkit/react-core";
import "@copilotkit/react-ui/styles.css";
import { useAuth } from "../hooks/useAuth";
import { custom } from '../../amplify_outputs.json';


export default function CopilotkitProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, getAccessToken } = useAuth();
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      getAccessToken().then(token => setAccessToken(token || null));
    }
  }, [isAuthenticated, getAccessToken]);

  const headers: Record<string, string> = {
    "X-Access-Token": accessToken || "",
  };

  return isAuthenticated && accessToken ? (
    <CopilotKit
      runtimeUrl={`${custom.copilotkitFunctionUrl}copilotkit`}
      agent="strands_agent"
      headers={headers}
    >
      {children}
    </CopilotKit>
  ) : null;
}