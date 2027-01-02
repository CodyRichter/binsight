import { expect, test } from "vitest";
import { agentSetup } from "./agentSetup";

const origin = "http://binsight.home:8000";

test("Claude Code's command connects it in every folder, with the secret as a bearer token", () => {
  expect(agentSetup("Claude Code", origin, "s3cret")).toEqual({
    place: "Run in a terminal",
    text: 'claude mcp add --scope user --transport http binsight http://binsight.home:8000/mcp --header "Authorization: Bearer s3cret"',
  });
});

test("Antigravity's command has its header before the name, where it must be", () => {
  expect(agentSetup("Antigravity", origin, "s3cret")).toEqual({
    place: "Run in a terminal",
    text: 'agy mcp add --header "Authorization: Bearer s3cret" binsight http://binsight.home:8000/mcp',
  });
});

test("Codex is given a part of its settings file", () => {
  expect(agentSetup("Codex", origin, "s3cret")).toEqual({
    place: "Add to ~/.codex/config.toml",
    text: `[mcp_servers.binsight]
url = "http://binsight.home:8000/mcp"
http_headers = { Authorization = "Bearer s3cret" }`,
  });
});
