/**
 * ReportX
 *
 * Copyright 2021
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { message } from 'antd';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { BASE_API_URL } from 'globalConstants';
import i18next from 'i18next';
import { APIResponse } from 'types';
import { getTokenStr, removeToken, setToken } from './auth';
import { getUrlToken, setUrlToken } from './setUrlToken';

if (getUrlToken() && (!sessionStorage.getItem('Admin-Token') || sessionStorage.getItem('Admin-Token') != getUrlToken())) {
  setUrlToken();
}

export const instance = axios.create({
  baseURL: BASE_API_URL,
  validateStatus(status) {
    return status < 400;
  },
});

instance.interceptors.request.use(config => {
  const token = getTokenStr();
  if (token) {
    config.headers.Authorization = token;
  }
  return config;
});

instance.interceptors.response.use(response => {
  // refresh access token
  const token = response.headers.authorization;
  if (token) {
    setToken(token);
  }
  return response;
});

/**
 * New Http Request Util
 * Feature:
 *  1. Support customize onFulfilled and onRejected handler
 *  2. Support default backend service response error handler
 *  3. Support redux rejected action handler @see rejectedActionMessageHandler
 * @template T
 * @param {(string | AxiosRequestConfig)} url
 * @param {AxiosRequestConfig} [config]
 * @param {{
 *     onFulfilled?: (value: AxiosResponse<any>) => APIResponse<T>;
 *     onRejected?: (error) => any;
 *   }} [extra]
 * @return {*}  {Promise<APIResponse<T>>}
 */
export function request2<T>(
  url: string | AxiosRequestConfig,
  config?: AxiosRequestConfig,
  extra?: {
    onFulfilled?: (value: AxiosResponse<any>) => APIResponse<T>;
    onRejected?: (error) => any;
  },
): Promise<APIResponse<T>> {
  const defaultFulfilled = response => {
    // 将请求参数添加到响应数据中
    // 如果是POST请求且有data参数，将其添加到响应中
    if (response.config.method?.toLowerCase() === 'post' && response.config.data) {
      try {
        // 解析请求参数（可能是字符串或对象）
        const requestParams = typeof response.config.data === 'string' 
          ? JSON.parse(response.config.data)
          : response.config.data;
        if (response.data?.data)
          response.data.data.requestParams = requestParams;
      } catch (e) {
        // 如果解析失败，不添加requestParams字段
        console.error('解析请求参数失败:', e);
      }
    }
    return response.data;
  };
  const defaultRejected = error => {
    throw standardErrorMessageTransformer(error);
  };
  const axiosPromise =
    typeof url === 'string' ? instance(url, config) : instance(url);
  return axiosPromise
    .then(extra?.onFulfilled || defaultFulfilled, unAuthorizationErrorHandler)
    .catch(extra?.onRejected || defaultRejected);
}

export function requestWithHeader(
  url: string | AxiosRequestConfig,
  config?: AxiosRequestConfig,
) {
  return request2(url, config, {
    onFulfilled: response => {
      return [response.data, response.headers] as any;
    },
  }) as any;
}

export const getServerDomain = () => {
  return `${window.location.protocol}//${window.location.host}`;
};

function unAuthorizationErrorHandler(error) {
  if (error?.response?.status === 401) {
    message.error({ key: '401', content: i18next.t('global.401') });
    removeToken();
    return true;
  }
  throw error;
}

function standardErrorMessageTransformer(error) {
  if (error?.response?.data?.message) {
    console.log('Unhandled Exception | ', error?.response?.data?.message);
    return error?.response?.data?.message;
  }
  return error;
}
