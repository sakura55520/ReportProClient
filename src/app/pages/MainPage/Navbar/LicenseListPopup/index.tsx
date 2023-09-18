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

import { NotificationOutlined } from '@ant-design/icons';
import { Badge, Tooltip, TooltipProps } from 'antd';
import { Popup } from 'app/components';
import useI18NPrefix from 'app/hooks/useI18NPrefix';
import useMount from 'app/hooks/useMount';
import { FC, ReactElement, useEffect, useMemo, useState } from 'react';
import { LicenseMessageParam } from '../../slice/types';
import { LicenseList } from './LicenseList';
import { OnLoadTasksType } from './types';

interface LicenseListPopupProps {
  tooltipProps?: TooltipProps;
  polling: boolean;
  renderDom?: ReactElement;
  onLoadTasks: OnLoadTasksType<any>;
  setPolling: (polling: boolean) => void;
  onLicenseFile: (task: LicenseMessageParam) => void;
}

const LICENSE_POLLING_INTERVAL = 60000;
export const LicenseListPopup: FC<LicenseListPopupProps> = ({
  tooltipProps,
  polling,
  renderDom,
  setPolling,
  onLoadTasks,
  onLicenseFile,
}) => {
  const [tasks, setTasks] = useState<LicenseMessageParam>({
    willExpire: false,
    messages: [],
  });
  const t = useI18NPrefix('main.nav');
  const [show, setShow] = useState<boolean>(false);

  const notificationCount = useMemo(() => {
    // return (tasks || []).filter(v => v.status === LicenseTaskState.DONE)
    //   .length;
    setShow(tasks.willExpire);
    return tasks.willExpire ? 1 : 0;
  }, [tasks]);

  useEffect(() => {
    let id;
    if (polling && typeof id !== 'number') {
      onLoadTasks().then(({ isNeedStopPolling, data }) => {
        setTasks(data);
        if (!isNeedStopPolling) {
          id = setInterval(() => {
            onLoadTasks().then(({ isNeedStopPolling, data }) => {
              setTasks(data);
              if (isNeedStopPolling) {
                clearInterval(id);
                setPolling(false);
              }
            });
          }, LICENSE_POLLING_INTERVAL);
        } else {
          setPolling(false);
        }
      });
    } else if (typeof id === 'number') {
      typeof id === 'number' && clearInterval(id);
    }
    return () => {
      typeof id === 'number' && clearInterval(id);
    };
  }, [polling, setPolling, onLoadTasks]);
  useMount(() => {
    setPolling(true);
  });

  return (
    <Popup
      content={<LicenseList onLicenseFile={onLicenseFile} tasks={tasks} />}
      trigger={['click']}
      placement="rightBottom"
      visible={notificationCount != 0}
    >
      <li style={{ marginRight: 5 }}>
        <Tooltip
          title={t('license.messages')}
          placement="right"
          {...tooltipProps}
        >
          <Badge size="small" count={notificationCount} offset={[0, 2]}>
            {renderDom || (
              <NotificationOutlined
                style={{ fontSize: 20, verticalAlign: -6 }}
              />
            )}
          </Badge>
        </Tooltip>
      </li>
    </Popup>
  );
};

export type { OnLoadTasksType } from './types';
