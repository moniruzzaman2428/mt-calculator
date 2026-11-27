import { evaluate, format, fraction, add, subtract, multiply, divide } from 'mathjs'
const fmt = n => Number.isFinite(n) ? String(Math.round(n * 1e4) / 1e4) : '—'
const r = (label, value) => ({ label, value: typeof value === 'number' ? fmt(value) : String(value) })
const num = (v, k, min = -Infinity) => {
  const s = String(v[k] ?? '').trim(), x = Number(s)
  if (s === '' || !Number.isFinite(x)) throw new Error(`Enter a valid number for "${k}"`)
  if (x < min) throw new Error(`"${k}" must be at least ${min}`)
  return x
}
const F = (k, en, bn, def = '') => ({ k, en, bn, def, type: 'number' })
const S = (k, en, bn, opts, def) => ({ k, en, bn, type: 'select', opts, def: def ?? (Array.isArray(opts[0]) ? opts[0][0] : opts[0]) })
const T = (k, en, bn, def = '') => ({ k, en, bn, type: 'text', def })
const A = (k, en, bn, def = '') => ({ k, en, bn, type: 'area', def })
const D = (k, en, bn, def = '') => ({ k, en, bn, type: 'date', def })
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean)
const units = (slug, en, bn, d, map, def) => ({
  slug, cat: 'converter', en, bn, d,
  fields: [F('value', 'Value', 'মান', '1'), S('from', 'From', 'থেকে', Object.keys(map), def)],
  run: v => { const b = num(v, 'value') * map[v.from]; return Object.entries(map).map(([u, m]) => r(u, b / m)) }
})
const GP = { 'A+': 5, A: 4, 'A-': 3.5, B: 3, C: 2, D: 1, F: 0 }
const CURS = ['USD', 'BDT', 'EUR', 'GBP', 'INR', 'SAR', 'AED', 'JPY', 'CAD', 'AUD', 'MYR', 'SGD', 'CNY']
const expr = (angle) => v => {
  const e = String(v.expr || '').trim(); if (!e) throw new Error('Enter an expression')
  const k = angle && v.angle === 'deg' ? Math.PI / 180 : 1
  const scope = angle && v.angle === 'deg' ? { sin: x => Math.sin(x * k), cos: x => Math.cos(x * k), tan: x => Math.tan(x * k) } : {}
  let out; try { out = evaluate(e, scope) } catch (x) { throw new Error('Invalid expression: ' + x.message) }
  if (typeof out === 'function' || out === undefined) throw new Error('Invalid expression')
  return [r('Result', format(out, { precision: 12 }))]
}
export const CATS = ['general', 'academic', 'finance', 'converter']
export const CALCS = [
  { slug: 'basic-calculator', cat: 'general', en: 'Basic Calculator', bn: 'বেসিক ক্যালকুলেটর', d: 'Add, subtract, multiply and divide. Example: (12+8)*3/4', fields: [T('expr', 'Expression', 'এক্সপ্রেশন', '(12+8)*3/4')], run: expr(false) },
  { slug: 'scientific-calculator', cat: 'general', en: 'Scientific Calculator', bn: 'বৈজ্ঞানিক ক্যালকুলেটর', d: 'sin, cos, tan, log, sqrt, pi, powers. Example: sin(30)+sqrt(16)+2^3', fields: [T('expr', 'Expression', 'এক্সপ্রেশন', 'sin(30)+sqrt(16)+2^3'), S('angle', 'Angle unit', 'কোণের একক', [['deg', 'Degrees'], ['rad', 'Radians']])], run: expr(true) },
  { slug: 'equation-solver', cat: 'general', en: 'Equation Solver', bn: 'সমীকরণ সমাধানকারী', d: 'Solve ax² + bx + c = 0 (linear or quadratic).', fields: [F('a', 'a', 'a', '1'), F('b', 'b', 'b', '-3'), F('c', 'c', 'c', '2')], run: v => {
    const a = num(v, 'a'), b = num(v, 'b'), c = num(v, 'c')
    if (a === 0) { if (b === 0) throw new Error('Not an equation: a and b are both 0'); return [r('x', -c / b)] }
    const D = b * b - 4 * a * c
    if (D >= 0) return [r('Discriminant', D), r('x₁', (-b + Math.sqrt(D)) / (2 * a)), r('x₂', (-b - Math.sqrt(D)) / (2 * a))]
    const re = -b / (2 * a), im = Math.sqrt(-D) / (2 * a)
    return [r('Discriminant', D), r('x₁', `${fmt(re)} + ${fmt(Math.abs(im))}i`), r('x₂', `${fmt(re)} − ${fmt(Math.abs(im))}i`)]
  } },
  { slug: 'fraction-calculator', cat: 'general', en: 'Fraction Calculator', bn: 'ভগ্নাংশ ক্যালকুলেটর', d: 'Add, subtract, multiply or divide fractions like 3/4 and 1/2.', fields: [T('a', 'First fraction', 'প্রথম ভগ্নাংশ', '3/4'), S('op', 'Operation', 'অপারেশন', ['+', '-', '×', '÷']), T('b', 'Second fraction', 'দ্বিতীয় ভগ্নাংশ', '1/2')], run: v => {
    let A, B; try { A = fraction(v.a.trim()); B = fraction(v.b.trim()) } catch { throw new Error('Enter fractions like 3/4 or 2') }
    if (v.op === '÷' && B.n === 0) throw new Error('Cannot divide by zero')
    const R = { '+': add, '-': subtract, '×': multiply, '÷': divide }[v.op](A, B)
    return [r('Fraction', format(R, { fraction: 'ratio' })), r('Decimal', Number(R.valueOf()))]
  } },
  { slug: 'percentage-calculator', cat: 'general', en: 'Percentage Calculator', bn: 'শতকরা ক্যালকুলেটর', d: 'Find a percentage of a number, what percent one number is of another, or percentage change.', fields: [S('mode', 'Mode', 'ধরন', [['of', 'X% of Y'], ['is', 'X is what % of Y'], ['change', '% change from X to Y']]), F('x', 'X', 'X', '15'), F('y', 'Y', 'Y', '200')], run: v => {
    const x = num(v, 'x'), y = num(v, 'y')
    if (v.mode === 'of') return [r('Result', x / 100 * y)]
    if (v.mode === 'is') { if (y === 0) throw new Error('Y cannot be 0'); return [r('Percent', x / y * 100)] }
    if (x === 0) throw new Error('X cannot be 0'); return [r('Change %', (y - x) / x * 100)]
  } },
  { slug: 'gpa-calculator', cat: 'academic', en: 'GPA Calculator Bangladesh', bn: 'জিপিএ ক্যালকুলেটর', d: 'Calculate GPA with the Bangladesh grading scale (A+ = 5.00). Enter one subject per line as Grade,Credit.', fields: [A('rows', 'Subjects (Grade,Credit per line)', 'বিষয় (প্রতি লাইনে গ্রেড,ক্রেডিট)', 'A+,3\nA,3\nB,4')], run: v => {
    let c = 0, p = 0, fail = false; const L = lines(v.rows); if (!L.length) throw new Error('Add at least one subject')
    for (const l of L) { const [g, cr] = l.split(',').map(x => x.trim()), gp = GP[(g || '').toUpperCase()], k = Number(cr); if (gp === undefined || !(k > 0)) throw new Error(`Invalid line "${l}". Use Grade,Credit like A+,3`); c += k; p += gp * k; if (gp === 0) fail = true }
    return [r('GPA', fail ? 0 : Math.round(p / c * 100) / 100), r('Total credits', c), r('Status', fail ? 'Fail (F grade)' : 'Pass')]
  } },
  { slug: 'cgpa-calculator', cat: 'academic', en: 'CGPA Calculator', bn: 'সিজিপিএ ক্যালকুলেটর', d: 'Combine semester results. Enter one semester per line as GPA,Credits.', fields: [A('rows', 'Semesters (GPA,Credits per line)', 'সেমিস্টার (প্রতি লাইনে GPA,ক্রেডিট)', '3.75,18\n3.50,20')], run: v => {
    let c = 0, p = 0; const L = lines(v.rows); if (!L.length) throw new Error('Add at least one semester')
    for (const l of L) { const [g, cr] = l.split(',').map(Number); if (!(g >= 0 && g <= 5) || !(cr > 0)) throw new Error(`Invalid line "${l}". GPA must be 0–5, credits above 0`); c += cr; p += g * cr }
    return [r('CGPA', Math.round(p / c * 100) / 100), r('Total credits', c)]
  } },
  { slug: 'grade-converter', cat: 'academic', en: 'Grade Converter', bn: 'গ্রেড রূপান্তর', d: 'Convert marks percentage to a letter grade and grade point (Bangladesh SSC/HSC scale).', fields: [F('pct', 'Percentage', 'শতকরা নম্বর', '82')], run: v => {
    const p = num(v, 'pct', 0); if (p > 100) throw new Error('Percentage cannot exceed 100')
    const t = [[80, 'A+', 5], [70, 'A', 4], [60, 'A-', 3.5], [50, 'B', 3], [40, 'C', 2], [33, 'D', 1], [0, 'F', 0]].find(x => p >= x[0])
    return [r('Grade', t[1]), r('Grade point', t[2])]
  } },
  { slug: 'age-calculator', cat: 'academic', en: 'Age Calculator', bn: 'বয়স ক্যালকুলেটর', d: 'Find exact age in years, months and days. Leave the second date empty to use today.', fields: [D('dob', 'Date of birth', 'জন্ম তারিখ', '2000-01-15'), D('asof', 'Age at date (optional)', 'যে তারিখে (ঐচ্ছিক)')], run: v => {
    const b = new Date(v.dob), t = v.asof ? new Date(v.asof) : new Date()
    if (isNaN(b) || isNaN(t)) throw new Error('Enter a valid date of birth'); if (b > t) throw new Error('Date of birth is in the future')
    let y = t.getFullYear() - b.getFullYear(), m = t.getMonth() - b.getMonth(), d = t.getDate() - b.getDate()
    if (d < 0) { m--; d += new Date(t.getFullYear(), t.getMonth(), 0).getDate() } if (m < 0) { y--; m += 12 }
    return [r('Age', `${y} years ${m} months ${d} days`), r('Total days', Math.floor((t - b) / 864e5))]
  } },
  { slug: 'marks-calculator', cat: 'academic', en: 'Marks Calculator', bn: 'মার্কস ক্যালকুলেটর', d: 'Check percentage and pass or fail status, and marks needed to pass.', fields: [F('got', 'Marks obtained', 'প্রাপ্ত নম্বর', '65'), F('total', 'Total marks', 'পূর্ণমান', '100'), F('pass', 'Pass percentage', 'পাস শতকরা', '33')], run: v => {
    const g = num(v, 'got', 0), t = num(v, 'total', 1), p = num(v, 'pass', 0); if (g > t) throw new Error('Obtained marks exceed total')
    const need = Math.ceil(t * p / 100); return [r('Percentage', g / t * 100), r('Status', g >= need ? 'Pass' : 'Fail'), r('Marks needed to pass', need), r('Extra marks needed', Math.max(0, need - g))]
  } },
  { slug: 'emi-calculator', cat: 'finance', en: 'EMI Calculator', bn: 'ইএমআই ক্যালকুলেটর', d: 'Monthly loan instalment, total interest and total payment.', fields: [F('p', 'Loan amount', 'ঋণের পরিমাণ', '500000'), F('rate', 'Annual interest %', 'বার্ষিক সুদ %', '10'), F('n', 'Months', 'মাস', '24')], run: v => {
    const P = num(v, 'p', 1), R = num(v, 'rate', 0), n = num(v, 'n', 1), i = R / 1200
    const emi = i === 0 ? P / n : P * i * (1 + i) ** n / ((1 + i) ** n - 1)
    return [r('Monthly EMI', emi), r('Total payment', emi * n), r('Total interest', emi * n - P)]
  } },
  { slug: 'fd-calculator', cat: 'finance', en: 'Fixed Deposit Calculator', bn: 'এফডি / সঞ্চয়পত্র ক্যালকুলেটর', d: 'Maturity amount and profit on a fixed deposit with compound interest.', fields: [F('p', 'Deposit', 'জমা', '100000'), F('rate', 'Annual rate %', 'বার্ষিক হার %', '8'), F('t', 'Years', 'বছর', '5'), S('n', 'Compounding', 'চক্রবৃদ্ধি', [['1', 'Yearly'], ['4', 'Quarterly'], ['12', 'Monthly']])], run: v => {
    const P = num(v, 'p', 1), R = num(v, 'rate', 0), t = num(v, 't', 0), n = Number(v.n), M = P * (1 + R / 100 / n) ** (n * t)
    return [r('Maturity amount', M), r('Profit', M - P)]
  } },
  { slug: 'profit-loss-calculator', cat: 'finance', en: 'Profit & Loss Calculator', bn: 'লাভ-ক্ষতি ক্যালকুলেটর', d: 'Profit or loss amount and percentage from cost and selling price.', fields: [F('cost', 'Cost price', 'ক্রয়মূল্য', '800'), F('sell', 'Selling price', 'বিক্রয়মূল্য', '1000')], run: v => {
    const c = num(v, 'cost', 0.0001), s = num(v, 'sell', 0), d = s - c
    return [r(d >= 0 ? 'Profit' : 'Loss', Math.abs(d)), r(d >= 0 ? 'Profit %' : 'Loss %', Math.abs(d) / c * 100)]
  } },
  { slug: 'discount-calculator', cat: 'finance', en: 'Discount Calculator', bn: 'ডিসকাউন্ট ক্যালকুলেটর', d: 'Price after discount and the amount you save.', fields: [F('price', 'Original price', 'আসল দাম', '2500'), F('disc', 'Discount %', 'ছাড় %', '20')], run: v => {
    const p = num(v, 'price', 0), d = num(v, 'disc', 0); if (d > 100) throw new Error('Discount cannot exceed 100%')
    return [r('Final price', p * (1 - d / 100)), r('You save', p * d / 100)]
  } },
  { slug: 'vat-calculator', cat: 'finance', en: 'VAT & Tax Calculator', bn: 'ভ্যাট ও ট্যাক্স ক্যালকুলেটর', d: 'Add VAT to a price or remove VAT from a VAT-inclusive price.', fields: [F('amt', 'Amount', 'পরিমাণ', '1000'), F('rate', 'VAT %', 'ভ্যাট %', '15'), S('mode', 'Mode', 'ধরন', [['add', 'Add VAT'], ['remove', 'Remove VAT']])], run: v => {
    const a = num(v, 'amt', 0), q = num(v, 'rate', 0)
    if (v.mode === 'add') return [r('VAT', a * q / 100), r('Total with VAT', a * (1 + q / 100))]
    return [r('Price without VAT', a / (1 + q / 100)), r('VAT included', a - a / (1 + q / 100))]
  } },
  { slug: 'currency-converter', cat: 'finance', en: 'Currency Converter', bn: 'কারেন্সি রূপান্তর', d: 'Convert currencies using live exchange rates (open.er-api.com).', rates: true, fields: [F('amt', 'Amount', 'পরিমাণ', '1'), S('from', 'From', 'থেকে', CURS, 'USD'), S('to', 'To', 'এতে', CURS, 'BDT')], run: v => {
    const a = num(v, 'amt', 0), R = v.__rates; if (!R) throw new Error('Exchange rates are not loaded yet. Check your connection and try again')
    const out = a / R[v.from] * R[v.to]; return [r(`${v.from} → ${v.to}`, out), r('Rate', R[v.to] / R[v.from])]
  } },
  { slug: 'gold-silver-calculator', cat: 'finance', en: 'Gold & Silver Price Calculator', bn: 'স্বর্ণ ও রূপার দাম ক্যালকুলেটর', d: 'Total price from weight and today’s market price per vori (1 vori = 11.664 g). Enter the price from your local market.', fields: [F('w', 'Weight', 'ওজন', '2'), S('unit', 'Weight unit', 'একক', [['vori', 'Vori'], ['gram', 'Gram']]), F('price', 'Price per vori', 'প্রতি ভরির দাম', '100000'), F('making', 'Making charge %', 'মজুরি %', '5')], run: v => {
    const w = num(v, 'w', 0), p = num(v, 'price', 0), m = num(v, 'making', 0), vori = v.unit === 'gram' ? w / 11.664 : w
    return [r('Metal value', vori * p), r('Making charge', vori * p * m / 100), r('Total', vori * p * (1 + m / 100)), r('Weight (grams)', vori * 11.664)]
  } },
  { slug: 'land-calculator', cat: 'converter', en: 'Land Measurement Converter', bn: 'জমি পরিমাপ রূপান্তর (কাঠা, বিঘা, শতাংশ)', d: 'Convert katha, bigha, shotangsho (decimal), acre and square feet (1 katha = 720 sq ft, 1 bigha = 20 katha).', fields: [F('value', 'Value', 'মান', '1'), S('from', 'From', 'থেকে', ['Katha', 'Bigha', 'Shotangsho', 'Acre', 'Square feet', 'Square meter'])], run: v => {
    const M = { Katha: 720, Bigha: 14400, Shotangsho: 435.6, Acre: 43560, 'Square feet': 1, 'Square meter': 10.7639 }
    const b = num(v, 'value', 0) * M[v.from]; return Object.entries(M).map(([u, m]) => r(u, b / m))
  } },
  units('length-converter', 'Length Converter', 'দৈর্ঘ্য রূপান্তর', 'Convert meters, feet, inches, kilometers and miles.', { Meter: 1, Kilometer: 1000, Centimeter: 0.01, Feet: 0.3048, Inch: 0.0254, Mile: 1609.344 }, 'Meter'),
  units('weight-converter', 'Weight Converter', 'ওজন রূপান্তর', 'Convert kilograms, grams, pounds and ounces.', { Kilogram: 1, Gram: 0.001, Pound: 0.45359237, Ounce: 0.028349523, 'Metric ton': 1000 }, 'Kilogram'),
  { slug: 'temperature-converter', cat: 'converter', en: 'Temperature Converter', bn: 'তাপমাত্রা রূপান্তর', d: 'Convert Celsius, Fahrenheit and Kelvin.', fields: [F('value', 'Value', 'মান', '25'), S('from', 'From', 'থেকে', ['Celsius', 'Fahrenheit', 'Kelvin'])], run: v => {
    const x = num(v, 'value'), c = v.from === 'Celsius' ? x : v.from === 'Fahrenheit' ? (x - 32) * 5 / 9 : x - 273.15
    if (c < -273.15) throw new Error('Below absolute zero'); return [r('Celsius', c), r('Fahrenheit', c * 9 / 5 + 32), r('Kelvin', c + 273.15)]
  } },
  units('storage-converter', 'Digital Storage Converter', 'ডিজিটাল স্টোরেজ রূপান্তর', 'Convert bytes, KB, MB, GB and TB (1 KB = 1024 bytes).', { Byte: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 }, 'MB')
]
export const bySlug = s => CALCS.find(c => c.slug === s)
export const toText = rows => rows.map(x => `${x.label}: ${x.value}`).join('\n')
const FORMULA = {
  'basic-calculator': 'Supports + − × ÷ ^ and brackets, following BODMAS order.',
  'scientific-calculator': 'sin, cos, tan use the selected angle unit. log(x) is natural log, log(x, 10) is base 10, n! is factorial.',
  'equation-solver': 'x = (−b ± √(b² − 4ac)) ÷ 2a. If the discriminant is negative, the roots are complex.',
  'fraction-calculator': 'Results are reduced to lowest terms automatically, e.g. 3/4 + 1/2 = 5/4.',
  'percentage-calculator': 'X% of Y = X ÷ 100 × Y. Percent change = (Y − X) ÷ X × 100.',
  'gpa-calculator': 'GPA = Σ(grade point × credit) ÷ Σ credit. A+ 5.00 · A 4.00 · A− 3.50 · B 3.00 · C 2.00 · D 1.00 · F 0.00. Any F makes the GPA 0.',
  'cgpa-calculator': 'CGPA = Σ(semester GPA × credits) ÷ Σ credits.',
  'grade-converter': 'A+ 80–100 · A 70–79 · A− 60–69 · B 50–59 · C 40–49 · D 33–39 · F below 33.',
  'age-calculator': 'Exact difference between the two dates in years, months and days.',
  'marks-calculator': 'Percentage = obtained ÷ total × 100. Pass marks = total × pass% ÷ 100, rounded up.',
  'emi-calculator': 'EMI = P × r × (1+r)ⁿ ÷ ((1+r)ⁿ − 1), where r = annual rate ÷ 12 ÷ 100 and n = months.',
  'fd-calculator': 'Maturity = P × (1 + r ÷ n)^(n × t), r = annual rate as a decimal, n = compounding per year.',
  'profit-loss-calculator': 'Profit % = (selling − cost) ÷ cost × 100.',
  'discount-calculator': 'Final price = price × (1 − discount ÷ 100).',
  'vat-calculator': 'With VAT = amount × (1 + rate ÷ 100). Without VAT = amount ÷ (1 + rate ÷ 100).',
  'currency-converter': 'Result = amount ÷ rate(from) × rate(to), using live rates from open.er-api.com.',
  'gold-silver-calculator': 'Total = vori × price per vori × (1 + making charge ÷ 100). 1 vori = 11.664 g.',
  'land-calculator': '1 bigha = 20 katha = 14,400 sq ft · 1 katha = 720 sq ft · 1 shotangsho = 435.6 sq ft · 1 acre = 43,560 sq ft.',
  'length-converter': 'Every unit is converted through meters.',
  'weight-converter': 'Every unit is converted through kilograms.',
  'temperature-converter': '°F = °C × 9/5 + 32 · K = °C + 273.15.',
  'storage-converter': 'Binary units: 1 KB = 1024 bytes, 1 MB = 1024 KB.'
}
CALCS.forEach(c => { c.f = FORMULA[c.slug] })
