// Author: Alamdar Hussain
import { makeCrud } from "../../../lib/crud";
export const dynamic = "force-dynamic";
const h = makeCrud({ table: "learning_items", key: "learning", fields: {"skill": "skill", "resource": "resource", "status": "status", "notes": "notes"}, required: ["skill"] });
export const { GET, POST, PATCH, DELETE } = h;
