import {
  DEFAULT_AUTHORIZATION_TOKEN_EXPIRATION,
  StorageKeys,
} from 'globalConstants';
import Cookies from 'js-cookie';
import { resetUrlCache } from './setUrlToken';

let tokenExpiration = DEFAULT_AUTHORIZATION_TOKEN_EXPIRATION;

export function setTokenExpiration(expires: number) {
  tokenExpiration = expires;
}

export function getToken() {
  return (
    Cookies.get(StorageKeys.AuthorizationToken) ||
    sessionStorage.getItem('Admin-Token')
  );
}

export function getTokenStr() {
  return Cookies.get(StorageKeys.AuthorizationToken);
}

export function getExpired() {
  return Cookies.get(StorageKeys.AuthorizationExpired);
}

export function setToken(token: string) {
  Cookies.set(StorageKeys.AuthorizationToken, token, {
    expires: new Date(new Date().getTime() + tokenExpiration),
  });
}

export function removeToken() {
  Cookies.remove(StorageKeys.AuthorizationToken);
  resetUrlCache();
}
