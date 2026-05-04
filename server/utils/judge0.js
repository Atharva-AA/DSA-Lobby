const axios = require('axios');

const JDOODLE_URL = 'https://api.jdoodle.com/v1/execute';

const LANGUAGE_MAP = {
  javascript: { language: 'nodejs',  versionIndex: '4' },
  python:     { language: 'python3', versionIndex: '4' },
  cpp:        { language: 'cpp17',   versionIndex: '0' },
  java:       { language: 'java',    versionIndex: '4' },
};

const executeCode = async (code, language, stdin = '') => {
  const langConfig = LANGUAGE_MAP[language];
  if (!langConfig) {
    throw new Error(`Unsupported language: ${language}`);
  }

  if (!process.env.JDOODLE_CLIENT_ID || !process.env.JDOODLE_CLIENT_SECRET) {
    throw new Error(
      'Code execution not configured. Get free credentials at jdoodle.com → API page, then add JDOODLE_CLIENT_ID and JDOODLE_CLIENT_SECRET to server/.env'
    );
  }

  const response = await axios.post(
    JDOODLE_URL,
    {
      clientId:     process.env.JDOODLE_CLIENT_ID,
      clientSecret: process.env.JDOODLE_CLIENT_SECRET,
      script:       code,
      stdin:        stdin || '',
      language:     langConfig.language,
      versionIndex: langConfig.versionIndex,
    },
    {
      headers: { 'Content-Type': 'application/json' },
      timeout: 15000,
    }
  );

  const { output, statusCode } = response.data;
  const isSuccess = statusCode === 200;

  return {
    output:   isSuccess ? (output || '').trim() : '',
    error:    !isSuccess ? (output || 'Execution failed').trim() : '',
    status:   isSuccess ? 'Accepted' : 'Runtime Error',
    statusId: isSuccess ? 3 : 11,
  };
};

module.exports = { executeCode, LANGUAGE_MAP };
