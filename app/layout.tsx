import './globals.css';import type {Metadata} from 'next';
export const metadata:Metadata={title:'CloudWise | ABES Cloud Advisor',description:'Cloud service, deployment and cost advisor for ABES Cloud Hackathon 2026'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
