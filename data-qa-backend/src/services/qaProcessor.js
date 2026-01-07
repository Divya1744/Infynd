// import fs from "fs";
// import csv from "csv-parser";
// import { Parser } from "@json2csv/plainjs";
// // FIXED: Import named exports from the combined rules.js
// import { companyRules, peopleRules } from "../detectors/rules.js"; 

// // Global store so the Chatbot can access the latest analysis
// export const reportStore = { lastReport: null };

// /**
//  * Runs the Data Quality Analysis
//  * @param {string} inputFile - Path to the uploaded CSV
//  * @param {string} outputClean - Path to save the cleansed CSV
//  * @param {string} outputQA - Path to save the issue summary CSV
//  * @param {string} type - Dataset type ('company' or 'people')
//  */
// export async function runQA(inputFile, outputClean, outputQA, type = "company") {
//   return new Promise((resolve, reject) => {
//     const rows = [];
//     const allIssues = [];
//     const seen = new Set();
    
//     // Initialize flag counters based on dataset type for terminal reporting
//     const flags = type === "company" ? {
//         record_duplication: 0,
//         address_line_2_missing_middle: 0,
//         company_name_contain_repeated_letters: 0,
//         "company_name_contain_www.": 0,
//         company_name_contain_postcode: 0,
//         "company_name_contain_@": 0,
//         company_name_contain_ONLY_NUMBER: 0
//     } : {
//         record_duplication: 0,
//         MISSING_VALUE: 0,
//         COMPANY_NAME_IN_NAME: 0,
//         JOB_TITLE_IN_NAME: 0
//     };

//     const ruleEngine = type === "company" ? companyRules : peopleRules;

//     if (!fs.existsSync(inputFile)) {
//       return reject(new Error(`Input file not found: ${inputFile}`));
//     }

//     fs.createReadStream(inputFile)
//       .pipe(csv())
//       .on("data", (row) => {
//         // 1. Duplicate Detection
//         // Create a unique key based on type to identify duplicates
//         const dupKey = type === "company" 
//             ? `${row.company_name}|${row.domain}`.toLowerCase().trim()
//             : `${row.first_name}|${row.last_name}|${row.email}`.toLowerCase().trim();

//         if (dupKey.length > 2) { 
//             if (seen.has(dupKey)) {
//                 flags.record_duplication++;
//                 allIssues.push({ field: "record", issue: "record_duplication" });
//             } else {
//                 seen.add(dupKey);
//             }
//         }

//         // 2. Run Rules Engine and Increment Flag Counters
//         const issues = ruleEngine(row);
//         if (issues) {
//             issues.forEach(i => {
//                 if (flags.hasOwnProperty(i.issue)) {
//                     flags[i.issue]++;
//                 }
//                 allIssues.push(i);
//             });
//         }
//         rows.push(row);
//       })
//       .on("end", () => {
//         try {
//           const totalRecords = rows.length;
//           const totalIssues = allIssues.length;

//           // 3. Calculate Overall Data Quality Score
//           // Formula: Max(0, 100 - (Total Issues / Total Records * 100))
//           const qualityScore = totalRecords > 0 
//             ? (Math.max(0, 100 - (totalIssues / totalRecords * 100))).toFixed(2) 
//             : "0.00";

//           // 4. Display terminal report box
//           console.log(`\n📊 ${type.toUpperCase()} DATA QUALITY REPORT`);
//           console.table({ ...flags, "OVERALL_QUALITY_SCORE": qualityScore + "%" });

//           // 5. Update RAG Store for the Chatbot
//           reportStore.lastReport = {
//             datasetType: type,
//             totalRecords,
//             overallQualityScore: qualityScore + "%",
//             issueSummary: flags,
//             timestamp: new Date().toISOString()
//           };

//           const parser = new Parser();
          
//           // 6. Generate and save Cleansed CSV
//           fs.writeFileSync(outputClean, parser.parse(rows));

//           // 7. Generate and save QA Report Summary CSV
//           const reportRows = Object.entries(flags).map(([issue, count]) => ({
//             issue_type: issue,
//             count: count
//           }));
//           fs.writeFileSync(outputQA, parser.parse(reportRows));

//           console.log(`✅ ${type.toUpperCase()} processing complete.`);
//           resolve(reportStore.lastReport);
//         } catch (err) {
//           reject(err);
//         }
//       })
//       .on("error", reject);
//   });
// }
import fs from "fs";
import csv from "csv-parser";
import { parse } from "json2csv";
import { ruleEngine } from "../detectors/rules.js";

// CRITICAL FIX: Add 'export' here so aiQaCopilot.js can find it
export const reportStore = { lastReport: null };

export const runQA = async (inputPath, outputPathClean, outputPathReport, type) => {
  return new Promise((resolve, reject) => {
    const rows = [];
    const seenKeys = new Set();
    let totalRecords = 0;
    const flags = {};

    fs.createReadStream(inputPath)
      .pipe(csv())
      .on("data", (row) => {
        totalRecords++;
        
        const { isClean, issues } = ruleEngine(row, type);
        
        // Duplicate detection
        const uniqueKey = type === 'people' 
          ? `${row.first_name}-${row.last_name}-${row.email}`.toLowerCase()
          : `${row.company_name}-${row.domain}`.toLowerCase();

        if (seenKeys.has(uniqueKey)) {
          const dupKey = "record_duplication";
          flags[dupKey] = (flags[dupKey] || 0) + 1;
          issues.push("DUPLICATE");
        }
        seenKeys.add(uniqueKey);

        issues.forEach(issue => {
          if (issue !== "DUPLICATE") {
            flags[issue] = (flags[issue] || 0) + 1;
          }
        });

        row._qualityFlags = issues;
        rows.push(row);
      })
      .on("end", () => {
        const totalIssues = Object.values(flags).reduce((a, b) => a + b, 0);
        const qualityScore = totalRecords > 0 
          ? Math.max(0, 100 - (totalIssues / (totalRecords * 2)) * 100).toFixed(2) 
          : 0;

        reportStore.lastReport = {
          datasetType: type,
          totalRecords,
          overallQualityScore: qualityScore + "%",
          issueSummary: flags,
          rows: rows.slice(0, 100), 
          timestamp: new Date().toISOString()
        };

        try {
          const csvOutput = parse(rows);
          fs.writeFileSync(outputPathClean, csvOutput);
          resolve(reportStore.lastReport);
        } catch (err) {
          reject(err);
        }
      })
      .on("error", (err) => reject(err));
  });
};