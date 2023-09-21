import login_bg from 'app/assets/images/login_bg.jpg';
import { ReactNode } from 'react';
import styled from 'styled-components';
import { Brand } from './Brand';

interface LayoutWithBrandProps {
  className?: string;
  children?: ReactNode;
}

export function LayoutWithBrand({ className, children }: LayoutWithBrandProps) {
  return (
    <Layout {...(className && { className })}>
      <Brand />
      {children}
    </Layout>
  );
}

const Layout = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  overflow: hidden;
  background: url(${login_bg}) no-repeat center;
  background-size: cover;

  &.setup-wrap {
    flex-direction: column;
  }
`;
