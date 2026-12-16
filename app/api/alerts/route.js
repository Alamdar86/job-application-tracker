// Author: Alamdar Hussain
import { makeCrud } from "../../../lib/crud";
export const dynamic = "force-dynamic";
const h = makeCrud({ table: "alerts", key: "alerts", fields: {"title": "title", "company": "company", "source": "source", "url": "url", "stack": "stack", "matchScore": "match_score", "status": "status", "notes": "notes"}, required: ["title"] });
export const { GET, POST, PATCH, DELETE } = h;
