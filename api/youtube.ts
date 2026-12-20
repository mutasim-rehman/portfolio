import { dispatchApi } from '../server/apiDispatch';

interface ApiRequest {
  url?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  setHeader: (name: string, value: string) => void;
  end: (body?: Buffer | string) => void;
}

function paramsFrom(req: ApiRequest): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(req.query ?? {})) {
    if (typeof value === 'string') params.set(key, value);
  }
  if ([...params.keys()].length === 0 && req.url) {
    return new URL(req.url, 'http://localhost').searchParams;
  }
  return params;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const result = await dispatchApi('/api/youtube', paramsFrom(req));
  res.status(result.status);
  for (const [name, value] of Object.entries(result.headers)) res.setHeader(name, value);
  res.end(result.body);
}
