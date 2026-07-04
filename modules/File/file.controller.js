const mongoose = require('mongoose');
const File = require('./file.model');
const Analysis = require('../Analysis/analysis.model');
const capeService = require('../../config/capeService');
const rabbitMQ = require('../../config/rabbitmq');
const elasticsearchService = require('../../config/elasticsearch');
const asyncHandler = require('../../shared/asyncHandler');

const conn = mongoose.connection;
conn.once('open', () => {
  // eslint-disable-next-line no-unused-vars
  const gfs = new mongoose.mongo.GridFSBucket(conn.db, { bucketName: 'uploads' });
});

exports.uploadFile = asyncHandler(async (req, res) => {
  const {
    filename, size, mime_type, submitted_by,
  } = req.body;
  const file = await File.create({
    filename, size, mime_type, submitted_by, status: 'pending',
  });

  await elasticsearchService.indexDocument('files', file._id.toString(), file.toObject());

  res.status(201).json({ message: 'Fichier uploadé avec succès', file });
});

exports.getFileById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const file = await File.findById(id).populate('analysis_id');
  if (!file) {
    return res.status(404).json({ message: 'Fichier non trouvé' });
  }
  return res.status(200).json(file);
});

exports.analyzeFile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const file = await File.findById(id);
  if (!file) {
    return res.status(404).json({ message: 'Fichier non trouvé' });
  }

  const analysisResult = await capeService.analyzeFile(file.filename);
  const analysis = await Analysis.create({
    submission_id: id,
    analysis_type: 'dynamic',
    results: analysisResult,
    threat_level: analysisResult.threat_level || 'medium',
    risk_score: analysisResult.risk_score || 50,
  });

  file.status = 'analyzed';
  file.analysis_id = analysis._id;
  await file.save();

  await rabbitMQ.sendMessage('analysis_queue', {
    fileId: file._id,
    analysisId: analysis._id,
  });

  await elasticsearchService.indexDocument('files', file._id.toString(), file.toObject());

  return res.status(200).json({ message: 'Analyse effectuée', analysis });
});
