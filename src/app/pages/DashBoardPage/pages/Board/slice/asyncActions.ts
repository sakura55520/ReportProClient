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
import { DownloadFileType } from 'app/constants';
import migrateWidgetChartConfig from 'app/migration/BoardConfig/migrateWidgetChartConfig';
import { migrateWidgets } from 'app/migration/BoardConfig/migrateWidgets';
import { FilterSearchParamsWithMatch } from 'app/pages/MainPage/pages/VizPage/slice/types';
import { mainActions } from 'app/pages/MainPage/slice';
import { ExecuteToken } from 'app/pages/SharePage/slice/types';
import { ChartDataRequest } from 'app/types/ChartDataRequest';
import { makeDownloadDataExcel, makeDownloadDataTask } from 'app/utils/fetch';
import { RootState } from 'types';
import { UniqWith } from 'utils/object';
import { boardActions } from '.';
import { getBoardChartRequests } from '../../../utils';
import {
  getChartDataView,
  getDashBoardByResBoard,
  getDataChartsByServer,
  getInitBoardInfo,
  getScheduleBoardInfo,
} from '../../../utils/board';
import { getWidgetInfoMapByServer, getWidgetMap } from '../../../utils/widget';
import { PageInfo } from './../../../../MainPage/pages/ViewPage/slice/types';
import {
  fetchAvailableSourceFunctions,
  getChartWidgetDataAsync,
  getWidgetData,
} from './thunk';
import {
  BoardState,
  DataChart,
  ServerDashboard,
  VizRenderMode,
  WidgetData,
} from './types';
import { message } from 'antd';
import domtoimage from 'dom-to-image';
import { downloadByUrl } from 'utils/utils';
import moment from 'moment';
import * as echarts from 'echarts';
import cloneDeep from 'lodash/cloneDeep';

export const handleServerBoardAction =
  (params: {
    data: ServerDashboard;
    renderMode: VizRenderMode;
    filterSearchMap?: FilterSearchParamsWithMatch;
    executeToken?: Record<string, ExecuteToken>;
  }) =>
  async (dispatch, getState) => {
    const { data, renderMode, filterSearchMap, executeToken } = params;
    const dashboard = getDashBoardByResBoard(data);
    const { datacharts, views: serverViews, widgets: serverWidgets } = data;

    const dataCharts: DataChart[] = getDataChartsByServer(
      datacharts,
      serverViews,
    );
    let migratedWidgets = migrateWidgets(serverWidgets, dashboard.config.type);
    migratedWidgets = migrateWidgetChartConfig(migratedWidgets);

    const { widgetMap, wrappedDataCharts, controllerWidgets } = getWidgetMap(
      migratedWidgets,
      dataCharts,
      dashboard.config.type,
      serverViews,
      filterSearchMap,
    );
    const widgetIds = Object.values(widgetMap).map(w => w.id);
    let boardInfo = getInitBoardInfo({
      id: dashboard.id,
      widgetIds,
      controllerWidgets,
    });
    if (renderMode === 'schedule') {
      boardInfo = getScheduleBoardInfo(boardInfo, widgetMap);
    }

    const widgetInfoMap = getWidgetInfoMapByServer(widgetMap);
    const allDataCharts: DataChart[] = dataCharts.concat(wrappedDataCharts);
    const viewViews = getChartDataView(serverViews, allDataCharts);

    if (viewViews) {
      const idList = UniqWith(
        Object.values(viewViews).map(v => {
          return { sourceId: v.sourceId, viewId: v.id };
        }),
        (a, b) => a.sourceId === b.sourceId,
      );

      idList.forEach(({ sourceId, viewId }) => {
        dispatch(
          fetchAvailableSourceFunctions({
            sourceId: sourceId,
            authorizedToken: executeToken?.[viewId]?.authorizedToken || '',
            renderMode,
          }),
        );
      });
    }

    await dispatch(
      boardActions.setBoardState({
        board: dashboard,
        boardInfo: boardInfo,
      }),
    );
    allDataCharts.forEach(dc => {
      let view = viewViews.find(view => view.id === dc.viewId);
      if (dc.config) {
        if (!dc.config.computedFields) dc.config.computedFields = [];
        (view?.computedFields || []).forEach(item => {
          if (
            dc.config.computedFields.every(
              ele => JSON.stringify(item) !== JSON.stringify(ele),
            )
          )
            dc.config.computedFields.push(item);
        });
      }
    });
    dispatch(boardActions.setViewMap(viewViews));
    dispatch(boardActions.setDataChartToMap(allDataCharts));
    dispatch(
      boardActions.setWidgetMapState({
        boardId: dashboard.id,
        widgetMap: widgetMap,
        widgetInfoMap: widgetInfoMap,
      }),
    );
  };
