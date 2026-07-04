const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');
const elasticsearchPlugin = require('../../shared/elasticsearchPlugin');

const fileSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  size: { type: Number, required: true },
  mime_type: { type: String, required: true },
  hash: { type: String, unique: true },
  gridfs_id: { type: mongoose.Schema.Types.ObjectId, required: true },
  risk_score: { type: Number, default: 0 },
  submitted_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'analyzed', 'failed'],
    default: 'pending',
  },
  uploaded_at: { type: Date, default: Date.now },
  analysis_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Analysis' },
});

fileSchema.plugin(mongoosePaginate);
fileSchema.plugin(elasticsearchPlugin, { indexName: 'files' });

module.exports = mongoose.model('File', fileSchema);
