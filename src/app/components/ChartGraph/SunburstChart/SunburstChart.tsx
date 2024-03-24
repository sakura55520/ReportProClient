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

import BasicSunburstChart from '../BasicSunburstChart';

class SunburstChart extends BasicSunburstChart {
  chart: any = null;

  constructor() {
    super({
      id: 'sunburst-chart',
      name: 'viz.palette.graph.names.sunburstChart',
      icon: 'fsux_tubiao_bingtu2',
    });
  }
}

export default SunburstChart;
