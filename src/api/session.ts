import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "auth_token";

export type User = {
  id: number | string;
  email: string;
  full_name: string | null;
  is_admin: boolean;
};

export type Session = { token: string; user: User };

export const saveToken = (token: string) =>
  SecureStore.setItemAsync(TOKEN_KEY, token);

export const getToken = () => SecureStore.getItemAsync(TOKEN_KEY);

export const clearToken = () => SecureStore.deleteItemAsync(TOKEN_KEY);
