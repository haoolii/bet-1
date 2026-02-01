import { Card, Statistic, Row, Col, Tag } from 'antd';

interface Props {
    stats: {
        userCount: number;
        totalBalance: number;
        gameStatus: string;
        poolBalance: number;
    };
}

const STATUS_COLORS: Record<string, string> = {
    'BETTING_OPEN': 'green',
    'BETTING_CLOSING': 'orange',
    'BETTING_CLOSED': 'red',
    'ROLLING': 'blue',
    'SETTLING': 'purple',
    'REST': 'default',
    'IDLE': 'default',
};

export default function Statistics({ stats }: Props) {
    return (
        <div>
            <Card title="遊戲狀態" size="small" style={{ marginBottom: 16 }}>
                <Tag color={STATUS_COLORS[stats.gameStatus] || 'default'} style={{ fontSize: 16 }}>
                    {stats.gameStatus || 'IDLE'}
                </Tag>
            </Card>

            <Card title="系統統計" size="small">
                <Row gutter={[16, 16]}>
                    <Col span={12}>
                        <Statistic
                            title="虛擬用戶數"
                            value={stats.userCount}
                        />
                    </Col>
                    <Col span={12}>
                        <Statistic
                            title="總餘額"
                            value={stats.totalBalance}
                            precision={2}
                            suffix="元"
                        />
                    </Col>
                    <Col span={24}>
                        <Statistic
                            title="彩池餘額"
                            value={stats.poolBalance}
                            precision={2}
                            suffix="元"
                            valueStyle={{ color: '#3f8600' }}
                        />
                    </Col>
                </Row>
            </Card>
        </div>
    );
}
