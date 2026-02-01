import { Tabs } from 'antd';
import UserManager from './UserManager';
import BulkBetting from './BulkBetting';
import Statistics from './Statistics';

interface Props {
    onMessage: (message: any) => void;
    stats: any;
    onStatsUpdate: (stats: any) => void;
}

export default function ControlPanel({ onMessage, stats, onStatsUpdate }: Props) {
    const items = [
        {
            key: 'users',
            label: '👥 用戶管理',
            children: <UserManager onStatsUpdate={onStatsUpdate} />,
        },
        {
            key: 'betting',
            label: '💰 批量下注',
            children: <BulkBetting onMessage={onMessage} />,
        },
        {
            key: 'stats',
            label: '📊 統計資訊',
            children: <Statistics stats={stats} />,
        },
    ];

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '16px' }}>
            <h2 style={{ margin: '0 0 16px 0' }}>⚙️ 控制面板</h2>
            <Tabs
                items={items}
                style={{ flex: 1 }}
                tabBarStyle={{ marginBottom: 16 }}
            />
        </div>
    );
}
