import assert from "node:assert/strict";
import test from "node:test";
import { withRequestLogging } from "../src/lib/request-logging";

test("logs route status and handler duration as structured JSON", async () => {
  const entries: string[] = [];
  const originalInfo = console.info;
  console.info = (message?: unknown) => entries.push(String(message));

  try {
    const handler = withRequestLogging(
      "/api/example",
      async (request: Request) => {
        assert.equal(request.method, "POST");
        return new Response(null, { status: 201 });
      },
    );
    const response = await handler(
      new Request("http://localhost/api/example", { method: "POST" }),
    );

    assert.equal(response.status, 201);
    assert.deepEqual(JSON.parse(entries[0]), {
      event: "http.request",
      route: "/api/example",
      method: "POST",
      status: 201,
      durationMs: JSON.parse(entries[0]).durationMs,
    });
    assert.equal(typeof JSON.parse(entries[0]).durationMs, "number");
  } finally {
    console.info = originalInfo;
  }
});

test("logs only an error type and rethrows handler failures", async () => {
  const entries: string[] = [];
  const originalError = console.error;
  console.error = (message?: unknown) => entries.push(String(message));

  try {
    const failure = new Error("do not log this message");
    const handler = withRequestLogging("/api/example", async () => {
      throw failure;
    });

    await assert.rejects(
      handler(new Request("http://localhost/api/example")),
      failure,
    );

    const entry = JSON.parse(entries[0]);
    assert.equal(entry.event, "http.request");
    assert.equal(entry.status, 500);
    assert.equal(entry.errorName, "Error");
    assert.equal("message" in entry, false);
  } finally {
    console.error = originalError;
  }
});
