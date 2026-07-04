const config = require('../config/Config');

describe('config/Config', () => {
  it('exposes the expected configuration keys', () => {
    expect(config).toEqual(
      expect.objectContaining({
        capeApiUrl: expect.any(String),
        rabbitMqUrl: expect.any(String),
        mongoUri: expect.any(String),
        jwtSecret: expect.any(String),
        elasticSearchUrl: expect.any(String),
        serverPort: expect.any(Number),
        logLevel: expect.any(String),
      }),
    );
  });

  it('uses a valid mongo connection string', () => {
    expect(config.mongoUri).toMatch(/^mongodb:\/\//);
  });

  it('uses an amqp url for rabbitmq', () => {
    expect(config.rabbitMqUrl).toMatch(/^amqp:\/\//);
  });
});
