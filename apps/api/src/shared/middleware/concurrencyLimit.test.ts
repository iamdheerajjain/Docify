import { EventEmitter } from 'node:events';
import type { NextFunction, Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';

import { createConcurrencyLimiter } from './concurrencyLimit';

function makeMockPair() {
  const req = new EventEmitter() as Request & EventEmitter;
  const res = Object.assign(new EventEmitter(), {
    destroyed: false,
    writableEnded: false,
  }) as unknown as Response & EventEmitter & { destroyed: boolean; writableEnded: boolean };
  const next = vi.fn() as unknown as NextFunction;
  return { req, res, next };
}

describe('createConcurrencyLimiter', () => {
  it('evicts disconnected queued requests so slots never leak', () => {
    const limiter = createConcurrencyLimiter({ maxActive: 1, maxWaiting: 2 });

    const job1 = makeMockPair();
    const job2Disconnected = makeMockPair();
    const job3 = makeMockPair();

    limiter(job1.req, job1.res, job1.next);
    limiter(job2Disconnected.req, job2Disconnected.res, job2Disconnected.next);
    limiter(job3.req, job3.res, job3.next);

    expect(job1.next).toHaveBeenCalledTimes(1);
    expect(job2Disconnected.next).not.toHaveBeenCalled();
    expect(job3.next).not.toHaveBeenCalled();

    // Queued client disconnects before starting
    job2Disconnected.res.destroyed = true;
    job2Disconnected.res.emit('close');

    // Active job finishes -> job3 runs immediately, job2 is skipped
    job1.res.emit('finish');
    expect(job2Disconnected.next).not.toHaveBeenCalled();
    expect(job3.next).toHaveBeenCalledTimes(1);

    // Job3 finishes -> slot is completely freed for job4
    job3.res.emit('finish');
    const job4 = makeMockPair();
    limiter(job4.req, job4.res, job4.next);
    expect(job4.next).toHaveBeenCalledTimes(1);
  });

  it('rejects with SERVER_BUSY when queue is full', () => {
    const limiter = createConcurrencyLimiter({ maxActive: 1, maxWaiting: 1 });

    const job1 = makeMockPair();
    const job2 = makeMockPair();
    const job3 = makeMockPair();

    limiter(job1.req, job1.res, job1.next);
    limiter(job2.req, job2.res, job2.next);
    limiter(job3.req, job3.res, job3.next);

    expect(job3.next).toHaveBeenCalledWith(expect.objectContaining({ code: 'SERVER_BUSY' }));
  });
});
