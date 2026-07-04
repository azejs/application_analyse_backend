const Threat = require('./threat.model');
const elasticsearchService = require('../../config/elasticsearch');
const asyncHandler = require('../../shared/asyncHandler');

exports.createThreat = asyncHandler(async (req, res) => {
  const {
    type, source, threat_level, hashes, domains, ips, urls,
  } = req.body;
  const threat = await Threat.create({
    type, source, threat_level, hashes, domains, ips, urls,
  });

  await elasticsearchService.indexDocument(
    'threats',
    threat._id.toString(),
    threat.toObject(),
  );

  res.status(201).json({ message: 'Menace stockée avec succès', threat });
});

exports.getThreatById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const threat = await Threat.findById(id);
  if (!threat) {
    return res.status(404).json({ message: 'Menace non trouvée' });
  }
  return res.status(200).json(threat);
});

exports.getAllThreats = asyncHandler(async (req, res) => {
  const threats = await Threat.find();
  res.status(200).json(threats);
});

exports.deleteThreat = asyncHandler(async (req, res) => {
  const { id } = req.params;
  await Threat.findByIdAndDelete(id);

  await elasticsearchService.deleteDocument('threats', id);

  res.status(200).json({ message: 'Menace supprimée avec succès' });
});
