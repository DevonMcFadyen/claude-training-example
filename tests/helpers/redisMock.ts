interface StoreEntry {
  value: number;
  expireAt?: number;
}

type PipelineResult = [Error | null, unknown];

class RedisPipelineMock {
  private commands: Array<() => Promise<unknown>> = [];

  constructor(private store: RedisMock) {}

  incr(key: string): this {
    this.commands.push(() => this.store.incr(key));
    return this;
  }

  expire(key: string, seconds: number): this {
    this.commands.push(() => this.store.expire(key, seconds));
    return this;
  }

  async exec(): Promise<PipelineResult[]> {
    const results: PipelineResult[] = [];
    for (const cmd of this.commands) {
      try {
        const value = await cmd();
        results.push([null, value]);
      } catch (err) {
        results.push([err as Error, null]);
      }
    }
    return results;
  }
}

export class RedisMock {
  private store = new Map<string, StoreEntry>();

  async incr(key: string): Promise<number> {
    const now = Date.now();
    const existing = this.store.get(key);

    if (existing && existing.expireAt && existing.expireAt <= now) {
      this.store.delete(key);
    }

    const entry = this.store.get(key);
    if (entry) {
      entry.value++;
      return entry.value;
    }

    this.store.set(key, { value: 1 });
    return 1;
  }

  async expire(key: string, seconds: number): Promise<number> {
    const entry = this.store.get(key);
    if (!entry) return 0;
    entry.expireAt = Date.now() + seconds * 1000;
    return 1;
  }

  pipeline(): RedisPipelineMock {
    return new RedisPipelineMock(this);
  }

  async flushall(): Promise<string> {
    this.store.clear();
    return 'OK';
  }

  on(_event: string, _handler: (...args: unknown[]) => void): this {
    return this;
  }
}
