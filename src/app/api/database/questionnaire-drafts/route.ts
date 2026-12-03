import { databaseErrorResponse, deleteQuestionnaireDraft, loadQuestionnaireDraft, readBoundedJson, saveQuestionnaireDraft } from "@/lib/firebase-database";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try { return Response.json({ draft: await loadQuestionnaireDraft(new URL(request.url).searchParams.get("subject_id") ?? "") }); }
  catch (error) { return databaseErrorResponse(error, "Draft request failed."); }
}

export async function PUT(request: Request) {
  try {
    const body = await readBoundedJson(request, 5000, "Draft payload is too large.");
    return Response.json(await saveQuestionnaireDraft(body as { subject_id: string; answers: unknown; current_index: unknown }));
  } catch (error) { return databaseErrorResponse(error, "Draft request failed."); }
}

export async function DELETE(request: Request) {
  try { await deleteQuestionnaireDraft(new URL(request.url).searchParams.get("subject_id") ?? ""); return new Response(null, { status: 204 }); }
  catch (error) { return databaseErrorResponse(error, "Draft request failed."); }
}
