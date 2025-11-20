// Server-side OAuth token storage
// Tokens are stored in memory and never sent to the client

interface OAuthTokens {
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
}

class OAuthTokenStore {
  private tokens: Map<string, OAuthTokens>;

  constructor() {
    this.tokens = new Map();
  }

  set(userId: string, tokens: OAuthTokens): void {
    this.tokens.set(userId, tokens);
  }

  get(userId: string): OAuthTokens | undefined {
    return this.tokens.get(userId);
  }

  delete(userId: string): void {
    this.tokens.delete(userId);
  }

  update(userId: string, updates: Partial<OAuthTokens>): void {
    const existing = this.tokens.get(userId);
    if (existing) {
      this.tokens.set(userId, { ...existing, ...updates });
    }
  }

  // Clean up expired tokens periodically
  cleanExpired(): void {
    const now = Math.floor(Date.now() / 1000);
    const entriesToDelete: string[] = [];
    
    this.tokens.forEach((tokens, userId) => {
      if (tokens.expires_at && tokens.expires_at < now && !tokens.refresh_token) {
        entriesToDelete.push(userId);
      }
    });
    
    entriesToDelete.forEach(userId => this.tokens.delete(userId));
  }
}

export const oauthTokenStore = new OAuthTokenStore();

// Clean up expired tokens every hour
setInterval(() => {
  oauthTokenStore.cleanExpired();
}, 60 * 60 * 1000);
