const Analysis = require('./analysis.model');
const capeService = require('../../config/capeService');
const elasticsearchService = require('../../config/elasticsearch');
const asyncHandler = require('../../shared/asyncHandler');

exports.getAnalysisResult = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const results = await capeService.getAnalysisReport(id);

  const analysis = await Analysis.findByIdAndUpdate(id, {
    results,
    threat_level: results.threat_level || 'medium',
    risk_score: results.risk_score || 50,
  }, { new: true });

  if (!analysis) {
    return res.status(404).json({ message: 'Analyse non trouvée' });
  }

  await elasticsearchService.indexDocument(
    'analyses',
    analysis._id.toString(),
    analysis.toObject(),
  );

  return res.status(200).json(analysis);
});

exports.getAllAnalyses = asyncHandler(async (req, res) => {
  const analyses = await Analysis.find().populate('submission_id detected_threats');
  res.status(200).json(analyses);
});

exports.deleteAnalysis = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const deletedAnalysis = await Analysis.findByIdAndDelete(id);
  if (!deletedAnalysis) {
    return res.status(404).json({ message: 'Analyse non trouvée' });
  }

  await elasticsearchService.deleteDocument('analyses', id);

  return res.status(200).json({ message: 'Analyse supprimée avec succès' });
});
