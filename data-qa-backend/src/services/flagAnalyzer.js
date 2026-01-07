import fs from "fs";
import csv from "csv-parser";

export function analyzeFlags(csvFilePath) {
  const seen = new Set();

  const flags = {
    address_line_2_missing_middle: 0,
    record_duplication: 0,
    company_name_contain_repeated_letters: 0,
    company_name_contain_www: 0,
    company_name_contain_postcode: 0,
    company_name_contain_at: 0,
    company_name_contain_only_number: 0
  };

  fs.createReadStream(csvFilePath)
    .pipe(csv())
    .on("data", (row) => {

      const name = (row.company_name || "").toLowerCase().trim();
      const domain = (row.domain || "").toLowerCase().trim();

      // 1. Address gap check
      if (
        row.address_line_1 &&
        !row.address_line_2 &&
        row.address_line_3
      ) {
        flags.address_line_2_missing_middle++;
      }

      // 2. Duplication
      const key = `${name}|${domain}`;
      if (seen.has(key)) {
        flags.record_duplication++;
      } else {
        seen.add(key);
      }

      if (!name) return;

      // 3. Repeated letters (aaa, bbbb)
      if (/(.)\1{2,}/.test(name)) {
        flags.company_name_contain_repeated_letters++;
      }

      // 4. www in name
      if (name.includes("www.")) {
        flags.company_name_contain_www++;
      }

      // 5. Postcode (simple numeric block ≥ 4)
      if (/\b\d{4,6}\b/.test(name)) {
        flags.company_name_contain_postcode++;
      }

      // 6. @ symbol
      if (name.includes("@")) {
        flags.company_name_contain_at++;
      }

      // 7. Only numbers
      if (/^\d+$/.test(name)) {
        flags.company_name_contain_only_number++;
      }
    })
    .on("end", () => {
      console.log("\n📊 FLAG ANALYSIS RESULT\n");
      console.table(flags);
    });
}
