const axios = require("axios");
const config = require("./Config");

const CAPE_API_URL = config.capeApiUrl;

exports.analyzeFile = async (filePath) => {
    try {
        const response = await axios.post(`${CAPE_API_URL}/submit/file`, { filePath });
        return response.data;
    } catch (error) {
        const err = new Error(`CAPE file analysis failed: ${error.message}`);
        err.statusCode = error.response?.status || 502;
        throw err;
    }
};

exports.analyzeUrl = async (url) => {
    try {
        const response = await axios.post(`${CAPE_API_URL}/submit/url`, { url });
        return response.data;
    } catch (error) {
        const err = new Error(`CAPE URL analysis failed: ${error.message}`);
        err.statusCode = error.response?.status || 502;
        throw err;
    }
};

exports.analyzeDomain = async (domain) => {
    try {
        const response = await axios.post(`${CAPE_API_URL}/submit/domain`, { domain });
        return response.data;
    } catch (error) {
        const err = new Error(`CAPE domain analysis failed: ${error.message}`);
        err.statusCode = error.response?.status || 502;
        throw err;
    }
};

exports.analyzeIp = async (ip) => {
    try {
        const response = await axios.post(`${CAPE_API_URL}/submit/ip`, { ip });
        return response.data;
    } catch (error) {
        const err = new Error(`CAPE IP analysis failed: ${error.message}`);
        err.statusCode = error.response?.status || 502;
        throw err;
    }
};

exports.getAnalysisReport = async (id) => {
    try {
        const response = await axios.get(`${CAPE_API_URL}/report/${id}`);
        return response.data;
    } catch (error) {
        const err = new Error(`CAPE report retrieval failed: ${error.message}`);
        err.statusCode = error.response?.status || 502;
        throw err;
    }
};