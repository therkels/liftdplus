import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

export const recommendationsRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, '1 h'),
  prefix: 'rl:recommendations',
})

export const magicLinkRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, '1 h'),
  prefix: 'rl:magic-link',
})

export const feedbackRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '1 h'),
  prefix: 'rl:feedback',
})

/** Fail-open rate limit: Redis errors/timeouts allow the request. Caps wait at ~1s. */
export async function safeLimit(
  limiter: Ratelimit,
  key: string
): Promise<{ success: boolean }> {
  try {
    return await Promise.race([
      limiter.limit(key),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Rate limit check timed out')), 1000)
      ),
    ])
  } catch (err) {
    console.warn('Rate limit check failed open:', err)
    return { success: true }
  }
}
