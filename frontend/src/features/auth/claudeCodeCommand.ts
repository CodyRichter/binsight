/** Where an AI agent reaches this Binsight. */
export const mcpAddress = (origin: string) => `${origin}/mcp`;

/** The command that connects Claude Code to this Binsight with an MCP credential's secret. */
export function claudeCodeCommand(origin: string, secret: string): string {
  return `claude mcp add --transport http binsight ${mcpAddress(origin)} --header "Authorization: Bearer ${secret}"`;
}
