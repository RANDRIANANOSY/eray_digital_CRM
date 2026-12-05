import type { ReactNode } from "react";
import logoUrl from "@/assets/eray.jpg";

interface AuthSplitLayoutProps {
  welcomeTitle: string;
  headline: string;
  description: string;
  children: ReactNode;
  compact?: boolean;
}

export function AuthSplitLayout({
  welcomeTitle,
  headline,
  description,
  children,
  compact = false,
}: AuthSplitLayoutProps) {
  return (
    <div
      className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 md:p-10 font-sans overflow-x-hidden"
      style={{
        background: "linear-gradient(135deg, #1b6fc6 0%, #0f5bb1 50%, #083e7c 100%)",
      }}
    >
      {/* Main Split Card */}
      <div
        className={`relative w-full max-w-[920px] bg-white dark:bg-card rounded-[24px] shadow-[0_28px_70px_-15px_rgba(3,25,58,0.55)] overflow-hidden flex flex-col md:flex-row ${
          compact ? "md:min-h-[620px]" : "md:min-h-[550px]"
        } animate-fade-in-up`}
      >
        {/* Desktop Decorative 3D Curved Blue Background & Spheres */}
        <div
          aria-hidden="true"
          className="hidden md:block absolute pointer-events-none rounded-full"
          style={{
            width: "650px",
            height: "650px",
            top: "-85px",
            left: "-195px",
            background: "radial-gradient(circle at 28% 28%, #2179d2 0%, #0e59a8 58%, #073972 100%)",
            boxShadow: "12px 10px 35px rgba(7, 52, 107, 0.22)",
          }}
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute pointer-events-none rounded-full z-10"
          style={{
            width: "240px",
            height: "240px",
            bottom: "-85px",
            left: "-70px",
            background: "radial-gradient(circle at 32% 28%, #2e8ae6 0%, #1162b5 55%, #073b75 100%)",
            boxShadow: "8px -4px 24px rgba(4, 28, 64, 0.3)",
          }}
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute pointer-events-none rounded-full z-10"
          style={{
            width: "195px",
            height: "195px",
            bottom: "22px",
            left: "255px",
            background: "radial-gradient(circle at 30% 25%, #2b86e2 0%, #1160b2 55%, #063872 100%)",
            boxShadow: "0 18px 36px rgba(6, 44, 92, 0.38)",
          }}
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute pointer-events-none rounded-full z-10"
          style={{
            width: "120px",
            height: "120px",
            bottom: "-56px",
            right: "-36px",
            background: "radial-gradient(circle at 30% 25%, #2d87e2 0%, #1161b4 60%, #083c78 100%)",
          }}
        />

        {/* LEFT PANEL - Welcome Copy */}
        <div
          className="relative w-full md:w-[46%] px-8 py-9 md:px-11 md:py-12 text-white flex flex-col justify-center overflow-hidden md:overflow-visible md:bg-transparent z-20"
          style={{
            backgroundColor: undefined,
          }}
        >
          {/* Mobile-only gradient banner */}
          <div
            aria-hidden="true"
            className="md:hidden absolute inset-0 pointer-events-none"
            style={{
              background: "linear-gradient(135deg, #1b73ca 0%, #0e59a8 60%, #073972 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="md:hidden absolute -bottom-14 -right-10 w-40 h-40 rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 30% 25%, #2b86e2 0%, #1160b2 60%, #063872 100%)",
            }}
          />

          <div className="relative z-10 max-w-[270px] mx-auto md:mx-0 md:-mt-16 text-center md:text-left">
            <div className="inline-flex items-center gap-2.5 mb-5 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full pl-1.5 pr-3.5 py-1">
              <div className="h-7 w-7 rounded-full bg-white flex items-center justify-center p-1 shadow-sm">
                <img src={logoUrl} alt="Eray Logo" className="h-5 w-5 object-contain" />
              </div>
              <span className="text-xs font-semibold tracking-wide text-white">Eray CRM</span>
            </div>

            <h1 className="text-3xl md:text-[34px] font-extrabold tracking-wide uppercase leading-tight font-display">
              {welcomeTitle}
            </h1>
            <p className="text-xs md:text-sm font-bold tracking-wider uppercase text-blue-100 mt-1.5">
              {headline}
            </p>
            <p className="text-xs md:text-[13px] text-blue-100/85 leading-relaxed mt-3.5 font-normal">
              {description}
            </p>
          </div>
        </div>

        {/* RIGHT PANEL - Form Content */}
        <div
          className={`relative z-20 w-full md:w-[54%] px-6 sm:px-10 ${
            compact ? "py-7 md:py-8 md:px-10" : "py-8 md:py-12 md:px-12"
          } flex flex-col justify-center bg-white dark:bg-card md:bg-transparent`}
        >
          <div className="w-full max-w-[360px] mx-auto">{children}</div>
        </div>
      </div>
    </div>
  );
}

