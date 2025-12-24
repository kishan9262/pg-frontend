import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/ThemeProvider';
import './globals.css';
import { StoreProvider } from '@/store/Provider';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
    title: 'PG Management System',
    description: 'Manage your Paying Guest properties efficiently',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <StoreProvider>
                    <ThemeProvider>{children}</ThemeProvider>
                    <Toaster
                        position="top-right"
                        gutter={8}
                        toastOptions={{
                            duration: 1000, // 👈 auto remove in 2 seconds
                            style: {
                                background: '#1e293b', // slate-800
                                color: '#f8fafc',
                                borderRadius: '10px',
                                padding: '12px 16px',
                                fontSize: '14px',
                                boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                            },
                            success: {
                                iconTheme: {
                                    primary: '#22c55e',
                                    secondary: '#ecfdf5',
                                },
                            },
                            error: {
                                iconTheme: {
                                    primary: '#ef4444',
                                    secondary: '#fef2f2',
                                },
                            },
                        }}
                    />
                </StoreProvider>
            </body>
        </html>
    );
}
