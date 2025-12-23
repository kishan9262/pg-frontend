import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/ThemeProvider';
import './globals.css';
import { StoreProvider } from '@/store/Provider';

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
                </StoreProvider>
            </body>
        </html>
    );
}
