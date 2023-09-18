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
import { LayoutWithBrand } from 'app/components';
import {
  selectLicenseExpired,
  selectLoggedInUser,
  selectLoginLoading,
  selectOauth2Clients,
  selectSystemInfo,
} from 'app/slice/selectors';
import {
  getNotExpireInfoByToken,
  getOauth2Clients,
  login,
  skipLoginChangeLicense,
} from 'app/slice/thunks';
import React, { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import usePrefixI18N from '../../hooks/useI18NPrefix';
import { LicenseForm } from './LicenseForm';
import { LoginForm } from './LoginForm';

export function LoginPage() {
  const t = usePrefixI18N('login');
  const dispatch = useDispatch();
  const history = useHistory();
  const systemInfo = useSelector(selectSystemInfo);
  const loading = useSelector(selectLoginLoading);
  const loggedInUser = useSelector(selectLoggedInUser);
  const oauth2Clients = useSelector(selectOauth2Clients);
  const licenseExpired = useSelector(selectLicenseExpired);

  useEffect(() => {
    dispatch(getOauth2Clients());
    dispatch(getNotExpireInfoByToken());
  }, [dispatch]);

  // 提交授权码
  const onLicense = useCallback(
    values => {
      dispatch(
        skipLoginChangeLicense({
          params: values,
          resolve: () => {
            message.success(t('licenseSuccess'));
          },
          reject: () => {},
        }),
      );
    },
    [dispatch, history],
  );

  // 提交登录
  const onLogin = useCallback(
    values => {
      dispatch(
        login({
          params: values,
          resolve: () => {
            history.replace('/');
          },
        }),
      );
    },
    [dispatch, history],
  );
  return (
    <LayoutWithBrand>
      {/* 判断是否授权过期 */}
      {licenseExpired ? (
        <LicenseForm loading={loading} onLicense={onLicense} />
      ) : (
        <LoginForm
          loading={loading}
          loggedInUser={loggedInUser}
          oauth2Clients={oauth2Clients}
          registerEnable={systemInfo?.registerEnable}
          onLogin={onLogin}
        />
      )}
    </LayoutWithBrand>
  );
}
