import { useState, useEffect } from 'react';
import { Table, Card, message } from 'antd';
import { getCommissions } from '../api/client';
import type { ColumnsType } from 'antd/es/table';

interface CommissionRecord {
    id: string;
    gameId: string;
    betId: string;
    telegramId: string;
    amount: number;
    createdAt: string;
    member?: {
        username: string;
    };
}

export default function CommissionsPage() {
    const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
    const [loading, setLoading] = useState(false);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await getCommissions(200);
            setCommissions(res.data);
        } catch (error) {
            message.error('載入水錢記錄失敗');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const columns: ColumnsType<CommissionRecord> = [
        {
            title: '時間',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (text: string) => new Date(text).toLocaleString('zh-TW'),
            width: 180,
        },
        {
            title: '遊戲 ID',
            dataIndex: 'gameId',
            key: 'gameId',
            render: (text: string) => text.substring(0, 8) + '...',
            width: 120,
        },
        {
            title: '下注 ID',
            dataIndex: 'betId',
            key: 'betId',
            render: (text: string) => text.substring(0, 8) + '...',
            width: 120,
        },
        {
            title: '用戶',
            dataIndex: ['member', 'username'],
            key: 'username',
            render: (text: string, record: CommissionRecord) =>
                text || record.telegramId,
            width: 150,
        },
        {
            title: '水錢金額',
            dataIndex: 'amount',
            key: 'amount',
            render: (amount: number) => (
                <span style={{ color: '#52c41a', fontWeight: 'bold' }}>
                    +{amount.toFixed(2)} 元
                </span>
            ),
            width: 120,
            align: 'right',
        },
    ];

    const totalCommission = commissions.reduce((sum, record) => sum + record.amount, 0);

    return (
        <div>
            <h1>水錢收入記錄</h1>

            <Card style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <p style={{ margin: 0, color: '#8c8c8c' }}>顯示記錄總計</p>
                        <h2 style={{ margin: '8px 0 0 0', color: '#52c41a' }}>
                            {totalCommission.toFixed(2)} 元
                        </h2>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, color: '#8c8c8c' }}>記錄筆數</p>
                        <h2 style={{ margin: '8px 0 0 0' }}>
                            {commissions.length} 筆
                        </h2>
                    </div>
                </div>
            </Card>

            <Table
                columns={columns}
                dataSource={commissions}
                rowKey="id"
                loading={loading}
                pagination={{
                    pageSize: 50,
                    showTotal: (total) => `共 ${total} 筆記錄`,
                }}
            />
        </div>
    );
}