export const getWidgetChartDatasAction =
  (boardId: string) => (dispatch, getState) => {
    const boardState = getState() as { board: BoardState };
    const boardMapWidgetMap = boardState.board.widgetRecord;
    const WidgetDataMap = boardState.board.widgetDataMap;
    const widgetMap = boardMapWidgetMap[boardId];
    const dataMap = Object.values(widgetMap || {})
      .filter(w => w.config.type === 'chart')
      .map(w => {
        const item = {
          id: w.id,
          name: w.config.name,
          data: WidgetDataMap[w.id],
        };
        return item;
      })
      .reduce((acc, cur) => {
        acc[cur.id] = cur;
        return acc;
      }, {} as Record<string, WidgetData | undefined>);

    return dataMap;
  };
export const getBoardStateAction =
  (boardId: string) => (dispatch, getState) => {
    const boardState = getState() as { board: BoardState };
    const boardMapWidgetMap = boardState.board.widgetRecord;
    const widgetMap = boardMapWidgetMap[boardId];
    const board = boardState.board.boardRecord[boardId];
    const dataChartMap = boardState.board.dataChartMap;
    return {
      board,
      widgetMap,
      dataChartMap,
    };
  };
export const boardDownLoadAction =
  (params: { boardId: string; downloadType: DownloadFileType }) =>
  async (dispatch, getState) => {
    const state = getState() as RootState;
    const { boardId, downloadType } = params;
    const vizs = state.viz?.vizs;
    const folderId = vizs?.filter(v => v.relId === boardId)[0].id;
    const boardInfoRecord = state.board?.boardInfoRecord;
    let imageWidth = 0;

    if (boardInfoRecord) {
      const { boardWidthHeight } = Object.values(boardInfoRecord)[0];
      imageWidth = boardWidthHeight[0];
    }

    const { requestParams, fileName } = await dispatch(
      getBoardDownloadParams({ boardId }),
    );

    dispatch(
      makeDownloadDataTask({
        downloadParams:
          downloadType === DownloadFileType.Excel
            ? requestParams
            : [{ analytics: false, vizType: 'dashboard', vizId: folderId }],
        fileName,
        downloadType,
        imageWidth,
        resolve: () => {
          dispatch(mainActions.setDownloadPolling(true));
        },
      }),
    );
  };
export const getBoardDownloadParams =
  (params: { boardId: string }) => (dispatch, getState) => {
    const { boardId } = params;
    const boardState = getState() as { board: BoardState };
    const widgetMapMap = boardState.board.widgetRecord;
    const widgetMap = widgetMapMap[boardId];
    const viewMap = boardState.board.viewMap;
    const dataChartMap = boardState.board.dataChartMap;

    const fileName = boardState.board?.boardRecord?.[boardId].name || 'board';
    let requestParams = getBoardChartRequests({
      widgetMap,
      viewMap,
      dataChartMap,
    }) as ChartDataRequest[];

    return { requestParams, fileName };
  };

export const widgetsQueryAction =
  ({ boardId, renderMode, chartIds, callBack }: any) =>
  (dispatch, getState) => {
    const pageInfo: Partial<PageInfo> = {
      pageNo: 1,
    };
    const boardState = getState() as { board: BoardState };
    const boardMapWidgetMap = boardState.board.widgetRecord;
    const widgetMap = boardMapWidgetMap[boardId];

    let requests = Object.values(widgetMap).filter(it => it.config.type === 'chart');
    if (chartIds.length > 0)
      requests = requests.filter(it => chartIds.some(item => item.relId == it.datachartId));
    
    requests = requests.map(it => {
      return dispatch(
        getChartWidgetDataAsync({
          boardId,
          widgetId: it.id,
          renderMode,
          option: { pageInfo },
        }),
      );
    });
    Promise.all(requests).then(() => {
      callBack && callBack();
    });
  };

export const resetControllerAction =
  ({ boardId, renderMode }) =>
  async (dispatch, getState) => {
    const boardState = getState() as { board: BoardState };
    const boardInfo = boardState.board.boardInfoRecord[boardId];
    if (!boardInfo) return;
    dispatch(boardActions.resetControlWidgets({ boardId }));
    const boardMapWidgetMap = boardState.board.widgetRecord;
    const widgetMap = boardMapWidgetMap[boardId];

    const pageInfo: Partial<PageInfo> = {
      pageNo: 1,
    };

    Object.values(widgetMap).forEach(widget => {
      dispatch(
        getWidgetData({
          boardId,
          widget: widget,
          renderMode,
          option: { pageInfo },
        }),
      );
    });
  };

