export async function toPDF(title, rows) {
  const { jsPDF } = await import('jspdf'); const p = new jsPDF(); p.setFontSize(16); p.text(`MT Calculator - ${title}`, 14, 20); p.setFontSize(12)
  rows.forEach((x, i) => p.text(`${x.label}: ${x.value}`, 14, 34 + i * 9)); p.save(`${title.replace(/\W+/g, '-').toLowerCase()}.pdf`)
}
export async function toExcel(title, inputs, rows) {
  const X = await import('xlsx'); const ws = X.utils.aoa_to_sheet([['Inputs'], ...Object.entries(inputs).filter(([k]) => !k.startsWith('__')), [], ['Result'], ...rows.map(x => [x.label, x.value])])
  const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Result'); X.writeFile(wb, `${title.replace(/\W+/g, '-').toLowerCase()}.xlsx`)
}
