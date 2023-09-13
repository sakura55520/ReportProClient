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

import { Button, Form, Input } from 'antd';
import license_brand from 'app/assets/images/license_brand.png';
import * as AuthLayout from 'app/components/styles/AuthLayout';
import usePrefixI18N from 'app/hooks/useI18NPrefix';
import React from 'react';
import styled from 'styled-components/macro';

interface LicenseFormProps {
  loading: boolean;
  onLicense?: (value) => void;
}

export function LicenseForm({ loading, onLicense }: LicenseFormProps) {
  const [form] = Form.useForm();
  const t = usePrefixI18N('login');

  return (
    <FormWrap>
      <AuthLayout.Form>
        <Form form={form} onFinish={onLicense}>
          <Form.Item
            name="username"
            rules={[
              {
                required: true,
                message: `${t('license')}}`,
              },
            ]}
          >
            <Input.TextArea
              placeholder={t('license')}
              size="large"
              autoComplete="off"
              style={{ height: 240 }}
            />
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
                  !!form.getFieldsError().filter(({ errors }) => errors.length)
                    .length
                }
                block
              >
                {t('ok')}
              </LoginButton>
            )}
          </Form.Item>
        </Form>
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
  background: url(${license_brand}) no-repeat 32px 80px;
`;

const LoginButton = styled(Button)`
  height: 44px;
  background: #455ad4 !important;
  border-color: #455ad4 !important;
  border-radius: 4px !important;
`;
