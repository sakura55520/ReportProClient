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

import { useCacheWidthHeight } from 'app/hooks/useCacheWidthHeight';
import { WidgetContext } from 'app/pages/DashBoardPage/components/WidgetProvider/WidgetProvider';
import { memo, useContext, useEffect, useState } from 'react';
import styled from 'styled-components/macro';
import { LEVEL_10 } from 'styles/StyleConstants';
import { WidgetActionContext } from '../../ActionProvider/WidgetActionProvider';
import { BoardContext } from '../../BoardProvider/BoardProvider';
import { EditMask } from '../../WidgetComponents/EditMask';
import { GroupWidgetCore1 } from './GroupWidgetCore1';

export const AutoGroupWidget: React.FC<{}> = memo(() => {
  const widget = useContext(WidgetContext);
  const wid = widget.id;
  const { editing, boardType } = useContext(BoardContext);
  const { onChangeGroupRect } = useContext(WidgetActionContext);

  const { cacheWhRef, cacheW, cacheH } = useCacheWidthHeight({
    refreshRate: 60,
  });
  useEffect(() => {
    if (cacheW > 1 && cacheH > 1) {
      onChangeGroupRect({
        wid,
        w: cacheW,
        h: cacheH,
        isAutoGroupWidget: true,
      });
    }
  }, [cacheW, cacheH, wid, onChangeGroupRect, editing, boardType]);

  const [adsorbLineList, setAdsorbLineList] = useState<any>({ x: [], y: [] });
  useEffect(() => {
    const widthSize = cacheW / 24;
    const heightSize = cacheH / 24;
    const currentAdsorbLineList: any = { x: [], y: [] };
    for (let i = 1; i < 24; i++) {
      currentAdsorbLineList.x.push(i * widthSize);
      currentAdsorbLineList.y.push(i * heightSize);
    }
    setAdsorbLineList(currentAdsorbLineList);
  }, [cacheW, cacheH])

  return (
    <StyleWrapper className="group-wrapper" ref={cacheWhRef}>
      <AbsoluteWrapper className="group-absolute" x={0} y={0}>
        <RelativeWrapper className="group-relative">
          <GroupWidgetCore1 widgetIds={widget.config.children || []} groupRect={{ width: cacheW, height: cacheH }} />
        </RelativeWrapper>
      </AbsoluteWrapper>

      {editing && <EditMask />}
      {editing && adsorbLineList.x.map(item => <div style={{ position: 'absolute', left: item + 'px', width: 0, height: '100%', borderRight: '1px dashed #1B9AEE' }}></div>)}
      {editing && adsorbLineList.y.map(item => <div style={{ position: 'absolute', top: item + 'px', width: '100%', height: 0, borderBottom: '1px dashed #1B9AEE' }}></div>)}
    </StyleWrapper>
  );
});

const AbsoluteWrapper = styled.div<{ x: number; y: number }>`
  position: absolute;
  top: ${p => -p.y + 'px'};
  left: ${p => -p.x + 'px'};
  z-index: ${LEVEL_10};
  flex: 1;
`;
const RelativeWrapper = styled.div`
  position: relative;
  flex: 1;
`;
const StyleWrapper = styled.div`
  display: flex;
  flex: 1;
  &:hover .widget-tool-dropdown {
    visibility: visible;
  }
`;
