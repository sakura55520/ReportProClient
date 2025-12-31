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

import { ChartDataSectionType } from 'app/constants';
import {
  ChartConfig,
  ChartDataSectionField,
  ChartStyleConfig,
  LabelStyle,
  LegendStyle,
  LineStyle,
  SelectedItem,
  SeriesStyle,
} from 'app/types/ChartConfig';
import ChartDataSetDTO, { IChartDataSet } from 'app/types/ChartDataSet';
import { BrokerContext, BrokerOption } from 'app/types/ChartLifecycleBroker';
import {
  getAxisLabel,
  getAxisLine,
  getAxisTick,
  getColorizeGroupSeriesColumns,
  getColumnRenderName,
  getExtraSeriesDataFormat,
  getExtraSeriesRowData,
  getGridStyle,
  getReference2,
  getSelectedItemStyles,
  getSeriesTooltips4Polar2,
  getSeriesTooltips4Rectangular2,
  getSplitLine,
  getStyles,
  hadAxisLabelOverflowConfig,
  setOptionsByAxisLabelOverflow,
  toFormattedValue,
  transformToDataSet,
} from 'app/utils/chartHelper';
import { init } from 'echarts';
import { UniqArray } from 'utils/object';
import Chart from '../../../models/Chart';
import { ChartSelectionManager } from '../../../models/ChartSelectionManager';
import { BarBorderStyle } from '../BasicBarChart/types';
import Config from './config';
import { DoubleYChartXAxis, DoubleYChartYAxis, Series } from './types';
import { getYAxisIntervalConfig } from './utils';
class BasicDoubleYChart extends Chart {
  dependency = [];
  config = Config;
  chart: any = null;
  selectionManager?: ChartSelectionManager;

  constructor() {
    super('double-y', 'chartName', 'fsux_tubiao_shuangzhoutu');
    this.meta.requirements = [
      {
        group: 1,
        aggregate: [2, 999],
      },
    ];
  }

  onMount(options: BrokerOption, context: BrokerContext) {
    if (options.containerId === undefined || !context.document) {
      return;
    }

    this.chart = init(
      context.document.getElementById(options.containerId)!,
      'default',
    );
    this.selectionManager = new ChartSelectionManager(this.mouseEvents);
    this.selectionManager.attachWindowListeners(context.window);
    this.selectionManager.attachZRenderListeners(this.chart);
    this.selectionManager.attachEChartsListeners(this.chart);
  }

  onUpdated(options: BrokerOption, context: BrokerContext) {
    if (!options.dataset || !options.dataset.columns || !options.config) {
      return;
    }
    if (!this.isMatchRequirement(options.config)) {
      return this.chart?.clear();
    }
    this.selectionManager?.updateSelectedItems(options?.selectedItems);
    const newOptions = this.getOptions(
      options.dataset,
      options.config,
      options.selectedItems,
    );
    this.chart?.setOption(Object.assign({}, newOptions), true);
    
    // 数据加载完成后，自动触发最后一列数据的点击操作（仅当图表未处于选中状态时）
    setTimeout(() => {
      const autoClick = options?.config?.interactions?.find(item => item.key == 'autoClick')?.value;
      if (!autoClick) return;
      this.triggerLastColumnClick();
    }, 100);
  }

  private triggerLastColumnClick() {
    if (!this.chart || !this.selectionManager) {
      return;
    }
    
    // 检查图表是否已经有选中的项，如果有则不触发自动点击
    const currentSelectedItems = (this.selectionManager as any)._selectedItems;
    if (currentSelectedItems && currentSelectedItems.length > 0) {
      console.log('图表已有选中项，跳过自动点击操作');
      return;
    }
    
    try {
      // 获取当前图表选项以确定数据维度
      const currentOption = this.chart.getOption();
      if (!currentOption.series || currentOption.series.length === 0) {
        return;
      }
      
      const series = currentOption.series[0]; // 使用第一个系列的数据
      if (!series.data || series.data.length === 0) {
        return;
      }
      
      // 找到最后一列的索引
      const lastColumnIndex = series.data.length - 1;
      const seriesIndex = 0; // 使用第一个系列
      
      // 模拟点击事件参数
      const clickParams = {
        componentIndex: seriesIndex.toString(),
        dataIndex: lastColumnIndex.toString(),
        data: series.data[lastColumnIndex],
        componentType: 'series'
      };
      
      // 手动触发ChartSelectionManager的点击处理器
      this.selectionManager.echartsClickEventHandler(clickParams);
      
      console.log(`已自动触发最后一列数据的点击操作: 列索引 ${lastColumnIndex}`, clickParams);
    } catch (error) {
      console.warn('自动触发最后一列点击操作时出错:', error);
    }
  }

