import express from 'express';
import { fileURLToPath } from 'url';
import { connect, Response, Finance, Performance, Media } from './db.js';
const app = express();
app.use('/images', express.static(fileURLToPath(new URL('./data/images', import.meta.url))));
app.use(express.static(fileURLToPath(new URL('../client/dist', import.meta.url))));
const route = (path, fn) => app.get(path, (req, res, next) => fn(req, res).catch(next));
route('/api/grants', async (req, res) =>
  res.json(await Performance.find().sort({ grant_id: 1, reporting_month: 1 }).lean()));

route('/api/grants/:id/:month', async (req, res) => {
  const { id, month } = req.params;
  const q = { grant_id: id, reporting_month: month };
  const report = await Performance.findOne(q).lean();
  if (!report) return res.status(404).json({ error: 'No report for this grant and month' });
  const districts = report.covered_districts.split(';').map(s => s.trim());
  const by = (field) => Response.aggregate([
    { $match: { month, district: { $in: districts } } },
    { $group: { _id: `$${field}`, district: { $first: '$district' }, schools: { $sum: 1 },
      completed: { $sum: { $cond: ['$completed', 1, 0] } },
      evidence: { $sum: { $cond: ['$evidence', 1, 0] } },
      enrollment: { $sum: '$enrollment' }, attendance: { $sum: '$attendance' } } },
    { $project: { district: 1, schools: 1,
      completion: { $divide: ['$completed', '$schools'] },
      evidenceRate: { $divide: ['$evidence', '$schools'] },
      // two sessions (Science, Math) per enrolled student
      attendanceRate: { $cond: [{ $gt: ['$enrollment', 0] },
        { $divide: ['$attendance', { $multiply: ['$enrollment', 2] }] }, 0] } } },
    { $sort: { completion: 1, evidenceRate: 1 } },
  ]);
  const [finance, media, byDistrict, byBlock] = await Promise.all([
    Finance.find(q).lean(), Media.find(q).lean(), by('district'), by('block')]);
  res.json({ report, finance, media, byDistrict, byBlock });
});

app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Server error' }); });
await connect();
app.listen(process.env.PORT || 4000, () => console.log('API running'));
