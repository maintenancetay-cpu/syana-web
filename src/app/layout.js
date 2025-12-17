// src/app/layout.js

import { Cairo } from "next/font/google";
import "@/app/globals.css";
import { ToastContainer } from "react-toastify";

// تعريف خط Cairo كمتغير CSS
const cairo = Cairo({
  variable: "--font-cairo", // ← هذا يُنشئ: :root { --font-cairo: "Cairo", sans-serif; }
  subsets: ["arabic", "latin", "latin-ext"],
  weight: ["200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata = {
  title: "Syana Tay",
  description: "موقع الصيانه الخاص بصيدليات الطيبى",
  designer: ["Attia Fathy", "Mostafa Yasser"],
  other: {
    "Content-Security-Policy":
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:;",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1.0,
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="antialiased">
        {children}
        <ToastContainer
          position="top-center"
          autoClose={1500}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={true}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </body>
    </html>
  );
}
