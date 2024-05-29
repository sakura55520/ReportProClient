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

import { CheckOutlined } from '@ant-design/icons';
import { Col, Menu, Radio, Row, Space } from 'antd';
import { GroupActionType } from 'app/constants';
import useI18NPrefix from 'app/hooks/useI18NPrefix';
import { ChartDataSectionField } from 'app/types/ChartConfig';
import ChartDataSetDTO from 'app/types/ChartDataSet';
import { updateBy } from 'app/utils/mutation';
import { FC, useState } from 'react';
import styled from 'styled-components/macro';
import { isEmpty } from 'utils/object';

const ChartAction: FC<{
  config: ChartDataSectionField;
  dataset?: ChartDataSetDTO;
  onConfigChange: (
    config: ChartDataSectionField,
    needRefresh?: boolean,
  ) => void;
  mode?: 'menu';
  options?;
}> = ({ config, dataset, mode, options, onConfigChange }) => {
  const actionNeedNewRequest = isEmpty(options?.backendSort)
    ? true
    : Boolean(options?.backendSort);
  const t = useI18NPrefix(`viz.palette.data.actions`);
  const [groupType, setGroupType] = useState(
    config?.groupType || GroupActionType.TRUE,
  );

  const handleGroupTypeChange = groupType => {
    setGroupType(groupType);

    onConfigChange &&
      onConfigChange(
        updateBy(config, draft => {
          draft.groupType = groupType;
        }),
        actionNeedNewRequest,
      );
  };

  const renderOptions = mode => {
    if (mode === 'menu') {
      return (
        <>
          {[GroupActionType.TRUE, GroupActionType.FALSE].map(type => {
            return (
              <Menu.Item
                key={type}
                eventKey={type}
                icon={groupType === type ? <CheckOutlined /> : ''}
                onClick={() => handleGroupTypeChange(type)}
              >
                {t(`groupType.${type?.toLowerCase()}`)}
              </Menu.Item>
            );
          })}
        </>
      );
    }

    return (
      <StyledRow>
        <Col span={12}>
          <Radio.Group
            onChange={e => handleGroupTypeChange(e.target?.value)}
            value={groupType}
          >
            <Space direction="vertical">
              <Radio key={GroupActionType.TRUE} value={GroupActionType.TRUE}>
                {t('groupType.true')}
              </Radio>
              <Radio key={GroupActionType.FALSE} value={GroupActionType.FALSE}>
                {t('groupType.false')}
              </Radio>
            </Space>
          </Radio.Group>
        </Col>
        {/* {SortActionType.CUSTOMIZE === direction && (
        <Col span={12}>{renderColumnsDataList()}</Col>
      )} */}
      </StyledRow>
    );
  };
  return renderOptions(mode);
};

export default ChartAction;

const StyledRow = styled(Row)`
  .ant-col:last-child {
    max-height: 300px;
    overflow: auto;
  }
`;
