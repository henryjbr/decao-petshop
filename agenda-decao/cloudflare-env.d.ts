declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    DECAO_STAFF_EMAILS?: string;
    BUCKET?: R2Bucket;
  }
}
