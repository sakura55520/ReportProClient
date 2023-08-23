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

import useI18NPrefix from 'app/hooks/useI18NPrefix';
import {ChartDataConfig} from 'app/types/ChartConfig';
import {FC, memo, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {
  AlignCenterOutlined,
  CaretRightOutlined,
  PauseOutlined,
} from '@ant-design/icons';
import { format } from 'sql-formatter';
import { Space, Tooltip } from 'antd';
import styled from 'styled-components/macro';
import {FONT_SIZE_BASE, INFO, SPACE_XS, WARNING} from 'styles/StyleConstants';
import {useHotkeys} from 'react-hotkeys-hook';
import MonacoEditor, {monaco} from 'react-monaco-editor';
import {useDispatch, useSelector} from 'react-redux';
import {selectThemeKey} from 'styles/theme/slice/selectors';
import debounce from 'lodash/debounce';
import {language} from 'monaco-editor/esm/vs/basic-languages/sql/sql';
import {EditorContext} from "app/pages/ChartWorkbenchPage/contexts/EditorContext"
import {ToolbarButton} from "../../../../../../components";
import {ViewViewModelStages} from "../../../../../MainPage/pages/ViewPage/constants";

const ChartDataConfigPanel: FC<{
  onChange: (
    ancestors: number[],
    config: ChartDataConfig,
    needRefresh?: boolean,
  ) => void;
}> = memo(
  ({ onChange }) => {
    const editorInstanceRef = useRef<monaco.editor.IStandaloneCodeEditor>()
    const theme = useSelector(selectThemeKey);
    const t = useI18NPrefix('view.editor');

    // Toolbar
    const [stage, setState] = useState(0)
    const formatSQL = useCallback(() => {
      let value = editorInstanceRef.current?.getValue() as string
      value = format(value, {
        denseOperators: true,
        logicalOperatorNewline: 'before',
      })
      editorInstanceRef.current?.setValue(value)
    }, [editorInstanceRef]);


    // Editor
    const run = useCallback(() => {
      const sql = editorInstanceRef.current?.getValue()
      console.log('run fn: sql', sql)

      onChange?.(
        [0],
        {
          key: 'key',
          useSql: true,
          sql
        },
        true
      )

    }, [editorInstanceRef]);

    const editorWillMount = useCallback(
      editor => {
        editor.languages.register({ id: 'sql' });
        editor.languages.setMonarchTokensProvider('sql', language);
      },
      [],
    );

    const editorDidMount = useCallback(
      (editor: monaco.editor.IStandaloneCodeEditor) => {
        console.log('editorDidMount', editor)
        editorInstanceRef.current = editor;

        // Removing the tooltip on the read-only editor
        // https://github.com/microsoft/monaco-editor/issues/1742
        const messageContribution = editor.getContribution(
          'editor.contrib.messageController',
        );
        editor.onDidAttemptReadOnlyEdit(() => {
          (messageContribution as any).showMessage(
            t('readonlyTip'),
            editor.getPosition(),
          );
        });
      },
      [t],
    );

    useEffect(() => {
      editorInstanceRef.current?.addCommand(
        monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
        run,
      );
    }, [editorInstanceRef]);

    useHotkeys(
      'ctrl+enter,command+enter',
      () => {
        run();
      },
      [run],
    );


    return (
      <StyledChartDataConfigPanel>
        <Toolbar>
          <Space>
            <Tooltip
              title={
                <TipTitle
                  title={[
                    `${t('run')}`,
                    t('runWinTip'),
                    t('runMacTip'),
                  ]}
                />
              }
              placement="bottom"
            >
              <ToolbarButton
                icon={
                  stage === ViewViewModelStages.Running ? (
                    <PauseOutlined />
                  ) : (
                    <CaretRightOutlined />
                  )
                }
                color={INFO}
                onClick={run}
              />
            </Tooltip>
            <Tooltip title={t('beautify')} placement="bottom">
              <ToolbarButton
                icon={<AlignCenterOutlined />}
                onClick={formatSQL}
              />
            </Tooltip>
          </Space>
        </Toolbar>
        <MonacoEditor
          language="sql"
          theme={`vs-${theme}`}
          options={{
            fontSize: FONT_SIZE_BASE * 0.875,
            minimap: { enabled: false },
          }}
          editorWillMount={editorWillMount}
          editorDidMount={editorDidMount}
        />
      </StyledChartDataConfigPanel>
    );
  },
);

export default ChartDataConfigPanel;

const StyledChartDataConfigPanel = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  //padding: ${SPACE_XS} 0;
  //padding: ${SPACE_XS} 0;
`;

const Toolbar = styled.div`
  padding-left: 19px;
  //border-bottom: 1px solid #EFF2F5;
  //margin-bottom: 4px;
`;

const TipTitle = ({ title }: { title: string[] }) => {
  return (
    <TipTitleWrapper>
      {title.map((s, index) => (
        <p key={index}>{s}</p>
      ))}
    </TipTitleWrapper>
  );
};

const TipTitleWrapper = styled.div`
  display: flex;
  flex-direction: column;
`;
