/**
 * Incremental SHA-256, in the reader's own browser.
 *
 * Why this exists rather than a call to `crypto.subtle.digest()`: WebCrypto's digest is **one-shot**. It
 * takes an entire `BufferSource` and offers no `update()`/`finalize()` pair, so hashing a 2.4 GB firmware
 * image would mean holding all of it in one `ArrayBuffer` — which exceeds the platform maximum on most
 * machines and exhausts memory on the rest.
 *
 * So the digest is computed here, block by block, fed from `File.stream()`. It is slower than native, which is
 * why `sha256OfStream` reports progress and can be cancelled.
 *
 * Everything is a signed 32-bit integer (`| 0`), and whole blocks are read straight out of the chunk. Both keep
 * the engine in integer arithmetic, and make it several times faster than the obvious unsigned version.
 *
 * The one thing that must never happen is a **false negative**: telling someone their good download is
 * corrupt sends them back to a worse source. `tests/sha256.test.ts` checks every digest against
 * `crypto.subtle` itself, across every awkward chunk boundary.
 *
 * Nothing here touches the network. The file never leaves the browser.
 */

const K = new Int32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

/**
 * The message length as SHA-256 wants it: bits, as a 64-bit big-endian integer in two halves.
 *
 * Shifting would lose everything above 32 bits, and a firmware image passes that mark at 512 MB. Getting it wrong
 * reports every large file as corrupt and no small one, so it is a function of its own with tests of its own.
 */
export const lengthInBits = (bytes: number): { high: number, low: number } => ({
    high: Math.floor(bytes / 0x20000000),
    low: (bytes * 8) % 0x100000000
});

export class Sha256
{
    readonly #state = new Int32Array([
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ]);

    /** What is left over between one chunk and the next: always less than a block. */
    readonly #rest = new Uint8Array(64);
    readonly #words = new Int32Array(64);

    #restLength = 0;
    #totalLength = 0;
    #finished = false;

    #compress(bytes: Uint8Array, start: number): void
    {
        const w = this.#words;
        for (let i = 0, o = start; i < 16; i += 1, o += 4)
        {
            w[i] = (bytes[o] << 24) | (bytes[o + 1] << 16) | (bytes[o + 2] << 8) | bytes[o + 3];
        }
        for (let i = 16; i < 64; i += 1)
        {
            const x = w[i - 15];
            const y = w[i - 2];
            const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
            const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
            w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
        }

        const s = this.#state;
        let a = s[0];
        let b = s[1];
        let c = s[2];
        let d = s[3];
        let e = s[4];
        let f = s[5];
        let g = s[6];
        let h = s[7];

        for (let i = 0; i < 64; i += 1)
        {
            const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
            const t1 = (h + S1 + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
            const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
            const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;

            h = g;
            g = f;
            f = e;
            e = (d + t1) | 0;
            d = c;
            c = b;
            b = a;
            a = (t1 + t2) | 0;
        }

        s[0] = (s[0] + a) | 0;
        s[1] = (s[1] + b) | 0;
        s[2] = (s[2] + c) | 0;
        s[3] = (s[3] + d) | 0;
        s[4] = (s[4] + e) | 0;
        s[5] = (s[5] + f) | 0;
        s[6] = (s[6] + g) | 0;
        s[7] = (s[7] + h) | 0;
    }

    public update(bytes: Uint8Array): this
    {
        if (this.#finished) { throw new Error("This Sha256 has already been digested."); }

        this.#totalLength += bytes.length;

        let offset = 0;
        if (this.#restLength > 0)
        {
            offset = Math.min(64 - this.#restLength, bytes.length);
            this.#rest.set(bytes.subarray(0, offset), this.#restLength);
            this.#restLength += offset;
            if (this.#restLength < 64) { return this; }

            this.#compress(this.#rest, 0);
            this.#restLength = 0;
        }

        for (; offset + 64 <= bytes.length; offset += 64) { this.#compress(bytes, offset); }

        this.#rest.set(bytes.subarray(offset));
        this.#restLength = bytes.length - offset;

        return this;
    }

    public digest(): string
    {
        if (this.#finished) { throw new Error("This Sha256 has already been digested."); }
        this.#finished = true;

        // Padding: a single 1 bit, then zeros, then the length in the final 8 bytes of a block. A message ending
        // at 56..63 bytes has no room left for it and needs an extra block. This is the boundary the tests hammer.
        const last = new Uint8Array(this.#restLength < 56 ? 64 : 128);
        last.set(this.#rest.subarray(0, this.#restLength));
        last[this.#restLength] = 0x80;

        const { high, low } = lengthInBits(this.#totalLength);
        const view = new DataView(last.buffer);
        view.setUint32(last.length - 8, high, false);
        view.setUint32(last.length - 4, low, false);

        for (let offset = 0; offset < last.length; offset += 64) { this.#compress(last, offset); }

        return [...this.#state].map((word) => (word >>> 0).toString(16).padStart(8, "0")).join("");
    }
}

/**
 * Digest a stream, reporting bytes processed so far.
 *
 * `onProgress` receives a running total, never a delta: a progress bar that has to accumulate deltas
 * drifts, and this one is watched for a while. Aborting `signal` stops the read and rejects.
 */
export const sha256OfStream = async (
    stream: ReadableStream<Uint8Array>,
    onProgress?: (bytesProcessed: number) => void,
    signal?: AbortSignal
): Promise<string> =>
{
    const hasher = new Sha256();
    const reader = stream.getReader();
    let processed = 0;

    try
    {
        for (;;)
        {
            signal?.throwIfAborted();

            const { done, value } = await reader.read();
            if (done) { break; }

            hasher.update(value);
            processed += value.length;
            onProgress?.(processed);
        }
    }
    catch (error)
    {
        // Closes the file as well, instead of leaving gigabytes queued behind a page nobody is on any more.
        await reader.cancel().catch(() => undefined);
        throw error;
    }
    finally
    {
        reader.releaseLock();
    }

    return hasher.digest();
};
