const express = require('express');

const router = express.Router();
const authenticateJWT = require('../modules/Auth/middleware/authenticateJWT');
const AuthRoutes = require('../modules/Auth/user.routes');
const SubmissionRoutes = require('../modules/Submission/submission.routes');
const AnalysisRoutes = require('../modules/Analysis/analysis.routes');
const FileRoutes = require('../modules/File/file.routes');
const ThreatRoutes = require('../modules/Threat/threat.routes');

router.use('/auth', AuthRoutes);
router.use('/submission', authenticateJWT, SubmissionRoutes);
router.use('/analysis', authenticateJWT, AnalysisRoutes);
router.use('/file', authenticateJWT, FileRoutes);
router.use('/threat', authenticateJWT, ThreatRoutes);

module.exports = router;
