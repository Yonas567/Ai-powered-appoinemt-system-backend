import { Logger, NestMiddleware } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { NextFunction, Request, Response } from 'express';

export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger(LoggerMiddleware.name);

  use(
    request: Request & Record<string, any>,
    response: Response,
    next: NextFunction,
  ) {
    // Todo: use config service to configure what to log on different environments
    const requestTime = new Date().getTime();
    const lifecycleId = randomBytes(16).toString('hex');

    request.lifecycleId = lifecycleId;

    const userAgent = request.get('user-agent') || 'Unknown';
    const ip = request.ip || request.socket.remoteAddress || 'Unknown';

    this.logger.log(`
      Request Lifecycle: ${lifecycleId}
      ${request.method} ${request.url}
      Body: ${JSON.stringify(request.body)}
      Query:${JSON.stringify(request.query)}
      Params:${JSON.stringify(request.params)}
      IP: ${ip}
      User-Agent: ${userAgent}
      `);

    response.on('finish', () => {
      const contentLength = response.get('content-length') || '0';
      const responseTime = new Date().getTime() - requestTime;

      this.logger.log(`
        Response Lifecycle: ${lifecycleId}
        Response Time: ${responseTime}ms
        Content Length: ${contentLength}
        `);
    });

    next();
  }
}
