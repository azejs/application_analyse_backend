jest.mock('axios');
const axios = require('axios');
const capeService = require('../config/capeService');
const config = require('../config/Config');

const BASE = config.capeApiUrl;

describe('capeService', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    jest.clearAllMocks();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  describe('analyzeFile', () => {
    it('POSTs the file path and returns response data on success', async () => {
      axios.post.mockResolvedValue({ data: { id: 1, status: 'ok' } });

      const result = await capeService.analyzeFile('/tmp/sample.exe');

      expect(axios.post).toHaveBeenCalledWith(`${BASE}/submit/file`, {
        filePath: '/tmp/sample.exe',
      });
      expect(result).toEqual({ id: 1, status: 'ok' });
    });

    it('returns an error object when the request fails', async () => {
      axios.post.mockRejectedValue(new Error('network down'));

      const result = await capeService.analyzeFile('/tmp/sample.exe');

      expect(result).toEqual({ error: 'network down' });
    });
  });

  describe('analyzeUrl', () => {
    it('POSTs the url and returns response data', async () => {
      axios.post.mockResolvedValue({ data: { report: 'clean' } });

      const result = await capeService.analyzeUrl('http://example.com');

      expect(axios.post).toHaveBeenCalledWith(`${BASE}/submit/url`, {
        url: 'http://example.com',
      });
      expect(result).toEqual({ report: 'clean' });
    });

    it('returns an error object on failure', async () => {
      axios.post.mockRejectedValue(new Error('bad url'));
      expect(await capeService.analyzeUrl('x')).toEqual({ error: 'bad url' });
    });
  });

  describe('analyzeDomain', () => {
    it('POSTs the domain and returns response data', async () => {
      axios.post.mockResolvedValue({ data: { ok: true } });

      const result = await capeService.analyzeDomain('example.com');

      expect(axios.post).toHaveBeenCalledWith(`${BASE}/submit/domain`, {
        domain: 'example.com',
      });
      expect(result).toEqual({ ok: true });
    });

    it('returns an error object on failure', async () => {
      axios.post.mockRejectedValue(new Error('dns fail'));
      expect(await capeService.analyzeDomain('x')).toEqual({ error: 'dns fail' });
    });
  });

  describe('analyzeIp', () => {
    it('POSTs the ip and returns response data', async () => {
      axios.post.mockResolvedValue({ data: { ok: true } });

      const result = await capeService.analyzeIp('1.2.3.4');

      expect(axios.post).toHaveBeenCalledWith(`${BASE}/submit/ip`, {
        ip: '1.2.3.4',
      });
      expect(result).toEqual({ ok: true });
    });

    it('returns an error object on failure', async () => {
      axios.post.mockRejectedValue(new Error('ip fail'));
      expect(await capeService.analyzeIp('x')).toEqual({ error: 'ip fail' });
    });
  });

  describe('getAnalysisReport', () => {
    it('GETs the report by id and returns response data', async () => {
      axios.get.mockResolvedValue({ data: { verdict: 'malicious' } });

      const result = await capeService.getAnalysisReport('42');

      expect(axios.get).toHaveBeenCalledWith(`${BASE}/report/42`);
      expect(result).toEqual({ verdict: 'malicious' });
    });

    it('returns an error object on failure', async () => {
      axios.get.mockRejectedValue(new Error('not found'));
      expect(await capeService.getAnalysisReport('42')).toEqual({
        error: 'not found',
      });
    });
  });
});
