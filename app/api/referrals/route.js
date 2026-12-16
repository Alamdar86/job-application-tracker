// Author: Alamdar Hussain
import { makeCrud } from "../../../lib/crud";
export const dynamic = "force-dynamic";
const h = makeCrud({ table: "referrals", key: "referrals", fields: {"name": "name", "company": "company", "applicationId": "application_id", "status": "status", "thanked": "thanked", "notes": "notes", "lastContacted": "last_contacted"}, required: ["name"] });
export const { GET, POST, PATCH, DELETE } = h;
