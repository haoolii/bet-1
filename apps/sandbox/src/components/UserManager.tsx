import { useState } from 'react';
import { Card, InputNumber, Button, message, Space, Statistic, Row, Col } from 'antd';
import { UserAddOutlined, DollarOutlined } from '@ant-design/icons';
import { sandboxApi } from '../services/api';

interface Props {
    onStatsUpdate: (stats: any) => void;
}

export default function UserManager({ onStatsUpdate }: Props) {
    const [userCount, setUserCount] = useState(10);
    const [fundAmount, setFundAmount] = useState(1000);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({ userCount: 0, totalBalance: 0 });

    const handleGenerateUsers = async () => {
        setLoading(true);
        try {
            const res = await sandboxApi.generateUsers(userCount);
            message.success(`成功生成 ${res.data.count} 個虛擬用戶`);
            await loadStats();
        } catch (error: any) {
            message.error(error.response?.data?.error || '生成失敗');
        } finally {
            setLoading(false);
        }
    };

    const handleFundUsers = async () => {
        setLoading(true);
        try {
            const res = await sandboxApi.fundUsers(fundAmount);
            message.success(`成功為 ${res.data.count} 個用戶充值`);
            await loadStats();
        } catch (error: any) {
            message.error(error.response?.data?.error || '充值失敗');
        } finally {
            setLoading(false);
        }
    };

    const loadStats = async () => {
        try {
            const res = await sandboxApi.getStats();
            setStats(res.data);
            onStatsUpdate(res.data);
        } catch (error) {
            console.error('Failed to load stats:', error);
        }
    };

    return (
        <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Card title="生成虛擬用戶" size="small">
                <Space direction="vertical" style={{ width: '100%' }}>
                    <div>
                        <label>用戶數量：</label>
                        <InputNumber
                            min={1}
                            max={1000}
                            value={userCount}
                            onChange={(val) => setUserCount(val || 10)}
                            style={{ width: '100%', marginTop: 8 }}
                        />
                    </div>
                    <Button
                        type="primary"
                        icon={<UserAddOutlined />}
                        onClick={handleGenerateUsers}
                        loading={loading}
                        block
                    >
                        生成虛擬用戶
                    </Button>
                </Space>
            </Card>

            <Card title="批量充值" size="small">
                <Space direction="vertical" style={{ width: '100%' }}>
                    <div>
                        <label>充值金額：</label>
                        <InputNumber
                            min={1}
                            max={1000000}
                            value={fundAmount}
                            onChange={(val) => setFundAmount(val || 1000)}
                            style={{ width: '100%', marginTop: 8 }}
                        />
                    </div>
                    <Button
                        type="primary"
                        icon={<DollarOutlined />}
                        onClick={handleFundUsers}
                        loading={loading}
                        block
                    >
                        批量充值
                    </Button>
                </Space>
            </Card>

            <Card title="當前狀態" size="small">
                <Row gutter={16}>
                    <Col span={12}>
                        <Statistic title="虛擬用戶" value={stats.userCount} />
                    </Col>
                    <Col span={12}>
                        <Statistic
                            title="總餘額"
                            value={stats.totalBalance}
                            precision={2}
                            suffix="元"
                        />
                    </Col>
                </Row>
            </Card>
        </Space>
    );
}
