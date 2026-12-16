// Author: Alamdar Hussain
import { makeCrud } from "../../../lib/crud";
export const dynamic = "force-dynamic";
const h = makeCrud({ table: "offers", key: "offers", fields: {"applicationId": "application_id", "company": "company", "title": "title", "baseSalary": "base_salary", "currency": "currency", "bonus": "bonus", "benefits": "benefits", "workType": "work_type", "location": "location", "visa": "visa", "deadline": "deadline", "notes": "notes", "status": "status"}, required: ["company"] });
export const { GET, POST, PATCH, DELETE } = h;
