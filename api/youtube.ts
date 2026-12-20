import { youtubeRoute } from './_lib/routes.js';
import { runHandler, type ApiRequest, type ApiResponse } from './_lib/runtime.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  await runHandler(req, res, youtubeRoute);
}
