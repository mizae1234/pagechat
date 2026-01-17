import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'Unified Chat Platform',
    description: 'Multi-tenant unified chat platform for merchants - Manage Facebook and LINE messages in one place',
    keywords: ['chat', 'messenger', 'facebook', 'line', 'customer support', 'multi-tenant'],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="th">
            <body className="antialiased">
                {children}
            </body>
        </html>
    );
}
