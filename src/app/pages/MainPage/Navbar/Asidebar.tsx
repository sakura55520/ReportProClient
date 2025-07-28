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
  FileTextOutlined,
  FunctionOutlined,
  SafetyCertificateFilled,
  SettingFilled,
  SettingOutlined,
} from '@ant-design/icons';
import { Layout, Menu } from 'antd';
import logo from 'app/assets/images/logo.png';
import useI18NPrefix from 'app/hooks/useI18NPrefix';
import { selectOrgId } from 'app/pages/MainPage/slice/selectors';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, RouteComponentProps, withRouter } from 'react-router-dom';
import styled from 'styled-components/macro';
import { LEVEL_10 } from 'styles/StyleConstants';
import { ResourceTypes } from '../pages/PermissionPage/constants';

type AsidebarProps = RouteComponentProps<any> & {
  collapsed: boolean;
};

interface IMenu {
  openKeys: string[];
  selectedKey: string;
}

const { Sider } = Layout;
const Asidebar = function (props: AsidebarProps) {
  const { location, collapsed } = props;
  const orgId = useSelector(selectOrgId);

  const t = useI18NPrefix('main');

  const subNavs = useMemo(
    () => [
      {
        name: 'variables',
        title: t('subNavs.variables.title'),
        icon: <FunctionOutlined />,
        module: ResourceTypes.Manager,
      },
      {
        name: 'orgSettings',
        title: t('subNavs.orgSettings.title'),
        icon: <SettingOutlined />,
        module: ResourceTypes.Manager,
      },
      {
        name: 'resourceMigration',
        title: t('subNavs.resourceMigration.title'),
        icon: <ExportOutlined />,
        module: ResourceTypes.Manager,
      },
    ],
    [t],
  );

  const navs = useMemo(
    () => [
      {
        name: `/vizs`,
        title: t('nav.vizs'),
        icon: <i className="iconfont icon-xietongzhihuidaping" />,
        module: ResourceTypes.Viz,
      },
      {
        name: `/sources`,
        title: t('nav.sources'),
        icon: <i className="iconfont icon-shujukupeizhi" />,
        module: ResourceTypes.Source,
      },
      {
        name: `/views`,
        title: t('nav.views'),
        icon: <i className="iconfont icon-24gf-table" />,
        module: ResourceTypes.View,
      },
      {
        name: `/schedules`,
        title: t('nav.schedules'),
        icon: <i className="iconfont icon-fasongyoujian" />,
        module: ResourceTypes.Schedule,
      },
      {
        name: `/members`,
        title: t('nav.members'),
        icon: <i className="iconfont icon-users1" />,
        module: ResourceTypes.User,
      },
      {
        name: `/permissions/subject`,
        title: t('nav.permissions'),
        icon: <SafetyCertificateFilled />,
        module: ResourceTypes.Manager,
      },
      {
        name: `/settings`,
        title: t('nav.settings'),
        icon: <SettingFilled />,
        module: ResourceTypes.Manager,
        children: [
          {
            name: `/settings/variables`,
            title: t('subNavs.variables.title'),
            icon: <FunctionOutlined />,
            module: ResourceTypes.Manager,
          },
          {
            name: `/settings/orgSettings`,
            title: t('subNavs.orgSettings.title'),
            icon: <SettingOutlined />,
            module: ResourceTypes.Manager,
          },
          {
            name: `/settings/licenseSettings`,
            title: t('subNavs.licenseSettings.title'),
            icon: <FileTextOutlined />,
            module: ResourceTypes.Manager,
          },
          {
            name: `/settings/resourceMigration`,
            title: t('subNavs.resourceMigration.title'),
            icon: <ExportOutlined />,
            module: ResourceTypes.Manager,
          },
        ],
      },
    ],
    [subNavs, t, orgId],
  );

  const [menu, setMenu] = useState<IMenu>({ openKeys: [''], selectedKey: '' });

  useEffect(() => {
    const recombineOpenKeys = (openKeys: string[]) => {
      let i = 0;
      let strPlus = '';
      let tempKeys: string[] = [];
      // 多级菜单循环处理
      while (i < openKeys.length) {
        strPlus += openKeys[i];
        tempKeys.push(strPlus);
        i++;
      }
      return tempKeys;
    };
    const getOpenAndSelectKeys = () => {
      return {
        openKeys: recombineOpenKeys(
          location.pathname.match(/[/](\w+)/gi) || [],
        ),
        selectedKey: location.pathname,
      };
    };
    const menu = getOpenAndSelectKeys();

    setMenu(menu);
  }, [location.pathname]);

  const menuClick = (e: any) => {
    setMenu(state => ({ ...state, selectedKey: e.name }));
  };

  const openMenu: any = (v: string[]) => {
    setMenu(state => ({ ...state, openKeys: v }));
  };

  const renderMenuItem = item => (
    <Menu.Item key={item.name} icon={item.icon}>
      <Link to={(item.route || item.name) + (item.query || '')}>
        <span className="nav-text">{item.title}</span>
      </Link>
    </Menu.Item>
  );

  const renderSubMenu = item => {
    return (
      <Menu.SubMenu
        key={item.name}
        title={
          <span>
            <span className="nav-text">{item.title}</span>
          </span>
        }
        icon={item.icon}
      >
        {item.children!.map(sub =>
          sub.children ? renderSubMenu(sub) : renderMenuItem(sub),
        )}
      </Menu.SubMenu>
    );
  };

  return (
    <Sider trigger={null} collapsible collapsed={collapsed} theme="dark">
      <MainNav>
        <Brand href="/">
          <img src={logo} alt="C-Report" height={40} />
          <span className="title">C-Report</span>
          <span style={{ fontSize: 12, color: 'white', marginLeft: 5 }}>
            {process.env.REACT_APP_ENV_NAME}
          </span>
        </Brand>

        <MenuBar
          theme={'dark' as any}
          mode="inline"
          inlineCollapsed={collapsed}
          selectedKeys={menu.openKeys}
          openKeys={menu.openKeys}
          onOpenChange={openMenu}
          onClick={menuClick}
        >
          {navs.map(item => {
            return item.children && item.children.length
              ? renderSubMenu(item)
              : renderMenuItem(item);
          })}
        </MenuBar>
      </MainNav>
    </Sider>
  );
};

export default withRouter(Asidebar);

const MenuBar = styled(Menu)`
  margin-top: -4px;
`;
const MainNav = styled.div`
  z-index: ${LEVEL_10};
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  .ant-menu {
    border-right: 0;
  }

  img {
    position: absolute;
    clip: rect(0px, 40px, 40px, 0px);
  }

  .title {
    margin-left: 60px;
    font-size: 18px;
    color: white;
  }
`;
const Brand = styled.a`
  display: flex;
  align-items: center;
  height: 48px;
  padding-left: 13px;
  .ant-layout-sider-collapsed & {
    padding-left: 22px;
  }
`;
