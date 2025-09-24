import PDFDocument from 'pdfkit';
import getStream from 'get-stream';

export async function exportMembersToPDF(members) {
  const doc = new PDFDocument();
  doc.fontSize(18).text('Danh sách thành viên', { align: 'center' });
  doc.moveDown();
  members.forEach((m, idx) => {
    doc.fontSize(12).text(`${idx + 1}. ${m.user?.name} - ${m.user?.email} - ${m.phone || ''}`);
  });
  doc.end();
  return await getStream.buffer(doc);
}
