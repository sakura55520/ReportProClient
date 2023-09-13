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

import { Button, Checkbox, Form, Input } from 'antd';
import login_brand from 'app/assets/images/login_brand.png';
import * as AuthLayout from 'app/components/styles/AuthLayout';
import usePrefixI18N from 'app/hooks/useI18NPrefix';
import { User } from 'app/slice/types';
import React, { memo, useCallback, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import styled from 'styled-components/macro';
import {
  BORDER_RADIUS,
  LINE_HEIGHT_ICON_LG,
  LINE_HEIGHT_ICON_XXL,
  SPACE_MD,
  SPACE_XS,
} from 'styles/StyleConstants';
import { getToken } from 'utils/auth';

interface LoginFormProps {
  loading: boolean;
  loggedInUser?: User | null;
  oauth2Clients: Array<{ name: string; value: string }>;
  registerEnable?: boolean;
  inShare?: boolean;
  onLogin?: (value) => void;
}

const IconUser = memo(() => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
  >
    <path
      d="M12 12C13.2815 11.9685 14.344 11.531 15.1875 10.6875C16.031 9.844 16.4685 8.7815 16.5 7.5C16.4685 6.2185 16.031 5.156 15.1875 4.3125C14.344 3.469 13.2815 3.0315 12 3C10.7185 3.0315 9.656 3.469 8.8125 4.3125C7.969 5.156 7.5315 6.2185 7.5 7.5C7.5315 8.7815 7.969 9.844 8.8125 10.6875C9.656 11.531 10.7185 11.9685 12 12ZM12 13.5C10.297 13.453 8.883 12.867 7.758 11.742C6.633 10.617 6.047 9.203 6 7.5C6.047 5.797 6.633 4.383 7.758 3.258C8.883 2.133 10.297 1.547 12 1.5C13.703 1.547 15.117 2.133 16.242 3.258C17.367 4.383 17.953 5.797 18 7.5C17.953 9.203 17.367 10.617 16.242 11.742C15.117 12.867 13.703 13.453 12 13.5ZM19.5 21V18.75C19.4845 18.1095 19.2658 17.5783 18.8438 17.1562C18.4218 16.7343 17.8905 16.5155 17.25 16.5H6.75C6.1095 16.5155 5.57825 16.7343 5.15625 17.1562C4.73425 17.5783 4.5155 18.1095 4.5 18.75V21C4.5 21.219 4.42975 21.3988 4.28925 21.5392C4.14875 21.6798 3.969 21.75 3.75 21.75C3.531 21.75 3.35125 21.6798 3.21075 21.5392C3.07025 21.3988 3 21.219 3 21V18.75C3.0315 17.6875 3.39875 16.8047 4.10175 16.1017C4.80475 15.3988 5.6875 15.0315 6.75 15H17.25C18.3125 15.0315 19.1952 15.3988 19.8983 16.1017C20.6012 16.8047 20.9685 17.6875 21 18.75V21C21 21.219 20.9298 21.3988 20.7892 21.5392C20.6488 21.6798 20.469 21.75 20.25 21.75C20.031 21.75 19.8512 21.6798 19.7108 21.5392C19.5702 21.3988 19.5 21.219 19.5 21Z"
      fill="#CCCCCC"
    />
  </svg>
));

const IconPass = memo(() => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="25"
    viewBox="0 0 24 25"
    fill="none"
  >
    <path
      d="M5.25 11.0696C5.031 11.0696 4.85125 11.1399 4.71075 11.2804C4.57025 11.4209 4.5 11.6006 4.5 11.8196V20.8196C4.5 21.0386 4.57025 21.2184 4.71075 21.3589C4.85125 21.4994 5.031 21.5696 5.25 21.5696H18.75C18.969 21.5696 19.1488 21.4994 19.2892 21.3589C19.4298 21.2184 19.5 21.0386 19.5 20.8196V11.8196C19.5 11.6006 19.4298 11.4209 19.2892 11.2804C19.1488 11.1399 18.969 11.0696 18.75 11.0696H5.25ZM5.25 9.56961H18.75C19.3905 9.58511 19.9217 9.80386 20.3438 10.2259C20.7658 10.6479 20.9845 11.1791 21 11.8196V20.8196C20.9845 21.4601 20.7658 21.9914 20.3438 22.4134C19.9217 22.8354 19.3905 23.0541 18.75 23.0696H5.25C4.6095 23.0541 4.07825 22.8354 3.65625 22.4134C3.23425 21.9914 3.0155 21.4601 3 20.8196V11.8196C3.0155 11.1791 3.23425 10.6479 3.65625 10.2259C4.07825 9.80386 4.6095 9.58511 5.25 9.56961ZM12 13.3196C12.219 13.3196 12.3988 13.3899 12.5392 13.5304C12.6797 13.6709 12.75 13.8506 12.75 14.0696V18.5696C12.75 18.7886 12.6797 18.9684 12.5392 19.1089C12.3988 19.2494 12.219 19.3196 12 19.3196C11.781 19.3196 11.6012 19.2494 11.4608 19.1089C11.3203 18.9684 11.25 18.7886 11.25 18.5696V14.0696C11.25 13.8506 11.3203 13.6709 11.4608 13.5304C11.6012 13.3899 11.781 13.3196 12 13.3196ZM16.5 9.56961V8.06961C16.4685 6.78811 16.031 5.72561 15.1875 4.88211C14.344 4.03861 13.2815 3.60111 12 3.56961C10.7185 3.60111 9.656 4.03861 8.8125 4.88211C7.969 5.72561 7.5315 6.78811 7.5 8.06961V9.56961H16.5ZM12 2.06961C13.703 2.11661 15.117 2.70261 16.242 3.82761C17.367 4.95261 17.953 6.36661 18 8.06961V11.0696H6V8.06961C6.047 6.36661 6.633 4.95261 7.758 3.82761C8.883 2.70261 10.297 2.11661 12 2.06961Z"
      fill="#C0C4CC"
    />
  </svg>
));

