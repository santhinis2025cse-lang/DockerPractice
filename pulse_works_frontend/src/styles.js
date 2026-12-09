import styled, { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  * { box-sizing: border-box; }
  body { margin:0; font-family: Inter, Arial, sans-serif; background:#f7f7f5; color:#171717; }
  button,input,textarea,select { font:inherit; }
  button { cursor:pointer; }
  a { color:inherit; text-decoration:none; }
`;
export const Shell = styled.div`
  min-height: 100vh;
  background: #f7f7f5;
`;
export const Topbar = styled.header`
  height: 64px;
  background: #111;
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 5;
`;
export const Brand = styled.div`
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.5px;
  span {
    color: #f4c400;
  }
`;
export const Layout = styled.div`
  display: flex;
  min-height: calc(100vh - 64px);
`;
export const Sidebar = styled.aside`
  width: 220px;
  background: #151515;
  color: #ddd;
  padding: 22px 14px;
  @media (max-width: 800px) {
    width: 72px;
    .label {
      display: none;
    }
  }
`;
export const Nav = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;
export const NavItem = styled.button`
  border: 0;
  background: transparent;
  color: #bbb;
  text-align: left;
  padding: 12px;
  border-radius: 10px;
  display: flex;
  gap: 10px;
  align-items: center;
  width: 100%;
  &:hover {
    background: #252525;
    color: white;
  }
  &.active {
    background: #f4c400;
    color: #111;
    font-weight: 700;
  }
`;
export const Main = styled.main`
  flex: 1;
  padding: 28px;
  max-width: 1400px;
  width: 100%;
  margin: auto;
`;
export const HeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  margin-bottom: 24px;
  @media (max-width: 650px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;
export const Title = styled.h1`
  margin: 0;
  font-size: 30px;
`;
export const Muted = styled.p`
  color: #777;
  margin: 7px 0 0;
`;
export const Button = styled.button`
  border: 0;
  border-radius: 9px;
  padding: 11px 16px;
  font-weight: 700;
  background: #f4c400;
  color: #111;
  &:hover {
    filter: brightness(0.95);
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
export const SecondaryButton = styled(Button)`
  background: #e9e9e7;
`;
export const DangerButton = styled(Button)`
  background: #df3d3d;
  color: white;
`;
export const Card = styled.section`
  background: white;
  border: 1px solid #e5e5e2;
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.04);
`;
export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 16px;
  margin-bottom: 22px;
`;
export const StatNumber = styled.div`
  font-size: 30px;
  font-weight: 800;
  margin-top: 8px;
`;
export const Form = styled.form`
  display: grid;
  gap: 16px;
  max-width: 760px;
`;
export const Field = styled.label`
  display: grid;
  gap: 7px;
  font-weight: 700;
  font-size: 14px;
`;
export const Input = styled.input`
  border: 1px solid #d7d7d3;
  border-radius: 9px;
  padding: 12px;
  outline: none;
  &:focus {
    border-color: #f4c400;
    box-shadow: 0 0 0 3px rgba(244, 196, 0, 0.15);
  }
`;
export const Textarea = styled.textarea`
  ${Input};
  min-height: 120px;
  resize: vertical;
`;
export const Select = styled.select`
  ${Input};
`;
export const Row = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
`;
export const TaskGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
`;
export const Badge = styled.span`
  display: inline-block;
  padding: 5px 9px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  background: ${(p) =>
    p.$type === "high"
      ? "#ffe3e3"
      : p.$type === "medium"
        ? "#fff0bd"
        : "#e4f5e7"};
  color: #333;
`;
export const Empty = styled(Card)`
  text-align: center;
  color: #777;
`;
export const LoginPage = styled.div`
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 20px;
  background: #111;
`;
export const LoginCard = styled(Card)`
  width: min(420px, 100%);
`;
export const ErrorText = styled.div`
  color: #c62828;
  font-size: 14px;
  font-weight: 600;
`;
export const Table = styled.div`
  overflow: auto;
  background: white;
  border: 1px solid #e5e5e2;
  border-radius: 15px;
`;
export const TableRow = styled.div`
  display: grid;
  grid-template-columns: 1.4fr 1.5fr 0.8fr 0.8fr 1.2fr;
  min-width: 760px;
  padding: 15px 18px;
  border-bottom: 1px solid #eee;
  align-items: center;
`;
export const Small = styled.span`
  font-size: 13px;
  color: #777;
`;
