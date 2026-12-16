// Author: Alamdar Hussain
import { makeCrud } from "../../../lib/crud";
export const dynamic = "force-dynamic";
const h = makeCrud({ table: "companies", key: "companies", fields: {"name": "name", "website": "website", "industry": "industry", "location": "location", "notes": "notes"}, required: ["name"], order: "name ASC" });
export const { GET, POST, PATCH, DELETE } = h;
