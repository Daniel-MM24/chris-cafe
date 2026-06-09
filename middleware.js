import { NextResponse } from 'next/server';

// Rate limiting configuration
const rateLimit = new Map();
const RATE_LIMIT_MAX_REQUESTS = 100;
const RATE_LIMIT_WINDOW_MS = 60000; // 1 minute

// Bot detection patterns
const botPatterns = [
  /bot/i,
  /crawl/i,
  /spider/i,
  /slurp/i,
  /curl/i,
  /wget/i,
  /python/i,
  /java/i,
  /perl/i,
  /ruby/i,
  /go-http/i,
  /headless/i,
  /phantom/i,
  /selenium/i,
  /puppeteer/i,
];

export function middleware(request) {
  const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
  const userAgent = request.headers.get('user-agent') || '';
  const url = request.nextUrl;

  // Bot detection
  const isBot = botPatterns.some(pattern => pattern.test(userAgent));
  if (isBot && !url.pathname.includes('/api/')) {
    // Allow bots for public pages, but rate limit them
    console.log(`Bot detected: ${userAgent} from ${ip}`);
  }

  // Rate limiting
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  
  if (!rateLimit.has(ip)) {
    rateLimit.set(ip, []);
  }
  
  const requests = rateLimit.get(ip);
  const validRequests = requests.filter(time => time > windowStart);
  
  if (validRequests.length >= RATE_LIMIT_MAX_REQUESTS) {
    return new NextResponse('Too Many Requests', { status: 429 });
  }
  
  validRequests.push(now);
  rateLimit.set(ip, validRequests);

  // Clean up old entries periodically
  if (rateLimit.size > 10000) {
    const cutoff = now - RATE_LIMIT_WINDOW_MS;
    for (const [key, times] of rateLimit.entries()) {
      const valid = times.filter(time => time > cutoff);
      if (valid.length === 0) {
        rateLimit.delete(key);
      } else {
        rateLimit.set(key, valid);
      }
    }
  }

  // Security headers for API routes
  if (url.pathname.startsWith('/api/')) {
    const response = NextResponse.next();
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-XSS-Protection', '1; mode=block');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};
