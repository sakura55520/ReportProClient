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

import {
  ExportOutlined,
  FormOutlined,
  GlobalOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ProfileOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Layout, Menu, Space } from 'antd';
import { Avatar, MenuListItem, Popup } from 'app/components';
import useI18NPrefix from 'app/hooks/useI18NPrefix';
import {
  selectCurrentOrganization,
  selectDownloadPolling,
  selectLicenseNoticePolling,
  selectOrganizationListLoading,
} from 'app/pages/MainPage/slice/selectors';
import { getOrganizations } from 'app/pages/MainPage/slice/thunks';
import { selectLoggedInUser, selectSystemInfo } from 'app/slice/selectors';
import { logout } from 'app/slice/thunks';
import { BASE_RESOURCE_URL } from 'globalConstants';
import { changeLang, getLang } from 'locales/i18n';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import styled from 'styled-components/macro';
import {
  BORDER_RADIUS,
  FONT_SIZE_ICON_SM,
  SPACE_LG,
  SPACE_MD,
  SPACE_TIMES,
  SPACE_XS,
  WHITE,
} from 'styles/StyleConstants';
import themeSlice from 'styles/theme/slice';
import { selectThemeKey } from 'styles/theme/slice/selectors';
import { ThemeKeyType } from 'styles/theme/slice/types';
import { changeAntdTheme, saveTheme } from 'styles/theme/utils';
import { downloadFile } from '../../../utils/fetch';
import { useMainSlice } from '../slice';
import { DownloadListPopup } from './DownloadListPopup';
import { LicenseListPopup } from './LicenseListPopup';
import { ModifyPassword } from './ModifyPassword';
import { Profile } from './Profile';
import { loadLicenseNotices, loadTasks } from './service';

const { Header } = Layout;

