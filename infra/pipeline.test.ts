import { expect, test } from "bun:test";

const workflow = await Bun.file(".github/workflows/deploy.yml").text();
const variables = await Bun.file("infra/variables.tf").text();
const trust = await Bun.file("infra/github.tf").text();

function deployJob(): string {
  const start = workflow.indexOf("\n  deploy:");
  expect(start).toBeGreaterThan(-1);
  return workflow.slice(start);
}

test("push triggers run on dev and prod only", () => {
  const match = workflow.match(/^ {2}push:\n {4}branches: \[([^\]]*)\]/m);
  const branches = (match?.[1] ?? "").split(",").map((b) => b.trim());
  expect(branches.sort()).toEqual(["dev", "prod"]);
});

test("deploy runs only on prod, never on pull requests", () => {
  const job = deployJob();
  expect(job).toContain("github.event_name != 'pull_request'");
  expect(job).toContain("github.ref == 'refs/heads/prod'");
  expect(workflow).not.toContain("refs/heads/main");
});

test("deploy job has no environment, keeping the OIDC sub on the branch ref", () => {
  expect(deployJob()).not.toMatch(/^\s*environment:/m);
});

test("IAM trust deploy branch defaults to prod", () => {
  const match = variables.match(/variable "github_deploy_branch" \{[^}]*default\s*=\s*"([^"]*)"/);
  expect(match?.[1]).toBe("prod");
});

test("IAM trust uses the immutable OIDC subject, with owner and repo ids", () => {
  const match = variables.match(/variable "github_oidc_repository" \{[^}]*default\s*=\s*"([^"]*)"/);
  expect(match?.[1]).toMatch(/^[\w-]+@\d+\/[\w-]+@\d+$/);
  expect(trust).toContain("repo:${var.github_oidc_repository}:ref:refs/heads/");
});
