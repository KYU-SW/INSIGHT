import { databaseErrorResponse, InputValidationError, loadDatabaseQuestionnaires, readBoundedJson, uploadQuestionnaire } from "@/lib/firebase-database";
import type { VhiResult } from "@/types";

export const runtime = "nodejs";

export async function GET() {
  try {
    return Response.json({ questionnaires: await loadDatabaseQuestionnaires() });
  } catch (error) {
    return Response.json({ detail: error instanceof Error ? error.message : "Questionnaire loading failed." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await readBoundedJson(request, 10000, "Questionnaire payload is too large.");
    if (!body || typeof body !== "object" || !("questionnaire" in body)) throw new InputValidationError("문진 결과가 필요합니다.");
    return Response.json(await uploadQuestionnaire(body.questionnaire as VhiResult), { status: 201 });
  } catch (error) {
    return databaseErrorResponse(error, "Questionnaire upload failed.");
  }
}
