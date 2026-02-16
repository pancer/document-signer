import { PDFDocument, rgb } from "pdf-lib";

export async function addPdfLogoWatermark(pdfFile, text) {
  const pdfBytes = await pdfFile.arrayBuffer();
  const pdfDoc = await PDFDocument.load(pdfBytes);

  const pages = pdfDoc.getPages();

  for (const page of pages) {
    const margin = 20;
    const watermarkLines = text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const lineHeight = 12;
    const firstLineY = margin + (watermarkLines.length - 1) * lineHeight;

    watermarkLines.forEach((line, index) => {
      page.drawText(line, {
        x: margin,
        y: firstLineY - index * lineHeight,
        size: 9,
        color: rgb(0, 0, 0),
        opacity: 0.7,
      });
    });
  }

  const newPdfBytes = await pdfDoc.save();
  return new Blob([newPdfBytes], { type: "application/pdf" });
}
