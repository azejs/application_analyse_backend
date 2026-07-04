const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');
const elasticsearchPlugin = require('../../shared/elasticsearchPlugin');

const threatSchema = new mongoose.Schema({
  type: { type: String, required: true },
  source: { type: String, required: true },
  threat_level: {
    type: String,
    enum: ['low', 'medium', 'high'],
    required: true,
  },
  risk_score: { type: Number, default: 0 },
  hashes: { type: [String], index: true },
  domains: { type: [String], index: true },
  ips: { type: [String], index: true },
  urls: { type: [String], index: true },
  last_seen: { type: Date, default: Date.now },
});

threatSchema.plugin(mongoosePaginate);
threatSchema.plugin(elasticsearchPlugin, { indexName: 'threats' });

module.exports = mongoose.model('Threat', threatSchema);
