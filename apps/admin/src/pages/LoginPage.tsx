import React, { useState } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

const LoginPage: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const onFinish = async (values: any) => {
        setLoading(true);
        try {
            const response = await api.post('/auth/login', values);
            if (response.data.success) {
                localStorage.setItem('admin_token', response.data.token);
                message.success('登入成功');
                navigate('/');
            }
        } catch (error: any) {
            message.error(error.response?.data?.message || '登入失敗');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f2f5' }}>
            <Card title="管理後台登入" style={{ width: 400, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                <Form
                    name="login"
                    onFinish={onFinish}
                    autoComplete="off"
                    layout="vertical"
                >
                    <Form.Item
                        name="username"
                        rules={[{ required: true, message: '請輸入帳號' }]}
                    >
                        <Input prefix={<UserOutlined />} placeholder="帳號" size="large" />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[{ required: true, message: '請輸入密碼' }]}
                    >
                        <Input.Password prefix={<LockOutlined />} placeholder="密碼" size="large" />
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={loading} block size="large">
                            登入
                        </Button>
                    </Form.Item>

                    <div style={{ textAlign: 'center', color: '#8c8c8c' }}>
                        預設帳號: admin / 密碼: admin
                    </div>
                </Form>
            </Card>
        </div>
    );
};

export default LoginPage;
