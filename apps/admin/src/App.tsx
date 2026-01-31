import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/Layout';
import MembersPage from './pages/MembersPage';
import WalletsPage from './pages/WalletsPage';
import BetsPage from './pages/BetsPage';
import GamesPage from './pages/GamesPage';
import SettingsPage from './pages/SettingsPage';
import CommissionsPage from './pages/CommissionsPage';
import LoginPage from './pages/LoginPage';

// 簡單的路由保護
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
        return <Navigate to="/login" replace />;
    }
    return <>{children}</>;
};

const App: React.FC = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/" element={
                    <ProtectedRoute>
                        <MainLayout />
                    </ProtectedRoute>
                }>
                    <Route index element={<Navigate to="/members" replace />} />
                    <Route path="members" element={<MembersPage />} />
                    <Route path="wallets" element={<WalletsPage />} />
                    <Route path="bets" element={<BetsPage />} />
                    <Route path="games" element={<GamesPage />} />
                    <Route path="commissions" element={<CommissionsPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
};

export default App;
