import { databaseErrorResponse, InputValidationError, loadDatabaseResults, readBoundedJson, uploadDatabaseResult } from "@/lib/firebase-database";
import type { ClinicalInference } from "@/types";

export const runtime = "nodejs";

export async function GET() {
  try {
    return Response.json({ results: await loadDatabaseResults() });
  } catch (error) {
    return Response.json({ detail: error instanceof Error ? error.message : "Database loading failed." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await readBoundedJson(request, 50000, "Result payload is too large.");
    if (!body || typeof body !== "object" || !("result" in body)) throw new InputValidationError("분석 결과가 필요합니다.");
    const saved = await uploadDatabaseResult(body.result as ClinicalInference);
    return Response.json(saved, { status: 201 });
  } catch (error) {
    return databaseErrorResponse(error, "Database upload failed.");
  }
}
