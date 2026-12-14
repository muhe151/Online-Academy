function wrapText(context, value, maxWidth) {
  const words = String(value || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && context.measureText(next).width > maxWidth) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function canvasBlob(canvas) {
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('The certificate image could not be created.')), 'image/jpeg', 0.96));
}

function joinBytes(parts) {
  const size = parts.reduce((total, part) => total + part.length, 0);
  const output = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) { output.set(part, offset); offset += part.length; }
  return output;
}

function pdfWithImage(jpeg, width, height) {
  const encoder = new TextEncoder();
  const pageContent = encoder.encode('q 842 0 0 595 0 0 cm /Im0 Do Q');
  const objects = [
    encoder.encode('<< /Type /Catalog /Pages 2 0 R >>'),
    encoder.encode('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'),
    encoder.encode('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>'),
    joinBytes([encoder.encode(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`), jpeg, encoder.encode('\nendstream')]),
    joinBytes([encoder.encode(`<< /Length ${pageContent.length} >>\nstream\n`), pageContent, encoder.encode('\nendstream')]),
  ];
  const pieces = [encoder.encode('%PDF-1.4\n% DaloOnline certificate\n')];
  const offsets = [0];
  let position = pieces[0].length;
  objects.forEach((object, index) => {
    offsets.push(position);
    const head = encoder.encode(`${index + 1} 0 obj\n`);
    const tail = encoder.encode('\nendobj\n');
    pieces.push(head, object, tail);
    position += head.length + object.length + tail.length;
  });
  const xrefOffset = position;
  const xref = [`xref\n0 ${objects.length + 1}\n`, '0000000000 65535 f \n', ...offsets.slice(1).map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`), `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`].join('');
  pieces.push(encoder.encode(xref));
  return new Blob([joinBytes(pieces)], { type: 'application/pdf' });
}

export async function downloadCertificatePdf(certificate) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1131;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Your browser could not prepare the certificate.');
  context.fillStyle = '#fbfcff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#142c78';
  context.lineWidth = 7;
  context.strokeRect(38, 38, 1524, 1055);
  context.strokeStyle = '#9a7b28';
  context.lineWidth = 2;
  context.strokeRect(56, 56, 1488, 1019);
  context.textAlign = 'center';
  context.fillStyle = '#16347f';
  context.font = '700 29px Arial, sans-serif';
  context.fillText('DALOONLINE ACADEMY', 800, 156);
  context.fillStyle = '#a17b25';
  context.font = '700 19px Arial, sans-serif';
  context.fillText('LEARNING ACHIEVEMENT', 800, 198);
  context.fillStyle = '#17265b';
  context.font = '700 66px Georgia, serif';
  context.fillText('Certificate of Completion', 800, 319);
  context.fillStyle = '#606b86';
  context.font = '26px Arial, sans-serif';
  context.fillText('This certificate is proudly presented to', 800, 395);
  context.fillStyle = '#4d35bb';
  context.font = '700 53px Arial, sans-serif';
  const learnerLines = wrapText(context, certificate.learner, 1250);
  learnerLines.slice(0, 2).forEach((line, index) => context.fillText(line, 800, 474 + index * 62));
  const courseY = 474 + Math.min(learnerLines.length, 2) * 62 + 35;
  context.fillStyle = '#606b86';
  context.font = '25px Arial, sans-serif';
  context.fillText('for successfully completing the course', 800, courseY);
  context.fillStyle = '#17265b';
  context.font = '700 39px Arial, sans-serif';
  const courseLines = wrapText(context, certificate.course, 1280);
  courseLines.slice(0, 2).forEach((line, index) => context.fillText(line, 800, courseY + 68 + index * 48));
  const footerY = Math.min(970, courseY + 230);
  const completed = new Date(certificate.completedAt).toLocaleDateString();
  context.strokeStyle = '#d8dced';
  context.lineWidth = 2;
  context.beginPath(); context.moveTo(230, footerY - 42); context.lineTo(1370, footerY - 42); context.stroke();
  context.textAlign = 'left';
  context.fillStyle = '#17265b'; context.font = '700 24px Arial, sans-serif';
  context.fillText(String(certificate.teacher || 'DaloOnline Academy').slice(0, 52), 240, footerY);
  context.fillText(completed, 1090, footerY);
  context.fillStyle = '#707b94'; context.font = '18px Arial, sans-serif';
  context.fillText('Course instructor', 240, footerY + 31);
  context.fillText('Completion date', 1090, footerY + 31);
  context.textAlign = 'center'; context.font = '16px Arial, sans-serif'; context.fillStyle = '#77819a';
  context.fillText(`Certificate ID · ${certificate.certificateId}`, 800, 1034);

  const image = await canvasBlob(canvas);
  const pdf = pdfWithImage(new Uint8Array(await image.arrayBuffer()), canvas.width, canvas.height);
  const url = URL.createObjectURL(pdf);
  const link = document.createElement('a');
  link.href = url;
  link.download = `DaloOnline-Certificate-${String(certificate.certificateId || 'completion').replace(/[^a-z0-9-]/gi, '-')}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
