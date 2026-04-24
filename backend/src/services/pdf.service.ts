import { chromium } from "playwright";
import { db } from "../config/db.js";

export async function htmlToPdfBuffer(html: string) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "domcontentloaded" });
  const pdf = await page.pdf({
    format: "A4",
    printBackground: true,
    margin: {
      top: "20mm",
      right: "15mm",
      bottom: "20mm",
      left: "15mm"
    }
  });
  await browser.close();
  return pdf;
}

export async function uploadPdfToStorage(input: {
  company_id: string;
  file_name: string;
  pdfBuffer: Buffer;
}) {
  const filePath = `${input.company_id}/${Date.now()}-${input.file_name}.pdf`;

  const upload = await db.storage
    .from("contracts")
    .upload(filePath, input.pdfBuffer, {
      contentType: "application/pdf",
      upsert: false
    });

  if (upload.error) throw new Error(upload.error.message);

  return filePath;
}
