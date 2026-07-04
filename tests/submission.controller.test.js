jest.mock('../modules/Submission/submission.model');
jest.mock('../modules/Analysis/analysis.model');
jest.mock('../config/rabbitmq');
// NB: submission.controller (mis)uses capeService as its elasticsearch service,
// so the capeService mock provides both the analyze* methods and indexDocument.
jest.mock('../config/capeService', () => ({
  analyzeFile: jest.fn(),
  analyzeUrl: jest.fn(),
  analyzeDomain: jest.fn(),
  analyzeIp: jest.fn(),
  indexDocument: jest.fn(),
}));

const Submission = require('../modules/Submission/submission.model');
const Analysis = require('../modules/Analysis/analysis.model');
const capeService = require('../config/capeService');
const rabbitMQ = require('../config/rabbitmq');
const submissionController = require('../modules/Submission/submission.controller');
const { mockRequest, mockResponse } = require('./helpers/mockExpress');

describe('submission.controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capeService.indexDocument.mockResolvedValue(true);
    rabbitMQ.sendMessage.mockResolvedValue(true);
  });

  describe('submitItem', () => {
    const buildSubmission = () => ({
      _id: { toString: () => 'sub-1' },
      save: jest.fn().mockResolvedValue(true),
      toObject: () => ({ id: 'sub-1' }),
    });

    it('handles a file submission end to end', async () => {
      const submission = buildSubmission();
      Submission.create.mockResolvedValue(submission);
      Analysis.create.mockResolvedValue({ _id: 'an-1' });
      capeService.analyzeFile.mockResolvedValue({ verdict: 'clean' });

      const req = mockRequest({
        body: { type: 'file', file: { path: '/tmp/x' }, submitted_by: 'u1' },
      });
      const res = mockResponse();

      await submissionController.submitItem(req, res);

      expect(Submission.create).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'file', file: { path: '/tmp/x' } }),
      );
      expect(capeService.analyzeFile).toHaveBeenCalledWith('/tmp/x');
      expect(Analysis.create).toHaveBeenCalledWith(
        expect.objectContaining({ analysis_type: 'dynamic' }),
      );
      expect(rabbitMQ.sendMessage).toHaveBeenCalledWith('submission_queue', submission);
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('handles a url submission with static analysis type', async () => {
      const submission = buildSubmission();
      Submission.create.mockResolvedValue(submission);
      Analysis.create.mockResolvedValue({ _id: 'an-1' });
      capeService.analyzeUrl.mockResolvedValue({});

      const req = mockRequest({
        body: { type: 'url', url: 'http://x.com', submitted_by: 'u1' },
      });
      const res = mockResponse();

      await submissionController.submitItem(req, res);

      expect(capeService.analyzeUrl).toHaveBeenCalledWith('http://x.com');
      expect(Analysis.create).toHaveBeenCalledWith(
        expect.objectContaining({ analysis_type: 'static' }),
      );
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('routes domain submissions to analyzeDomain', async () => {
      Submission.create.mockResolvedValue(buildSubmission());
      Analysis.create.mockResolvedValue({ _id: 'an-1' });
      capeService.analyzeDomain.mockResolvedValue({});

      const req = mockRequest({
        body: { type: 'domain', domain: 'x.com', submitted_by: 'u1' },
      });
      const res = mockResponse();

      await submissionController.submitItem(req, res);

      expect(capeService.analyzeDomain).toHaveBeenCalledWith('x.com');
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('routes ip submissions to analyzeIp', async () => {
      Submission.create.mockResolvedValue(buildSubmission());
      Analysis.create.mockResolvedValue({ _id: 'an-1' });
      capeService.analyzeIp.mockResolvedValue({});

      const req = mockRequest({
        body: { type: 'ip', ip: '1.2.3.4', submitted_by: 'u1' },
      });
      const res = mockResponse();

      await submissionController.submitItem(req, res);

      expect(capeService.analyzeIp).toHaveBeenCalledWith('1.2.3.4');
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('returns 500 when submission creation fails', async () => {
      Submission.create.mockRejectedValue(new Error('db error'));
      const req = mockRequest({ body: { type: 'file', file: {} } });
      const res = mockResponse();

      await submissionController.submitItem(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ error: 'db error' }),
      );
    });
  });

  describe('getSubmissionById', () => {
    it('returns the submission when found', async () => {
      const submission = { _id: 'sub-1' };
      Submission.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue(submission),
      });
      const req = mockRequest({ params: { id: 'sub-1' } });
      const res = mockResponse();

      await submissionController.getSubmissionById(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(submission);
    });

    it('returns 404 when the submission is not found', async () => {
      Submission.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue(null),
      });
      const req = mockRequest({ params: { id: 'missing' } });
      const res = mockResponse();

      await submissionController.getSubmissionById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('returns 500 on error', async () => {
      Submission.findById.mockReturnValue({
        populate: jest.fn().mockRejectedValue(new Error('boom')),
      });
      const req = mockRequest({ params: { id: 'x' } });
      const res = mockResponse();

      await submissionController.getSubmissionById(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getAllSubmissions', () => {
    it('returns the list of submissions', async () => {
      const submissions = [{ _id: 'a' }, { _id: 'b' }];
      Submission.find.mockReturnValue({
        populate: jest.fn().mockResolvedValue(submissions),
      });
      const req = mockRequest();
      const res = mockResponse();

      await submissionController.getAllSubmissions(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(submissions);
    });

    it('returns 500 on error', async () => {
      Submission.find.mockReturnValue({
        populate: jest.fn().mockRejectedValue(new Error('boom')),
      });
      const req = mockRequest();
      const res = mockResponse();

      await submissionController.getAllSubmissions(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
