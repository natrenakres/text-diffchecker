export async function exportDiffToPDF(element: HTMLElement): Promise<void> {
  // Dynamic imports to avoid SSR issues
  const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
    import('jspdf'),
    import('html2canvas')
  ]);

  // Create a temporary clone for PDF export with CSS overrides
  const originalElement = element;
  const clone = originalElement.cloneNode(true) as HTMLElement;
  
  // Add CSS overrides to fix color function issues
  const style = document.createElement('style');
  style.textContent = `
    .pdf-export * {
      background-color: white !important;
      color: black !important;
      border-color: #d1d5db !important;
    }
    .pdf-export .bg-red-50 { background-color: #fef2f2 !important; }
    .pdf-export .bg-green-50 { background-color: #f0fdf4 !important; }
    .pdf-export .bg-neutral-50 { background-color: #fafafa !important; }
    .pdf-export .bg-red-200\\/70 { background-color: #fecaca !important; }
    .pdf-export .bg-green-200\\/70 { background-color: #bbf7d0 !important; }
    .pdf-export .text-neutral-500 { color: #6b7280 !important; }
    .pdf-export .text-neutral-800 { color: #1f2937 !important; }
    .pdf-export .text-red-700 { color: #b91c1c !important; }
    .pdf-export .text-green-700 { color: #15803d !important; }
    .pdf-export .text-red-900 { color: #7f1d1d !important; }
    .pdf-export .text-green-900 { color: #14532d !important; }
    .pdf-export .border-red-400 { border-color: #f87171 !important; }
    .pdf-export .border-green-400 { border-color: #4ade80 !important; }
    .pdf-export .border-neutral-300 { border-color: #d1d5db !important; }
  `;
  
  clone.classList.add('pdf-export');
  clone.style.position = 'absolute';
  clone.style.left = '-9999px';
  clone.style.top = '0';
  clone.style.width = originalElement.offsetWidth + 'px';
  clone.style.height = originalElement.offsetHeight + 'px';
  document.body.appendChild(clone);
  document.head.appendChild(style);

  // Wait a bit for the clone to render properly
  await new Promise(resolve => setTimeout(resolve, 100));

  const canvas = await html2canvas(clone, {
    scale: 1,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
    width: originalElement.offsetWidth,
    height: originalElement.offsetHeight
  });

  // Clean up
  document.body.removeChild(clone);
  document.head.removeChild(style);

  // Verify canvas has content
  if (canvas.width === 0 || canvas.height === 0) {
    throw new Error('Canvas is empty');
  }

  const imgData = canvas.toDataURL('image/png', 1.0);
  
  // Verify the data URL is valid
  if (!imgData.startsWith('data:image/png;base64,')) {
    throw new Error('Invalid PNG data generated');
  }

  const pdf = new jsPDF('p', 'mm', 'a4');
  
  const imgWidth = 190; // A4 portrait width with margins
  const pageHeight = 277; // A4 portrait height with margins
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  let heightLeft = imgHeight;

  let position = 10; // Top margin

  pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  while (heightLeft >= 0) {
    position = heightLeft - imgHeight + 10;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  const filename = `diff-${new Date().toISOString().split('T')[0]}.pdf`;
  pdf.save(filename);
}