type HeadbarProps = {
  collapsed: boolean;
  setCollapsed: any;
};
const Headbar = function (props: HeadbarProps) {
  const { collapsed, setCollapsed } = props;
  const t = useI18NPrefix('main');
  const { actions } = useMainSlice();
  const [profileVisible, setProfileVisible] = useState(false);
  const [modifyPasswordVisible, setModifyPasswordVisible] = useState(false);
  const systemInfo = useSelector(selectSystemInfo);
  const currentOrganization = useSelector(selectCurrentOrganization);
  const loggedInUser = useSelector(selectLoggedInUser);
  const organizationListLoading = useSelector(selectOrganizationListLoading);
  const downloadPolling = useSelector(selectDownloadPolling);
  const licenseNoticePolling = useSelector(selectLicenseNoticePolling);
  const themeKey = useSelector(selectThemeKey);
  const lang = getLang();
  const dispatch = useDispatch();
  const { i18n } = useTranslation();
  const history = useHistory();

  const hideProfile = useCallback(() => {
    setProfileVisible(false);
  }, []);
  const hideModifyPassword = useCallback(() => {
    setModifyPasswordVisible(false);
  }, []);

  const organizationListVisibleChange = useCallback(
    visible => {
      if (visible && !organizationListLoading) {
        dispatch(getOrganizations());
      }
    },
    [dispatch, organizationListLoading],
  );

  const handleChangeThemeFn = useCallback(
    (theme: ThemeKeyType) => {
      if (themeKey !== theme) {
        dispatch(themeSlice.actions.changeTheme(theme));
        changeAntdTheme(theme);
        saveTheme(theme);
      }
    },
    [dispatch, themeKey],
  );

  const userMenuSelect = useCallback(
    ({ key }) => {
      switch (key) {
        case 'profile':
          setProfileVisible(true);
          break;
        case 'logout':
          dispatch(
            logout(() => {
              history.replace('/');
            }),
          );
          break;
        case 'password':
          setModifyPasswordVisible(true);
          break;
        case 'zh':
        case 'en':
          if (i18n.language !== key) {
            changeLang(key);
          }
          break;
        case 'dark':
        case 'light':
          handleChangeThemeFn(key);
          break;
        default:
          break;
      }
    },
    [dispatch, history, i18n, handleChangeThemeFn],
  );

  const onSetPolling = useCallback(
    (polling: boolean) => {
      dispatch(actions.setDownloadPolling(polling));
      dispatch(actions.setLicenseNoticePolling(polling));
    },
    [dispatch, actions],
  );

  return (
    <Headerbar>
      <HeaderFlex>
        {React.createElement(
          collapsed ? MenuUnfoldOutlined : MenuFoldOutlined,
          {
            className: 'trigger',
            onClick: () => setCollapsed(!collapsed),
          },
        )}
      </HeaderFlex>

      <div>
        <Space>
          <LicenseListPopup
            polling={licenseNoticePolling}
            setPolling={onSetPolling}
            onLoadTasks={loadLicenseNotices}
            onLicenseFile={
              () => {
                alert('onLicenseFile');
              }
              // if (item.id) {
              //   downloadFile(item.id).then(() => {
              //     dispatch(actions.setDownloadPolling(true));
              //   });
              // }
            }
          />

          <DownloadListPopup
            polling={downloadPolling}
            setPolling={onSetPolling}
            onLoadTasks={loadTasks}
            onDownloadFile={item => {
              if (item.id) {
                downloadFile(item.id).then(() => {
                  dispatch(actions.setDownloadPolling(true));
                });
              }
            }}
          />
          {/*{systemInfo?.tenantManagementMode ===*/}
          {/*  TenantManagementMode.Platform && (*/}
          {/*  <Popup*/}
          {/*    content={<OrganizationList />}*/}
          {/*    trigger={['click']}*/}
          {/*    placement="rightBottom"*/}
          {/*    onVisibleChange={organizationListVisibleChange}*/}
          {/*  >*/}
          {/*    <li>*/}
          {/*      <Tooltip title={t('nav.organization.title')} placement="right">*/}
          {/*        <Avatar*/}
          {/*          src={`${BASE_RESOURCE_URL}${currentOrganization?.avatar}`}*/}
          {/*        >*/}
          {/*          <BankFilled />*/}
          {/*        </Avatar>*/}
          {/*      </Tooltip>*/}
          {/*    </li>*/}
          {/*  </Popup>*/}
          {/*)}*/}
          <Popup
            content={
              <Menu
                prefixCls="ant-dropdown-menu"
                selectable={false}
                selectedKeys={[lang!, themeKey]}
                onClick={userMenuSelect}
              >
                <MenuListItem
                  key="language"
                  prefix={<GlobalOutlined className="icon" />}
                  title={<p>{t('nav.account.switchLanguage.title')}</p>}
                  sub
                >
                  <MenuListItem key="zh">中文</MenuListItem>
                  <MenuListItem key="en">English</MenuListItem>
                </MenuListItem>
                {/*<MenuListItem*/}
                {/*  key="theme"*/}
                {/*  prefix={<SkinOutlined className="icon" />}*/}
                {/*  title={<p>{t('nav.account.switchTheme.title')}</p>}*/}
                {/*  sub*/}
                {/*>*/}
                {/*  <MenuListItem key="light" prefix={<ThemeBadge />}>*/}
                {/*    {t('nav.account.switchTheme.light')}*/}
                {/*  </MenuListItem>*/}
                {/*  <MenuListItem*/}
                {/*    key="dark"*/}
                {/*    prefix={<ThemeBadge background={BLACK} />}*/}
                {/*  >*/}
                {/*    {t('nav.account.switchTheme.dark')}*/}
                {/*  </MenuListItem>*/}
                {/*</MenuListItem>*/}
                {/*<Menu.Divider />*/}
                <MenuListItem
                  key="profile"
                  prefix={<ProfileOutlined className="icon" />}
                >
                  <p>{t('nav.account.profile.title')}</p>
                </MenuListItem>
                <MenuListItem
                  key="password"
                  prefix={<FormOutlined className="icon" />}
                >
                  <p>{t('nav.account.changePassword.title')}</p>
                </MenuListItem>
                <MenuListItem
                  key="logout"
                  prefix={<ExportOutlined className="icon" />}
                >
                  <p>{t('nav.account.logout.title')}</p>
                </MenuListItem>
              </Menu>
            }
            trigger={['click']}
            placement="bottom"
          >
            <li>
              <Avatar src={`${BASE_RESOURCE_URL}${loggedInUser?.avatar}`}>
                <UserOutlined />
              </Avatar>
            </li>
          </Popup>
        </Space>
        <Profile visible={profileVisible} onCancel={hideProfile} />
        <ModifyPassword
          visible={modifyPasswordVisible}
          onCancel={hideModifyPassword}
        />
      </div>
    </Headerbar>
  );
};

export default Headbar;

const Headerbar = styled(Header)`
  z-index: 1;
  display: flex;
  height: 48px;
  padding: 0 16px;
  line-height: 48px;
  background: #fff !important;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
`;

const Titlebar = styled.h1`
  font-size: 18px;
  font-weight: 600;
  line-height: 32px;
  color: rgba(0, 0, 0, 0.85);
`;

const HeaderFlex = styled.div`
  flex: 1 1 0%;
`;

const Toolbar = styled.ul`
  flex-shrink: 0;
  padding: 0 ${SPACE_LG};
  margin-bottom: ${SPACE_LG};

  > li {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: ${SPACE_XS} 0;
    margin: ${SPACE_MD} 0;
    font-size: ${FONT_SIZE_ICON_SM};
    color: ${p => p.theme.textColorDisabled};
    cursor: pointer;
    border-radius: ${BORDER_RADIUS};

    &:hover {
      color: ${p => p.theme.primary};
      background-color: ${p => p.theme.bodyBackground};
    }
  }
`;

const ThemeBadge = styled.span<{ background?: string }>`
  width: ${SPACE_TIMES(4)};
  height: ${SPACE_TIMES(4)};
  background-color: ${p => p.background || WHITE};
  border-radius: 50%;
  box-shadow: 0 0 2px 1px rgba(0, 0, 0, 0.2);
`;
