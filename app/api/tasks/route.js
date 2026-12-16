// Author: Alamdar Hussain
import { makeCrud } from "../../../lib/crud";
export const dynamic = "force-dynamic";
const h = makeCrud({ table: "tasks", key: "tasks", fields: {"title": "title", "dueDate": "due_date", "priority": "priority", "done": "done", "applicationId": "application_id", "notes": "notes"}, required: ["title"], order: "done ASC, due_date NULLS LAST, id DESC" });
export const { GET, POST, PATCH, DELETE } = h;
