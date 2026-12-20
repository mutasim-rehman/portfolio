export interface ApiRequest {
  url?: string;
  query?: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  setHeader: (name: string, value: string) => void;
  end: (body?: Buffer | string) => void;
}

export interface ApiResult {
  status: number;
  headers: Record<string, string>;
  body: Buffer | string;
}

export function paramsFrom(req: ApiRequest): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(req.query ?? {})) {
    if (typeof value === 'string') params.set(key, value);
    else if (Array.isArray(value) && typeof value[0] === 'string') params.set(key, value[0]);
  }
  if ([...params.keys()].length === 0 && req.url) {
    return new URL(req.url, 'http://localhost').searchParams;
  }
  return params;
}

export function json(status: number, data: unknown): ApiResult {
  return {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    body: JSON.stringify(data),
  };
}

export function send(res: ApiResponse, result: ApiResult) {
  res.status(result.status);
  for (const [name, value] of Object.entries(result.headers)) res.setHeader(name, value);
  res.end(result.body);
}

export async function runHandler(
  req: ApiRequest,
  res: ApiResponse,
  route: (params: URLSearchParams) => Promise<ApiResult>,
) {
  try {
    send(res, await route(paramsFrom(req)));
  } catch (error) {
    send(res, json(500, { error: error instanceof Error ? error.message : 'The request failed.' }));
  }
}
