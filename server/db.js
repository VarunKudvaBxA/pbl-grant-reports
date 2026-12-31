import mongoose from 'mongoose';
const model = (name) => mongoose.model(name, new mongoose.Schema({}, { strict: false }), name);
export const Response = model('responses'), Finance = model('finance'),
  Performance = model('performance'), Media = model('media');
export const connect = () =>
  mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pbl');
