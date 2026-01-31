import { useState, useEffect } from 'react';
import { Table, Button, Tag, Space, message, Tabs } from 'antd';
import { CheckOutlined, StopOutlined } from '@ant-design/icons';
import { getMembers, approveMember, blockMember } from '../api/client';

export default function MembersPage() {
    const [loading, setLoading] = useState(false);
    const [pendingMembers, setPendingMembers] = useState<any[]>([]);
    const [approvedMembers, setApprovedMembers] = useState<any[]>([]);

    const loadMembers = async () => {
        setLoading(true);
        try {
            const [pending, approved] = await Promise.all([
                getMembers('PENDING'),
                getMembers('APPROVED'),
            ]);
            setPendingMembers(Array.isArray(pending.data) ? pending.data : []);
            setApprovedMembers(Array.isArray(approved.data) ? approved.data : []);
        } catch (error) {
            message.error('載入會員失敗');
            setPendingMembers([]);
            setApprovedMembers([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMembers();
    }, []);

    const handleApprove = async (telegramId: string) => {
        try {
            await approveMember(telegramId);
            message.success('審核通過');
            loadMembers();
        } catch (error) {
            message.error('操作失敗');
        }
    };

    const handleBlock = async (telegramId: string) => {
        try {
            await blockMember(telegramId);
            message.success('已停權');
            loadMembers();
        } catch (error) {
            message.error('操作失敗');
        }
    };

    const columns = [
        {
            title: 'Telegram ID',
            dataIndex: 'telegramId',
            key: 'telegramId',
        },
        {
            title: '用戶名',
            dataIndex: 'username',
            key: 'username',
            render: (text: string) => text || '-',
        },
        {
            title: '狀態',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                const color = status === 'APPROVED' ? 'green' : status === 'PENDING' ? 'orange' : 'red';
                const text = status === 'APPROVED' ? '已通過' : status === 'PENDING' ? '待審核' : '已停權';
                return <Tag color={color}>{text}</Tag>;
            },
        },
        {
            title: '可用餘額',
            dataIndex: ['wallet', 'balance'],
            key: 'balance',
            render: (balance: number) => `${balance?.toFixed(2) || 0} 元`,
        },
        {
            title: '凍結金額',
            dataIndex: ['wallet', 'frozenBalance'],
            key: 'frozenBalance',
            render: (frozen: number) => `${frozen?.toFixed(2) || 0} 元`,
        },
        {
            title: '建立時間',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (date: string) => date ? new Date(date).toLocaleString('zh-TW') : '-',
        },
        {
            title: '操作',
            key: 'action',
            render: (_: any, record: any) => (
                <Space>
                    {record.status === 'PENDING' && (
                        <Button
                            type="primary"
                            icon={<CheckOutlined />}
                            onClick={() => handleApprove(record.telegramId)}
                        >
                            通過
                        </Button>
                    )}
                    {record.status === 'APPROVED' && (
                        <Button
                            danger
                            icon={<StopOutlined />}
                            onClick={() => handleBlock(record.telegramId)}
                        >
                            停權
                        </Button>
                    )}
                </Space>
            ),
        },
    ];

    return (
        <div>
            <h1>會員管理</h1>
            <Tabs
                items={[
                    {
                        key: 'pending',
                        label: `待審核 (${pendingMembers.length})`,
                        children: (
                            <Table
                                loading={loading}
                                dataSource={pendingMembers}
                                columns={columns}
                                rowKey="telegramId"
                            />
                        ),
                    },
                    {
                        key: 'approved',
                        label: `已通過 (${approvedMembers.length})`,
                        children: (
                            <Table
                                loading={loading}
                                dataSource={approvedMembers}
                                columns={columns}
                                rowKey="telegramId"
                            />
                        ),
                    },
                ]}
            />
        </div>
    );
}
