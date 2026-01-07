// // src/detectors/rules.js
// export const companyRules = (record) => {
//   const issues = [];
//   const name = (record.company_name || "").trim();
//   const nameLower = name.toLowerCase();

//   if (!name) return [{ field: "company_name", issue: "MISSING_VALUE" }];

//   // 1. Repeated letters chunk (e.g., "aaa", "bbbb")
//   if (/(.)\1{2,}/.test(nameLower)) {
//     issues.push({ field: "company_name", issue: "company_name_contain_repeated_letters" });
//   }

//   // 2. www in name chunk
//   if (nameLower.includes("www.")) {
//     issues.push({ field: "company_name", issue: "company_name_contain_www." });
//   }

//   // 3. Postcode chunk (numeric block 4-6 digits)
//   if (/\b\d{4,6}\b/.test(name)) {
//     issues.push({ field: "company_name", issue: "company_name_contain_postcode" });
//   }

//   // 4. @ symbol (Email chunk)
//   if (name.includes("@")) {
//     issues.push({ field: "company_name", issue: "company_name_contain_@" });
//   }

//   // 5. Only numbers chunk
//   if (/^\d+$/.test(name)) {
//     issues.push({ field: "company_name", issue: "company_name_contain_ONLY_NUMBER" });
//   }

//   // 6. Address gap check (Missing middle line)
//   if (record.address_line_1 && !record.address_line_2 && record.address_line_3) {
//     issues.push({ field: "address_line_2", issue: "address_line_2_missing_middle" });
//   }
  
//   return issues;
// };

// export const peopleRules = (row) => {
//   const issues = [];
//   const first = (row.first_name || "").toLowerCase().trim();
//   const last = (row.last_name || "").toLowerCase().trim();

//   if (!first) issues.push({ field: "first_name", issue: "MISSING_VALUE" });
//   if (first.includes("ltd") || first.includes("pvt")) {
//     issues.push({ field: "first_name", issue: "COMPANY_NAME_IN_NAME" });
//   }
//   if (["manager", "engineer", "director"].some(j => last.includes(j))) {
//     issues.push({ field: "last_name", issue: "JOB_TITLE_IN_NAME" });
//   }
  
//   return issues;
// };
// src/detectors/rules.js
// src/detectors/rules.js

export const companyRules = (record) => {
  const issues = [];
  const name = (record.company_name || "").trim();
  const nameLower = name.toLowerCase();

  if (!name) return ["MISSING_VALUE"];

  // 1. Repeated letters chunk
  if (/(.)\1{2,}/.test(nameLower)) {
    issues.push("company_name_contain_repeated_letters");
  }

  // 2. www in name chunk
  if (nameLower.includes("www.")) {
    issues.push("company_name_contain_www.");
  }

  // 3. Postcode chunk
  if (/\b\d{4,6}\b/.test(name)) {
    issues.push("company_name_contain_postcode");
  }

  // 4. @ symbol
  if (name.includes("@")) {
    issues.push("company_name_contain_@");
  }

  // 5. Only numbers chunk
  if (/^\d+$/.test(name)) {
    issues.push("company_name_contain_ONLY_NUMBER");
  }

  // 6. Address gap check
  if (record.address_line_1 && !record.address_line_2 && record.address_line_3) {
    issues.push("address_line_2_missing_middle");
  }
  
  return issues;
};

export const peopleRules = (row) => {
  const issues = [];
  const first = (row.first_name || "").toLowerCase().trim();
  const last = (row.last_name || "").toLowerCase().trim();

  if (!first) issues.push("MISSING_VALUE");
  
  if (first.includes("ltd") || first.includes("pvt")) {
    issues.push("COMPANY_NAME_IN_NAME");
  }
  
  if (["manager", "engineer", "director"].some(j => last.includes(j))) {
    issues.push("JOB_TITLE_IN_NAME");
  }
  
  return issues;
};

// Unified export used by qaProcessor.js
export const ruleEngine = (row, type) => {
  const issues = type === 'people' ? peopleRules(row) : companyRules(row);
  return {
    isClean: issues.length === 0,
    issues: issues
  };
};