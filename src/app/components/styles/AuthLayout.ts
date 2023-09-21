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

import styled from 'styled-components/macro';
import {
  BORDER_RADIUS,
  FONT_SIZE_BASE,
  FONT_SIZE_HEADING,
  FONT_SIZE_ICON_XL,
  FONT_WEIGHT_MEDIUM,
  SPACE_MD,
  SPACE_SM,
  SPACE_TIMES,
  SPACE_XL,
  SPACE_XS,
} from 'styles/StyleConstants';

export const Form = styled.div`
  width: 460px;
  padding: 50px 60px 65px;
  background-color: ${p => p.theme.componentBackground};
  border-radius: ${BORDER_RADIUS};
  box-shadow: 0px 0px 8px 0px rgba(54, 78, 212, 0.2);

  .ant-form-item {
    margin-bottom: 24px;

    &.last {
      margin-bottom: 0;
    }
  }

  .ant-form-item-with-help {
    margin-bottom: ${SPACE_XS};
  }

  .ant-input-affix-wrapper {
    height: 44px;
  }

  input {
    color: #fff;
    background: transparent;
    transition: color 1111111111s ease-out 1111111111s,
      background-color 111111111111s ease-out 1111111111s;
  }

  .ant-input-prefix {
    margin-right: 8px;
  }

  .ant-input,
  .ant-input-affix-wrapper {
    color: ${p => p.theme.textColorSnd};
    border-color: ${p => p.theme.borderColorBase};

    &:hover,
    &:focus {
      border-color: ${p => p.theme.borderColorBase};
      box-shadow: none;
    }
  }

  .ant-input-affix-wrapper:focus,
  .ant-input-affix-wrapper-focused {
    box-shadow: none;
  }
`;

export const Picture = styled.div`
  display: flex;
  align-items: center;
  height: ${SPACE_TIMES(24)};
  margin-top: ${SPACE_XL};
  font-size: ${FONT_SIZE_BASE * 4}px;
  color: ${p => p.color || p.theme.normal};
`;

export const Title = styled.h1`
  margin: ${SPACE_XL} 0 ${SPACE_MD};
  font-size: ${FONT_SIZE_ICON_XL};
  font-weight: ${FONT_WEIGHT_MEDIUM};
  color: ${p => p.theme.textColorSnd};
`;

export const Description = styled.p`
  margin-bottom: ${SPACE_SM};
  font-size: ${FONT_SIZE_HEADING};
  color: ${p => p.theme.textColorLight};

  .btn {
    font-size: ${FONT_SIZE_HEADING};
  }
`;
