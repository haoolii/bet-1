import { Outlet, Link, useLocation } from 'react-router-dom';
import { Layout as AntLayout, Menu } from 'antd';
import {
    UserOutlined,
    WalletOutlined,
    TrophyOutlined,
    SettingOutlined,
    BarChartOutlined,
    DollarOutlined,
} from '@ant-design/icons';

const { Header, Content, Sider } = AntLayout;

export default function Layout() {
    const location = useLocation();

    const menuItems = [
        {
            key: '/members',
            icon: <UserOutlined />,
            label: <Link to="/members">會員管理</Link>,
        },
        {
            key: '/wallets',
            icon: <WalletOutlined />,
            label: <Link to="/wallets">錢包管理</Link>,
        },
        {
            key: '/bets',
            icon: <BarChartOutlined />,
            label: <Link to="/bets">投注記錄</Link>,
        },
        {
            key: '/games',
            icon: <TrophyOutlined />,
            label: <Link to="/games">遊戲監控</Link>,
        },
        {
            key: '/commissions',
            icon: <DollarOutlined />,
            label: <Link to="/commissions">水錢記錄</Link>,
        },
        {
            key: '/settings',
            icon: <SettingOutlined />,
            label: <Link to="/settings">系統設定</Link>,
        },
    ];

    return (
        <AntLayout style={{ minHeight: '100vh' }}>
            <Header style={{ color: 'white', fontSize: '20px', fontWeight: 'bold' }}>
                🎲 骰子快三 - 管理後台
            </Header>
            <AntLayout>
                <Sider width={200} theme="light">
                    <Menu
                        mode="inline"
                        selectedKeys={[location.pathname]}
                        items={menuItems}
                        style={{ height: '100%', borderRight: 0 }}
                    />
                </Sider>
                <AntLayout style={{ padding: '24px' }}>
                    <Content
                        style={{
                            background: 'white',
                            padding: 24,
                            margin: 0,
                            minHeight: 280,
                        }}
                    >
                        <Outlet />
                    </Content>
                </AntLayout>
            </AntLayout>
        </AntLayout>
    );
}
