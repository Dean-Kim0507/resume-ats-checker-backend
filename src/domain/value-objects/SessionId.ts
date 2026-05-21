export type SessionId = string & { readonly _brand: unique symbol };

export function createSessionId(value: string): SessionId {
  return value as SessionId;
}