export function LoginForm({
  loading,
  loggedInUser,
  oauth2Clients,
  registerEnable = true,
  inShare = false,
  onLogin,
}: LoginFormProps) {
  const [switchUser, setSwitchUser] = useState(false);
  const history = useHistory();
  const [form] = Form.useForm();
  const logged = !!getToken(); // 是否已登录
  const t = usePrefixI18N('login');
  const tg = usePrefixI18N('global');

  const toApp = useCallback(() => {
    history.replace('/');
  }, [history]);

  const onSwitch = useCallback(() => {
    setSwitchUser(true);
  }, []);

  return (
    <FormWrap>
      <AuthLayout.Form>
        {logged && !switchUser && !inShare ? (
          <>
            <LoginTitle>{t('alreadyLoggedIn')}</LoginTitle>
            <UserPanel onClick={toApp}>
              <p>{loggedInUser?.username}</p>
              <span>{t('enter')}</span>
            </UserPanel>
            <Button type="link" size="large" block onClick={onSwitch}>
              {t('switch')}
            </Button>
          </>
        ) : (
          <Form form={form} onFinish={onLogin}>
            <LoginTitle>
              用户登录
              <span>Log into C-report</span>
            </LoginTitle>
            <Form.Item
              name="username"
              rules={[
                {
                  required: true,
                  message: `${t('username')}${tg('validation.required')}`,
                },
              ]}
            >
              <Input
                placeholder={t('username')}
                size="large"
                prefix={<IconUser />}
                autoComplete="off"
              />
            </Form.Item>
            <Form.Item
              name="password"
              rules={[
                {
                  required: true,
                  message: `${t('password')}${tg('validation.required')}`,
                },
              ]}
            >
              <Input
                placeholder={t('password')}
                type="password"
                size="large"
                prefix={<IconPass />}
                autoComplete="off"
              />
            </Form.Item>
            <Form.Item name="remember">
              <LoginCheckbox>{t('remember')}</LoginCheckbox>
            </Form.Item>
            <Form.Item className="last" shouldUpdate>
              {() => (
                <LoginButton
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={loading}
                  disabled={
                    loading ||
                    // !form.isFieldsTouched(true) ||
                    !!form
                      .getFieldsError()
                      .filter(({ errors }) => errors.length).length
                  }
                  block
                >
                  {t('login')}
                </LoginButton>
              )}
            </Form.Item>
          </Form>
        )}
      </AuthLayout.Form>
    </FormWrap>
  );
}

const FormWrap = styled.div`
  box-sizing: border-box;
  display: flex;
  flex: 0 1 1200px;
  justify-content: right;
  width: 1200px;
  min-height: 540px;
  padding: 70px 72px 70px;
  background: url(${login_brand}) no-repeat 32px 80px;
`;

const LoginTitle = styled.h2`
  margin-bottom: 24px;
  font-size: 24px;
  line-height: 34px;
  span {
    display: inline-block;
    margin-left: 8px;
    font-family: Arial;
    font-size: 18px;
    color: #666;
  }
`;

const LinkButton = styled(Link)`
  flex: 1;
  line-height: ${LINE_HEIGHT_ICON_LG};

  &:nth-child(2) {
    text-align: right;
  }
`;

const AuthTitle = styled.p`
  line-height: ${LINE_HEIGHT_ICON_XXL};
  color: ${p => p.theme.textColorLight};
  text-align: center;
`;

const AuthButton = styled(Button)`
  margin-bottom: ${SPACE_XS};

  &:last-child {
    margin-bottom: 0;
  }
`;

const UserPanel = styled.div`
  display: flex;
  padding: ${SPACE_MD};
  margin: ${SPACE_MD} 0;
  cursor: pointer;
  background-color: ${p => p.theme.bodyBackground};
  border-radius: ${BORDER_RADIUS};

  &:hover {
    background-color: ${p => p.theme.emphasisBackground};
  }

  p {
    flex: 1;
  }

  span {
    color: ${p => p.theme.textColorLight};
  }
`;

const LoginCheckbox = styled(Checkbox)`
  align-items: center;
  font-size: 16px !important;
  user-select: none;

  .ant-checkbox-inner {
    width: 24px;
    height: 24px;
    border-radius: 4px;
  }
  .ant-checkbox-checked::after {
    border-color: #455ad4 !important;
    border-radius: 4px;
  }
  .ant-checkbox-checked .ant-checkbox-inner {
    background-color: #455ad4 !important;
    border-color: #455ad4 !important;
    &::after {
      top: 43%;
      width: 8.5px;
      height: 13.6px;
    }
  }
`;

const LoginButton = styled(Button)`
  height: 44px;
  background: #455ad4 !important;
  border-color: #455ad4 !important;
  border-radius: 4px !important;
`;
