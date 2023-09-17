import { Button, Card, Form, Input, message } from 'antd';
import useI18NPrefix from 'app/hooks/useI18NPrefix';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components/macro';
import { BORDER_RADIUS, SPACE_LG, SPACE_MD } from 'styles/StyleConstants';
import { changeLoginedLicense } from '../../../../slice/thunks';
import { useMainSlice } from '../../slice';
import {
  selectCurrentLicense,
  selectSaveLicenseLoading,
} from '../../slice/selectors';

export function LicenseSettingPage() {
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const { actions } = useMainSlice();
  const [avatarLoading, setAvatarLoading] = useState(false);
  const dispatch = useDispatch();
  const currentLicense = useSelector(selectCurrentLicense);
  const saveLicenseLoading = useSelector(selectSaveLicenseLoading);
  const [form] = Form.useForm();
  const t = useI18NPrefix('licenseSetting');
  const tg = useI18NPrefix('global');

  useEffect(() => {
    if (currentLicense) {
      form.setFieldsValue(currentLicense);
    }
  }, [form, currentLicense]);

  const save = useCallback(
    values => {
      dispatch(
        changeLoginedLicense({
          license: values.license,
          resolve: () => {
            message.success(tg('operation.updateSuccess'));
          },
          reject: () => {
            message.error(tg('fail'));
          },
        }),
      );
    },
    [dispatch, tg],
  );

  return (
    <Wrapper>
      <Card title={t('info')}>
        <Form
          name="org_form_"
          form={form}
          labelAlign="left"
          labelCol={{ offset: 1, span: 7 }}
          wrapperCol={{ span: 16 }}
          onFinish={save}
        >
          <Form.Item required name="license" label={t('license')}>
            <Input.TextArea autoSize={{ minRows: 4, maxRows: 8 }} />
          </Form.Item>
          <Form.Item label=" " colon={false}>
            <Button
              type="primary"
              htmlType="submit"
              loading={saveLicenseLoading}
            >
              {tg('button.save')}
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  flex: 1;
  overflow-y: auto;

  .ant-card {
    margin-top: ${SPACE_LG};
    background-color: ${p => p.theme.componentBackground};
    border-radius: ${BORDER_RADIUS};
    box-shadow: ${p => p.theme.shadow1};

    &:first-of-type {
      margin-top: 0;
    }
  }

  form {
    max-width: 480px;
    padding-top: ${SPACE_MD};
  }

  .avatar {
    align-items: center;
    margin-bottom: 0;
  }

  .notice {
    margin-bottom: ${SPACE_LG};
  }
`;
