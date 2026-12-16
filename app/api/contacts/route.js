// Author: Alamdar Hussain
import { makeCrud } from "../../../lib/crud";
export const dynamic = "force-dynamic";
const h = makeCrud({ table: "contacts", key: "contacts", fields: {"name": "name", "company": "company", "email": "email", "phone": "phone", "linkedin": "linkedin", "role": "role", "notes": "notes", "lastContacted": "last_contacted"}, required: ["name"], order: "name ASC" });
export const { GET, POST, PATCH, DELETE } = h;
