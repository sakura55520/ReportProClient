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
import { ChartActionType } from 'app/constants';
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
  const [chartType, setChartType] = useState(
    config?.chartType || ChartActionType.BAR,
  );

  const handleChartTypeChange = chartType => {
    setChartType(chartType);

    onConfigChange &&
      onConfigChange(
        updateBy(config, draft => {
          draft.chartType = chartType;
        }),
        actionNeedNewRequest,
      );
  };

  const renderOptions = mode => {
    if (mode === 'menu') {
      return (
        <>
          {[
            ChartActionType.BAR,
            ChartActionType.LINE,
            ChartActionType.STACK,
            ChartActionType.PLATO,
          ].map(type => {
            return (
              <Menu.Item
                key={type}
                eventKey={type}
                icon={chartType === type ? <CheckOutlined /> : ''}
                onClick={() => handleChartTypeChange(type)}
              >
                {t(`chartType.${type?.toLowerCase()}`)}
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
            onChange={e => handleChartTypeChange(e.target?.value)}
            value={chartType}
          >
            <Space direction="vertical">
              <Radio key={ChartActionType.BAR} value={ChartActionType.BAR}>
                {t('chartType.bar')}
              </Radio>
              <Radio key={ChartActionType.LINE} value={ChartActionType.LINE}>
                {t('chartType.line')}
              </Radio>
              <Radio key={ChartActionType.STACK} value={ChartActionType.STACK}>
                {t('chartType.stack')}
              </Radio>
              <Radio key={ChartActionType.PLATO} value={ChartActionType.PLATO}>
                {t('chartType.plato')}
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
