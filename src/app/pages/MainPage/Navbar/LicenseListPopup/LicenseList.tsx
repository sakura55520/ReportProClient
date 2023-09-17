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

import { List } from 'antd';
import { ListItem } from 'app/components';
import useI18NPrefix from 'app/hooks/useI18NPrefix';
import { FC, memo, useMemo } from 'react';
import styled from 'styled-components/macro';
import {
  FONT_SIZE_TITLE,
  FONT_WEIGHT_BOLD,
  LINE_HEIGHT_TITLE,
  SPACE_SM,
  SPACE_XS,
} from 'styles/StyleConstants';
import { LicenseTask } from '../../slice/types';
import { LicenseListProps } from './types';

interface LicenseFileItemProps extends LicenseTask {
  onLicenseFile: (task: LicenseTask) => void;
}
const LicenseFileItem: FC<LicenseFileItemProps> = ({
  onLicenseFile,
  children,
  ...restProps
}) => {
  const { message } = restProps;
  return (
    <LicenseFileItemWrapper>
      <span onClick={() => onLicenseFile(restProps)}>{message}</span>
    </LicenseFileItemWrapper>
  );
};

export const LicenseList: FC<LicenseListProps> = memo(
  ({ onLicenseFile, tasks }) => {
    const t = useI18NPrefix('main.nav.license');

    const tasksContent = useMemo(() => {
      return (
        <List
          size="small"
          dataSource={tasks}
          // rowKey={t => t.message()}
          rowKey={t => t.message}
          renderItem={t => {
            return (
              <ListItem>
                <LicenseFileItem {...t} onLicenseFile={onLicenseFile} />
              </ListItem>
            );
          }}
        />
      );
    }, [onLicenseFile, tasks]);

    return (
      <Wrapper>
        <Title>
          <h2>{t('title')}</h2>
        </Title>
        <Content>{tasksContent}</Content>
      </Wrapper>
    );
  },
);

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 256px;
  max-width: 512px;
  max-height: 480px;
  background-color: ${p => p.theme.componentBackground};
`;

const Title = styled.header`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  padding: ${SPACE_SM} ${SPACE_SM} ${SPACE_XS};

  h2 {
    flex: 1;
    font-size: ${FONT_SIZE_TITLE};
    line-height: ${LINE_HEIGHT_TITLE};
  }
`;

const Content = styled.div`
  flex: 1;
  overflow-y: auto;
`;

const LicenseFileItemWrapper = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  overflow: hidden;

  .download-file-name {
    flex: 1;
    overflow: hidden;
    color: ${p => p.theme.textColorDisabled};
    text-overflow: ellipsis;
    white-space: nowrap;
    vertical-align: middle;

    &.finished {
      font-weight: ${FONT_WEIGHT_BOLD};
      color: ${p => p.theme.textColor};
      text-decoration: underline;
      cursor: pointer;
    }

    &.downloaded {
      text-decoration: underline;
      cursor: pointer;
    }
  }
  .ant-tag {
    margin: 0;
    text-align: center;
  }
`;
