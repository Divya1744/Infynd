// import axios from "axios";
// import { reportStore } from "./qaProcessor.js";

// const FORBIDDEN_KEYWORDS = ["predict", "forecast", "investment"];

// export async function askAi(userQuestion) {
//   const report = reportStore.lastReport;
  
//   if (!report) return "Please upload and process a dataset first.";
  
//   if (FORBIDDEN_KEYWORDS.some(k => userQuestion.toLowerCase().includes(k))) {
//     return "I am only authorized to discuss data quality metrics, not financial predictions.";
//   }

//   const prompt = `Context: ${JSON.stringify(report)}\nQuestion: ${userQuestion}\nTask: Answer in 2 sentences max. If unknown, say 'Data not available'.`;

//   try {
//     const res = await axios.post("http://localhost:11434/api/generate", {
//       model: "phi",
//       prompt,
//       stream: false
//     });
//     return res.data.response;
//   } catch (err) {
//     return "AI service is offline. Please check Ollama.";
//   }
// }
import axios from "axios";
import { reportStore } from "./qaProcessor.js"; // This named import now works

export const askAi = async (userQuestion) => {
  const currentReport = reportStore.lastReport;
  
  if (!currentReport) {
    return "I don't have a dataset to analyze yet. Please upload a file first.";
  }

  const context = `
    You are Guardian AI. You are analyzing a ${currentReport.datasetType} dataset.
    Total Records: ${currentReport.totalRecords}
    Quality Score: ${currentReport.overallQualityScore}
    Issues Found: ${JSON.stringify(currentReport.issueSummary)}
  `;

  try {
    // Assuming you are using Ollama or a similar local AI API
    const response = await axios.post("http://localhost:11434/api/generate", {
      model: "phi",
      prompt: `${context}\nUser Question: ${userQuestion}\nAnswer:`,
      stream: false
    });
    return response.data.response;
  } catch (error) {
    console.error("AI Error:", error);
    return "I'm having trouble connecting to my brain (AI service). Is Ollama running?";
  }
};