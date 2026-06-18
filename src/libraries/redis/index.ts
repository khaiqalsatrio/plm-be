import { createClient, RedisClientType } from 'redis';

import Constant from 'src/common/constant';

class RedisClient {
    private client: RedisClientType;

    constructor() {
        this.client = createClient({ 
            url: Constant.REDIS_URL,
            socket: {
                reconnectStrategy: (retries) => {
                    // Berhenti mencoba reconnect setelah 3 kali gagal (agar terminal tidak spam)
                    if (retries > 3) {
                        return new Error('Redis max retries reached');
                    }
                    return Math.min(retries * 50, 500); // retry delay
                }
            }
        });
        this.client.on('error', (error) => {
            // Kita suppress log error bawaan node-redis agar tidak membanjiri terminal
            // Error handling sudah ditangani oleh try-catch di usecase
        });
    }

    private async ensureConnected(): Promise<void> {
        if (!this.client.isOpen) {
            await this.client.connect();
        }
    }

    public async get(key: string): Promise<string | null> {
        await this.ensureConnected();
        return this.client.get(key);
    }

    public async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
        await this.ensureConnected();
        if (ttlSeconds) {
            await this.client.set(key, value, { EX: ttlSeconds });
            return;
        }

        await this.client.set(key, value);
    }

    public async del(key: string): Promise<void> {
        await this.ensureConnected();
        await this.client.del(key);
    }

    public async disconnect(): Promise<void> {
        if (this.client.isOpen) {
            await this.client.quit();
        }
    }
}

export default RedisClient;
