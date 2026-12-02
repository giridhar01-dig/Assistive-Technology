import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AccessibilityProvider } from "@/contexts/accessibility-context";
import { AuthProvider } from "@/contexts/auth-context";
import { ToastProvider } from "@/contexts/toast-context";
import { APP_NAME, TAGLINE } from "@/lib/utils/constants";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: APP_NAME,
    template: `%s | ${APP_NAME}`,
  },
  description: TAGLINE,
  applicationName: APP_NAME,
};

/**
 * Applies saved preferences before first paint to avoid a flash of the
 * wrong theme. Keep the script dependency-free and failure-tolerant.
 */
const themeInitScript = `(function(){try{
  var p=JSON.parse(localStorage.getItem("accessbridge:prefs:v1")||"{}");
  var t=p.theme||"system";
  var dark=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);
  var r=document.documentElement;
  r.setAttribute("data-theme",dark?"dark":"light");
  r.setAttribute("data-contrast",p.contrastMode==="high"?"high":"normal");
  r.setAttribute("data-reduced-motion",String(!!p.reducedMotion));
  r.style.setProperty("--text-scale",String(typeof p.textScale==="number"?p.textScale:1));
}catch(e){document.documentElement.setAttribute("data-theme","light");}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col antialiased">
        <AccessibilityProvider>
          <ToastProvider>
            <AuthProvider>{children}</AuthProvider>
          </ToastProvider>
        </AccessibilityProvider>
      </body>
    </html>
  );
}
