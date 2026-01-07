import fs from "fs";

export function safeDelete(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    console.error(`❌ Close file before running: ${filePath}`);
    process.exit(1);
  }
}