  onUnMount(options: BrokerOption, context: BrokerContext) {
    this.selectionManager?.removeWindowListeners(context.window);
    this.selectionManager?.removeZRenderListeners(this.chart);
    this.chart?.dispose();
  }

  onResize(options: BrokerOption, context: BrokerContext) {
    this.chart?.resize(context);
    hadAxisLabelOverflowConfig(this.chart?.getOption()) &&
      this.onUpdated(options, context);
  }

  private getOptions(
    dataset: ChartDataSetDTO,
    config: ChartConfig,
    selectedItems?: SelectedItem[],
  ) {
    const dataConfigs = config.datas || [];
    const styleConfigs = config.styles || [];
    const settingConfigs = config.settings || [];

    const chartDataSet = transformToDataSet(
      dataset.rows,
      dataset.columns,
      dataConfigs,
    );
    const groupConfigs = dataConfigs
      .filter(c => c.type === ChartDataSectionType.Group)
      .flatMap(config => config.rows || []);
    const colorConfigs: ChartDataSectionField[] = dataConfigs
      .filter(c => c.type === ChartDataSectionType.Color)
      .flatMap(config => config.rows || []);
    const infoConfigs = dataConfigs
      .filter(c => c.type === ChartDataSectionType.Info)
      .flatMap(config => config.rows || []);

    const leftMetricsConfigs = dataConfigs
      .filter(
        c => c.type === ChartDataSectionType.Aggregate && c.key === 'metricsL',
      )
      .flatMap(config => config.rows || []);
    const rightMetricsConfigs = dataConfigs
      .filter(
        c => c.type === ChartDataSectionType.Aggregate && c.key === 'metricsR',
      )
      .flatMap(config => config.rows || []);

    if (!leftMetricsConfigs.concat(rightMetricsConfigs)?.length) {
      return {};
    }

    const yAxisNames: string[] = leftMetricsConfigs
      .concat(rightMetricsConfigs)
      .map(getColumnRenderName);

    const series = this.getSeries(
      styleConfigs,
      settingConfigs,
      colorConfigs,
      groupConfigs,
      leftMetricsConfigs,
      rightMetricsConfigs,
      chartDataSet,
      selectedItems,
    );

    // @TM 溢出自动根据bar长度设置标尺
    const option = setOptionsByAxisLabelOverflow({
      chart: this.chart,
      xAxis: this.getXAxis(styleConfigs, groupConfigs, chartDataSet),
      yAxis: this.getYAxis(
        styleConfigs,
        leftMetricsConfigs,
        rightMetricsConfigs,
        chartDataSet,
      ),
      grid: getGridStyle(styleConfigs),
      series,
      yAxisNames,
    });

    let tooltip = colorConfigs?.length
      ? {
          trigger: 'item',
          formatter: this.getColorTooltipFormatterFunc(
            styleConfigs,
            groupConfigs,
            leftMetricsConfigs.concat(rightMetricsConfigs),
            colorConfigs,
            infoConfigs,
            chartDataSet,
          ),
        }
      : {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
          },
          formatter: this.getTooltipFormatterFunc(
            styleConfigs,
            groupConfigs,
            leftMetricsConfigs.concat(rightMetricsConfigs),
            [],
            infoConfigs,
            chartDataSet,
          ),
        };

