// Author: Alamdar Hussain
import { makeCrud } from "../../../lib/crud";
export const dynamic = "force-dynamic";
const h = makeCrud({ table: "interviews", key: "interviews", fields: {"applicationId": "application_id", "round": "round", "scheduledAt": "scheduled_at", "interviewer": "interviewer", "mode": "mode", "location": "location", "feedback": "feedback", "outcome": "outcome", "prepNotes": "prep_notes", "selfScore": "self_score", "confidence": "confidence", "questionsAsked": "questions_asked"}, required: ["round"], order: "scheduled_at NULLS LAST, id DESC" });
export const { GET, POST, PATCH, DELETE } = h;
