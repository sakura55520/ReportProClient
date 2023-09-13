import logo from 'app/assets/images/logo.png';
import styled from 'styled-components';

export function Brand() {
  return (
    <Header>
      <img src={logo} alt="logo" />
    </Header>
  );
}

const Header = styled.header`
  position: absolute;
  top: 48px;
  left: 48px;
`;