    return {
      tooltip,
      legend: this.getLegend(styleConfigs, series),
      ...option,
    };
  }

  private getSeries(
    styles: ChartStyleConfig[],
    settingConfigs: ChartStyleConfig[],
    colorConfigs: ChartDataSectionField[],
    groupConfigs: ChartDataSectionField[],
    leftDeminsionConfigs,
    rightDeminsionConfigs,
    chartDataSet: IChartDataSet<string>,
    selectedItems?: SelectedItem[],
  ): Series[] {
    const _getSeriesByDemisionPostion =
      () =>
      (
        config: ChartDataSectionField,
        styles: ChartStyleConfig[],
        settings: ChartStyleConfig[],
        data: IChartDataSet<string>,
        direction: string,
        yAxisIndex: number,
        cIndex: number,
      ) => {
        if (colorConfigs.length && direction === 'leftY') {
          const secondGroupInfos = getColorizeGroupSeriesColumns(
            chartDataSet,
            colorConfigs[0],
          );
          return secondGroupInfos.map((sgCol, sgIndex) => {
            const k = Object.keys(sgCol)[0];
            const dataSet = sgCol[k];

            const itemStyleColor = colorConfigs?.[0]?.color?.colors?.find(
              c => c.key === k,
            );

            const [graphType, graphStyle] = getStyles(
              styles,
              [direction],
              ['graphType', 'graphStyle'],
            );

            let list = UniqArray(
              chartDataSet?.map(row => {
                return groupConfigs.map(g => row.getCell(g)).join('-');
              }),
            );

            let sum = 0;
            let currentData = list.map((d, dIndex) => {
              const row = dataSet.find(
                r =>
                  groupConfigs?.map(gc => String(r.getCell(gc))).join('-') ===
                  d,
              )!;
              let value = row?.getCell(config);
              sum += Number(value) || 0;
              return {
                ...config,
                ...getExtraSeriesRowData(row),
                ...getExtraSeriesDataFormat(config?.format),
                name: getColumnRenderName(config),
                value: config.chartType === 'plato' ? sum : value,
                ...getSelectedItemStyles(
                  cIndex * secondGroupInfos.length + sgIndex,
                  dIndex,
                  selectedItems || [],
                ),
              };
            });
            return {
              yAxisIndex,
              name: k,
              type:
                config.chartType === 'plato' || !graphType ? 'line' : graphType,
              sampling: 'average',
              data: currentData,
              ...this.getItemStyle(config),
              ...this.getGraphStyle(graphType, graphStyle),
              ...this.getLabelStyle(styles, direction),
              ...this.getSeriesStyle(styles),
              ...getReference2(settings, data, config, false, styles, direction),
              itemStyle: this.getSeriesItemStyle(styles, {
                color: itemStyleColor?.value,
              }),
              stack: config.chartType == 'stack' ? true : this.getSeriesStyle(styles)?.stack,
            };
          });
        } else {
          const [graphType, graphStyle] = getStyles(
            styles,
            [direction],
            ['graphType', 'graphStyle'],
          );
          let sum = 0;
          let currentData = chartDataSet.map((dc, dIndex) => {
            let value = dc.getCell(config);
            sum += Number(value);
            return {
              ...config,
              ...getExtraSeriesRowData(dc),
              ...getExtraSeriesDataFormat(config?.format),
              ...getSelectedItemStyles(cIndex, dIndex, selectedItems || []),
              value: config.chartType === 'plato' ? sum : value,
            };
          });
          return {
            yAxisIndex,
            name: getColumnRenderName(config),
            type:
              config.chartType === 'plato' || !graphType ? 'line' : graphType,
            sampling: 'average',
            data: currentData,
            ...this.getItemStyle(config),
            ...this.getGraphStyle(graphType, graphStyle),
            ...this.getLabelStyle(styles, direction),
            ...this.getSeriesStyle(styles),
            ...getReference2(settings, data, config, false, styles, direction),
            stack: config.chartType == 'stack' ? true : this.getSeriesStyle(styles)?.stack,
          };
        }
      };

    const series = []
      .concat(
        leftDeminsionConfigs.flatMap((lc, cIndex) =>
          _getSeriesByDemisionPostion()(
            lc,
            styles,
            settingConfigs,
            chartDataSet,
            'leftY',
            0,
            cIndex,
          ),
        ),
      )
      .concat(
        rightDeminsionConfigs.map((rc, cIndex) =>
          _getSeriesByDemisionPostion()(
            rc,
            styles,
            settingConfigs,
            chartDataSet,
            'rightY',
            1,
            cIndex + leftDeminsionConfigs.length,
          ),
        ),
      );
    return series;
  }

  private getSeriesItemStyle(
    styles: ChartStyleConfig[],
    itemStyle?: { color: string | undefined },
  ): BarBorderStyle {
    const [borderStyle, borderRadius] = getStyles(
      styles,
      ['bar'],
      ['borderStyle', 'radius'],
    );

    return {
      ...itemStyle,
      borderRadius,
      borderType: borderStyle?.type,
      borderWidth: borderStyle?.width,
      borderColor: borderStyle?.color,
    };
  }

  private getItemStyle(config): { itemStyle: { color: string | undefined } } {
    const color = config?.color?.start;
    return {
      itemStyle: {
        color,
      },
    };
  }

  private getGraphStyle(
    graphType,
    style,
  ): { lineStyle?: LineStyle; barWidth?: string; color?: string } {
    if (graphType === 'line') {
      return { lineStyle: style };
    } else {
      return {
        barWidth: style?.width,
        color: style?.color,
      };
    }
  }

  private getXAxis(
    styles: ChartStyleConfig[],
    xAxisConfigs: ChartDataSectionField[],
    chartDataSet: IChartDataSet<string>,
  ): DoubleYChartXAxis {
    const fisrtXAxisConfig = xAxisConfigs[0];
    const [
      showAxis,
      inverse,
      lineStyle,
      showLabel,
      font,
      rotate,
      showInterval,
      interval,
      overflow,
    ] = getStyles(
      styles,
      ['xAxis'],
      [
        'showAxis',
        'inverseAxis',
        'lineStyle',
        'showLabel',
        'font',
        'rotate',
        'showInterval',
        'interval',
        'overflow',
      ],
    );
    const [showVerticalLine, verticalLineStyle] = getStyles(
      styles,
      ['splitLine'],
      ['showVerticalLine', 'verticalLineStyle'],
    );

    return {
      type: 'category',
      tooltip: { show: true },
      inverse,
      axisLabel: getAxisLabel(
        showLabel,
        font,
        showInterval ? interval : null,
        rotate,
        overflow,
      ),
      axisLine: getAxisLine(showAxis, lineStyle),
      axisTick: getAxisTick(showLabel, lineStyle),
      splitLine: getSplitLine(showVerticalLine, verticalLineStyle),
      data: UniqArray(chartDataSet.map(d => d.getCell(fisrtXAxisConfig))),
    };
  }

  private getYAxis(
    styles: ChartStyleConfig[],
    leftDeminsionConfigs: ChartDataSectionField[],
    rightDeminsionConfigs: ChartDataSectionField[],
    chartDataSet: IChartDataSet<string>,
  ): DoubleYChartYAxis[] {
    const [showHorizonLine, horizonLineStyle] = getStyles(
      styles,
      ['splitLine'],
      ['showHorizonLine', 'horizonLineStyle'],
    );

    const yAxisIntervalConfig = getYAxisIntervalConfig(
      leftDeminsionConfigs,
      rightDeminsionConfigs,
      chartDataSet,
    );

    const _yAxisTemplate = (position, name, existPlato): DoubleYChartYAxis => {
      const [showAxis, inverse, font, showLabel, min, max] = getStyles(
        styles,
        [`${position}Y`],
        ['showAxis', 'inverseAxis', 'font', 'showLabel', 'min', 'max'],
      );
      const [format] = getStyles(
        styles,
        [`${position}Y`, 'modal'],
        ['YAxisNumberFormat'],
      );
      return {
        type: 'value',
        position,
        showTitleAndUnit: true,
        name,
        nameLocation: 'middle',
        nameGap: 50,
        nameRotate: 90,
        nameTextStyle: {
          color: '#666',
          fontFamily: 'PingFang SC',
          fontSize: 12,
        },
        min: (min || min == '0') ? min : yAxisIntervalConfig[position + 'Min'],
        max: (max || max == '0') ? max : (existPlato ? null : yAxisIntervalConfig[position + 'Max']),
        interval: (min || min == '0' || max || max == '0') ? null : yAxisIntervalConfig[position + 'Interval'],
        inverse,
        axisLine: getAxisLine(showAxis),
        axisLabel: {
          show: showLabel,
          formatter: v => toFormattedValue(v, format),
          ...font,
        },
        splitLine: getSplitLine(showHorizonLine, horizonLineStyle),
      };
    };

    const leftYAxisNames = leftDeminsionConfigs
      .map(getColumnRenderName)
      .join('/');
    const rightYAxisNames = rightDeminsionConfigs
      .map(getColumnRenderName)
      .join('/');

    let leftExistPlato = leftDeminsionConfigs.some(
      item => item.chartType === 'plato',
    );
    let rightExistPlato = rightDeminsionConfigs.some(
      item => item.chartType === 'plato',
    );

    return [
      _yAxisTemplate('left', leftYAxisNames, leftExistPlato),
      _yAxisTemplate('right', rightYAxisNames, rightExistPlato),
    ];
  }

  private getLegend(styles, series): LegendStyle {
    const seriesNames: string[] = (series || []).map((col: any) => col?.name);
    const [show, type, font, legendPos, selectAll] = getStyles(
      styles,
      ['legend'],
      ['showLegend', 'type', 'font', 'position', 'selectAll'],
    );
    let positions = {};
    let orient = '';

    switch (legendPos) {
      case 'top':
        orient = 'horizontal';
        positions = { top: 8, left: 8, right: 8, height: 32 };
        break;
      case 'bottom':
        orient = 'horizontal';
        positions = { bottom: 8, left: 8, right: 8, height: 32 };
        break;
      case 'left':
        orient = 'vertical';
        positions = { left: 8, top: 16, bottom: 24, width: 96 };
        break;
      default:
        orient = 'vertical';
        positions = { right: 8, top: 16, bottom: 24, width: 96 };
        break;
    }
    const selected: { [x: string]: boolean } = seriesNames.reduce(
      (obj, name) => ({
        ...obj,
        [name]: selectAll,
      }),
      {},
    );

    return {
      ...positions,
      show,
      type,
      orient,
      selected,
      data: seriesNames,
      textStyle: font,
    };
  }

  private getLabelStyle(
    styles: ChartStyleConfig[],
    direction: string,
  ): LabelStyle {
    const [showLabel, position, LabelFont] = getStyles(
      styles,
      [direction + 'Label'],
      ['showLabel', 'position', 'font'],
    );

    return {
      label: {
        show: showLabel,
        position,
        ...LabelFont,
        formatter: params => {
          const { value, data } = params;
          const formattedValue = toFormattedValue(value, data.format);
          const labels: string[] = [];
          labels.push(formattedValue);
          return labels.join('\n');
        },
      },
      labelLayout: { hideOverlap: true },
    };
  }

  private getColorTooltipFormatterFunc(
    styleConfigs: ChartStyleConfig[],
    groupConfigs: ChartDataSectionField[],
    aggregateConfigs: ChartDataSectionField[],
    colorConfigs: ChartDataSectionField[],
    infoConfigs: ChartDataSectionField[],
    chartDataSet: IChartDataSet<string>,
  ): (params) => string {
    return seriesParams => {
      const params = Array.isArray(seriesParams)
        ? seriesParams
        : [seriesParams];
      return getSeriesTooltips4Rectangular2(
        chartDataSet,
        params[0],
        groupConfigs,
        colorConfigs,
        aggregateConfigs,
        infoConfigs,
      );
    };
  }

  private getTooltipFormatterFunc(
    styleConfigs: ChartStyleConfig[],
    groupConfigs: ChartDataSectionField[],
    aggregateConfigs: ChartDataSectionField[],
    colorConfigs: ChartDataSectionField[],
    infoConfigs: ChartDataSectionField[],
    chartDataSet: IChartDataSet<string>,
  ): (params) => string {
    return seriesParams => {
      return getSeriesTooltips4Polar2(
        chartDataSet,
        seriesParams[0],
        groupConfigs,
        colorConfigs,
        aggregateConfigs,
        infoConfigs,
      );
    };
  }

  private getSeriesStyle(styles: ChartStyleConfig[]): SeriesStyle {
    const [smooth, stack, step, symbol] = getStyles(
      styles,
      ['graph'],
      ['smooth', 'stack', 'step', 'symbol'],
    );
    return { smooth, step, symbol: symbol ? 'emptyCircle' : 'none', stack };
  }
}

export default BasicDoubleYChart;
