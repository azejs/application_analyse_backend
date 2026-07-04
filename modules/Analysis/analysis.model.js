const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');
const elasticsearchPlugin = require('../../shared/elasticsearchPlugin');

const analysisSchema = new mongoose.Schema({
  submission_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Submission',
    required: true,
  },
  scan_date: {
    type: Date,
    default: Date.now,
  },
  analysis_type: {
    type: String,
    enum: ['static', 'dynamic'],
    required: true,
  },
  results: {
    type: Object,
    required: true,
  },
  threat_level: {
    type: String,
    enum: ['low', 'medium', 'high'],
    required: true,
  },
  risk_score: {
    type: Number,
    default: 0,
  },
  detected_threats: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Threat',
  }],
});

analysisSchema.plugin(mongoosePaginate);
analysisSchema.plugin(elasticsearchPlugin, { indexName: 'analyses' });

module.exports = mongoose.model('Analysis', analysisSchema);
