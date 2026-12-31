import fs from 'fs';
import { parse } from 'csv-parse/sync';
import mongoose from 'mongoose';
import { connect, Response, Finance, Performance, Media } from './db.js';

const read = (f) => parse(fs.readFileSync(new URL(`./data/${f}`, import.meta.url)),
  { columns: true, bom: true, skip_empty_lines: true });
const num = (rows, keys) => rows.map(r => ({ ...r, ...Object.fromEntries(keys.map(k => [k, Number(r[k])])) }));

const responses = ['July', 'August', 'September']
  .flatMap(m => read(`PBL_School_Response_Data_${m}_2025.csv`))
  .map(r => ({
    month: r['Reporting Month'],
    schoolCode: r["What is your school's synthetic school code?"],
    district: r['What is the name of your district?'],
    block: r['Block Details'],
    completed: r['Was the PBL project conducted in your school this month?'] === 'Yes',
    evidence: r['Was evidence submitted for the completed PBL project?'] === 'Yes',
    enrollment: Number(r['Derived: Total enrollment across Classes 6-8']),
    attendance: Number(r['Derived: Total attendance across PBL Science and Math sessions']),
  }));

const sets = [
  [Response, responses],
  [Finance, num(read('01_Grant_Profile_and_Finance.csv'),
    ['approved_budget_units', 'monthly_utilized_units', 'cumulative_utilized_units', 'cumulative_utilization_rate'])],
  [Performance, num(read('02_Grant_Performance_and_Report_Material.csv'),
    ['pbl_completion_rate', 'evidence_submission_rate', 'attendance_rate', 'sampled_school_records'])],
  [Media, read('03_Evidence_and_Media_Index.csv')],
];
await connect();
for (const [Model, rows] of sets) {
  await Model.deleteMany({});
  await Model.insertMany(rows);
  console.log(Model.collection.name, rows.length);
}
await Response.collection.createIndex({ month: 1, district: 1, block: 1 });
await mongoose.disconnect();