export const widgetsExportImgAction =
  (params: { boardId: string; boardName: string, downloadType: DownloadFileType }) =>
  async (dispatch, getState) => {
    const { boardId, boardName } = params;
    const dom = document.getElementById(boardId);
    if (dom) {
      const originalDomList: { element: HTMLElement; display: string }[] = [];
      const iframes = dom.querySelectorAll("iframe");
      iframes.forEach(iframe => {
        const chart: any = iframe?.contentDocument?.querySelectorAll("[id^='reportx-']")?.[0];
        if (!chart) return;
        const chartInstance = echarts?.getInstanceByDom(chart as HTMLElement);
        if (!chartInstance) return;

        originalDomList.push({ 
          element: iframe, 
          display: iframe.style.display 
        });

        const base64 = chartInstance.getDataURL({
          type: 'png',
          backgroundColor: '#fff',
          excludeComponents: ['toolbox']
        });

        // 创建 img 元素替换原图表容器
        const img = document.createElement('img');
        img.className = 'iframe-placeholder';
        img.src = base64;
        // 保持原有样式
        const computedStyle = window.getComputedStyle(iframe);
        img.style.width = computedStyle.width;
        img.style.height = computedStyle.height;
        
        iframe.style.display = 'none';
        iframe.parentNode?.insertBefore(img, iframe);
      });
      domtoimage.toPng(dom).then((dataUrl) => {
        originalDomList.forEach(({ element, display }) => {
          element.style.display = display;
        });
        dom.querySelectorAll('.iframe-placeholder').forEach(el => el.remove());
        downloadByUrl({ 
          fileName: `${boardName || boardId}_${moment().format('YYYY-MM-DD_HH_mm_ss')}`,
          url: dataUrl 
        });
      })
    } else {
      message.error('获取图表失败');
    }
  };

export const widgetsExportExcelAction =
  (params: { boardId: string; downloadType: DownloadFileType; chartIds?: any[] }) =>
  async (dispatch, getState) => {
    const state = getState() as RootState;
    const { boardId, downloadType, chartIds } = params;
    const vizs = state.viz?.vizs;
    const folderId = vizs?.filter(v => v.relId === boardId)[0].id;
    const boardInfoRecord = state.board?.boardInfoRecord;
    const boardMapWidgetMap = state.board?.widgetRecord;
    let imageWidth = 0;

    if (boardInfoRecord) {
      const { boardWidthHeight } = Object.values(boardInfoRecord)[0];
      imageWidth = boardWidthHeight[0];
    }

    const { requestParams, fileName } = await dispatch(
      getBoardDownloadParams({ boardId }),
    );

    const searchParams = new URLSearchParams(window.location.search);
    const mesUserName = searchParams.get('mesUserName') || '';

    let currentRequestParams = cloneDeep(requestParams);
    if (chartIds && chartIds.length > 0) {
      const widgetMap = boardMapWidgetMap?.[boardId] || {};
      const referenceCharts = Object.values(widgetMap).filter(it => chartIds.some(item => item.relId == it.datachartId));
      currentRequestParams = currentRequestParams.filter(item => referenceCharts.some(ele => item.vizId == ele.id));
    }

    dispatch(
      makeDownloadDataExcel({
        downloadParams:
          downloadType === DownloadFileType.Excel
            ? currentRequestParams
            : [{ analytics: false, vizType: 'dashboard', vizId: folderId }],
        fileName,
        downloadType,
        imageWidth,
        mesUserName,
        resolve: () => {},
      }),
    );
  };

export const widgetsFullScreenAction = () => async (dispatch, getState) => {
  if (!document.fullscreenElement) {
    let element = document.documentElement;
    if (element.requestFullscreen) {
      element.requestFullscreen();
    } else if ((element as any).mozRequestFullScreen) {
      (element as any).mozRequestFullScreen();
    } else if ((element as any).msRequestFullscreen) {
      (element as any).msRequestFullscreen();
    } else if ((element as any).webkitRequestFullscreen) {
      (element as any).webkitRequestFullScreen();
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if ((document as any).msExitFullscreen) {
      (document as any).msExitFullscreen();
    } else if ((document as any).mozCancelFullScreen) {
      (document as any).mozCancelFullScreen();
    } else if ((document as any).webkitExitFullscreen) {
      (document as any).webkitExitFullscreen();
    }
  }
};
