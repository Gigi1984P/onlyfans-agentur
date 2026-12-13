import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';

let redis: Redis | null = null;

try {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token && url.startsWith('https://')) {
    redis = new Redis({ url, token });
  }
} catch {
  redis = null;
}

export interface RateLimitConfig {
  maxRequests: number;
  windowSeconds: number;
  keyPrefix?: string;
}

const DEFAULT_CONFIG: RateLimitConfig = {
  maxRequests: 100,
  windowSeconds: 60,
  keyPrefix: 'ratelimit',
};

export async function checkRateLimit(
  identifier: string,
  config: Partial<RateLimitConfig> = {}
): Promise<{
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}> {
  const { maxRequests, windowSeconds, keyPrefix } = { ...DEFAULT_CONFIG, ...config };

  // Ohne Redis: Rate-Limiting deaktiviert (alle Anfragen erlaubt)
  if (!redis) {
    return { allowed: true, limit: maxRequests, remaining: maxRequests - 1, resetAt: Date.now() + windowSeconds * 1000 };
  }

  const key = `${keyPrefix}:${identifier}`;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;

  // Get current count
  const current = await redis.get<number>(key);
  const count = current || 0;

  if (count >= maxRequests) {
    const ttl = await redis.ttl(key);
    return {
      allowed: false,
      limit: maxRequests,
      remaining: 0,
      resetAt: now + ttl * 1000,
    };
  }

  // Increment and set expiry if new
  const pipeline = redis.pipeline();
  pipeline.incr(key);
  if (count === 0) {
    pipeline.expire(key, windowSeconds);
  }
  await pipeline.exec();

  return {
    allowed: true,
    limit: maxRequests,
    remaining: Math.max(0, maxRequests - count - 1),
    resetAt: now + windowMs,
  };
}

export async function rateLimitMiddleware(
  req: Request,
  config?: Partial<RateLimitConfig>
): Promise<{ allowed: boolean; response?: NextResponse }> {
  // Get client IP
  const forwarded = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  const identifier = forwarded?.split(',')[0]?.trim() || realIp || 'anonymous';

  const result = await checkRateLimit(identifier, config);

  if (!result.allowed) {
    return {
      allowed: false,
      response: NextResponse.json(
        {
          error: 'Zu viele Anfragen. Bitte warte einen Moment und versuche es erneut.',
          retryAfter: Math.ceil((result.resetAt - Date.now()) / 1000),
        },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': String(result.limit),
            'X-RateLimit-Remaining': String(result.remaining),
            'X-RateLimit-Reset': String(Math.ceil(result.resetAt / 1000)),
            'Retry-After': String(Math.ceil((result.resetAt - Date.now()) / 1000)),
          },
        }
      ),
    };
  }

  return { allowed: true };
}
