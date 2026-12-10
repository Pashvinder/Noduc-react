/*
 * Vercel Serverless Function entrypoint for /api/groq.
 * Keeps GROQ_API_KEY on the server and proxies validated Nodus AI requests to Groq.
 */
import { handleGroqRequest } from '../server/groqProxy.js';

export default async function handler(req, res) {
  return handleGroqRequest(req, res, process.env);
}
