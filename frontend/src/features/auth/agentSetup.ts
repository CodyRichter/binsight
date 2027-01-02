/** The agents whose own setup is known; any other is given the address and the secret. */
export const knownAgents = ["Claude Code", "Codex", "Antigravity"] as const;
export const otherAgent = "Other agent";

export type AgentKind = (typeof knownAgents)[number] | typeof otherAgent;

/** What connects an agent: where it goes, and the text to copy there. */
export interface AgentSetup {
  place: string;
  text: string;
}

/** Where an AI agent reaches this Binsight. */
export const mcpAddress = (origin: string) => `${origin}/mcp`;

/** The header that carries an MCP credential's secret. */
export const secretHeader = (secret: string) => `Authorization: Bearer ${secret}`;

const inTerminal = "Run in a terminal";

/** What connects a known agent to this Binsight with an MCP credential's secret. */
export function agentSetup(
  kind: (typeof knownAgents)[number],
  origin: string,
  secret: string,
): AgentSetup {
  const address = mcpAddress(origin);
  const header = `--header "${secretHeader(secret)}"`;
  if (kind === "Claude Code") {
    // Without --scope user it connects only in the folder the command is run in.
    const text = `claude mcp add --scope user --transport http binsight ${address} ${header}`;
    return { place: inTerminal, text };
  }
  if (kind === "Antigravity") {
    return { place: inTerminal, text: `agy mcp add ${header} binsight ${address}` };
  }
  // Codex's own command takes a secret only by the name of an environment variable.
  const text = `[mcp_servers.binsight]
url = "${address}"
http_headers = { Authorization = "Bearer ${secret}" }`;
  return { place: "Add to ~/.codex/config.toml", text };
}
