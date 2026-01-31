import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, InputNumber, Input, message } from 'antd';
import { PlusOutlined, MinusOutlined } from '@ant-design/icons';
import { getMembers, addBalance, deductBalance } from '../api/client';

export default function WalletsPage() {
    const [loading, setLoading] = useState(false);
    const [members, setMembers] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [modalType, setModalType] = useState<'add' | 'deduct'>('add');
    const [selectedMember, setSelectedMember] = useState<any>(null);
    const [form] = Form.useForm();

    const loadMembers = async () => {
        setLoading(true);
        try {
            const response = await getMembers('APPROVED');
            setMembers(response.data);
        } catch (error) {
            message.error('載入會員失敗');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMembers();
    }, []);

    const handleAdjust = (member: any, type: 'add' | 'deduct') => {
        setSelectedMember(member);
        setModalType(type);
        setModalVisible(true);
        form.resetFields();
    };

    const handleSubmit = async (values: any) => {
        try {
            if (modalType === 'add') {
                await addBalance(selectedMember.telegramId, values.amount, values.note);
                message.success('增加餘額成功');
            } else {
                await deductBalance(selectedMember.telegramId, values.amount, values.note);
                message.success('扣除餘額成功');
            }
            setModalVisible(false);
            loadMembers();
        } catch (error: any) {
            message.error(error.response?.data?.error || '操作失敗');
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
            title: '操作',
            key: 'action',
            render: (_: any, record: any) => (
                <>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => handleAdjust(record, 'add')}
                        style={{ marginRight: 8 }}
                    >
                        增加
                    </Button>
                    <Button
                        danger
                        icon={<MinusOutlined />}
                        onClick={() => handleAdjust(record, 'deduct')}
                    >
                        扣除
                    </Button>
                </>
            ),
        },
    ];

    return (
        <div>
            <h1>錢包管理</h1>
            <Table
                loading={loading}
                dataSource={members}
                columns={columns}
                rowKey="telegramId"
            />

            <Modal
                title={modalType === 'add' ? '增加餘額' : '扣除餘額'}
                open={modalVisible}
                onCancel={() => setModalVisible(false)}
                onOk={() => form.submit()}
            >
                <Form form={form} onFinish={handleSubmit} layout="vertical">
                    <Form.Item label="用戶">
                        <Input value={selectedMember?.username || selectedMember?.telegramId} disabled />
                    </Form.Item>
                    <Form.Item
                        label="金額"
                        name="amount"
                        rules={[{ required: true, message: '請輸入金額' }]}
                    >
                        <InputNumber min={0.01} style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item label="備註" name="note">
                        <Input.TextArea rows={3} />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
}
