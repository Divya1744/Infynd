import path from "path";
import { fileURLToPath } from "url";
import { runQA } from "./services/qaProcessor.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// COMPANY
runQA(
  path.join(__dirname, "..", "data", "company.csv"),
  path.join(__dirname, "..", "output", "company_cleaned.csv"),
  path.join(__dirname, "..", "output", "company_qa_report.csv")
);

// PEOPLE
runQA(
  path.join(__dirname, "..", "data", "people.csv"),
  path.join(__dirname, "..", "output", "people_cleaned.csv"),
  path.join(__dirname, "..", "output", "people_qa_report.csv")
);
