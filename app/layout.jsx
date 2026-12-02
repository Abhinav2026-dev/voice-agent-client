import './globals.css';

export const metadata = {
  title: 'Nexsales Voice Agent Dashboard',
  description: 'Live call monitoring and conversation history'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
