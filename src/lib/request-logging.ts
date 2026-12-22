type RouteArgs = [Request, ...unknown[]];

export function withRequestLogging<Args extends RouteArgs>(
  route: string,
  handler: (...args: Args) => Response | Promise<Response>,
): (...args: Args) => Promise<Response> {
  return async (...args) => {
    const request = args[0];
    const startedAt = Date.now();

    try {
      const response = await handler(...args);
      console.info(
        JSON.stringify({
          event: "http.request",
          route,
          method: request.method,
          status: response.status,
          durationMs: Date.now() - startedAt,
        }),
      );
      return response;
    } catch (error) {
      console.error(
        JSON.stringify({
          event: "http.request",
          route,
          method: request.method,
          status: 500,
          durationMs: Date.now() - startedAt,
          errorName: error instanceof Error ? error.name : "UnknownError",
        }),
      );
      throw error;
    }
  };
}
