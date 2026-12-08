import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "RASAA | هوش مصنوعی راسا",
  description: "چت، برنامه‌نویسی، تولید و ویرایش هوشمند",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
