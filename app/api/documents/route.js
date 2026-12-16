// Author: Alamdar Hussain
import { makeCrud } from "../../../lib/crud";
export const dynamic = "force-dynamic";
const h = makeCrud({ table: "documents", key: "documents", fields: {"name": "name", "type": "type", "url": "url", "applicationId": "application_id", "notes": "notes"}, required: ["name"], order: "id DESC" });
export const { GET, POST, PATCH, DELETE } = h;
