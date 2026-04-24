import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import AiAssistant from './AiAssistant';
import type { ReactNode } from 'react';

interface LayoutProps {
    children?: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar />
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                {children || <Outlet />}
            </main>
            <AiAssistant />
        </div>
    );
}
