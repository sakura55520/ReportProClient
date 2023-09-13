import login_bg from 'app/assets/images/login_bg.jpg';
import { ReactNode } from 'react';
import styled from 'styled-components';

interface LayoutLoginProps {
  className?: string;
  children?: ReactNode;
}

export function LayoutLogin({ className, children }: LayoutLoginProps) {
  return <Layout {...(className && { className })}>{children}</Layout>;
}

const Layout = styled.div`
  height: 100vh;
  overflow: hidden;
  background: url(${login_bg}) no-repeat center;
  background-size: cover;
`;
