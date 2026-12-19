import React from "react";
import GridShape from "../../components/common/GridShape";
// import { Link } from "react-router-dom";
// import ThemeTogglerTwo from "../../components/common/ThemeTogglerTwo";
import { useTranslation } from "react-i18next";
import SwitchLanguageDropDown from "../../components/common/SwitchLanguageDropDown";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  const lan = localStorage.getItem("language");

  return (
    <div
      className="relative w-full min-h-screen"
      dir={lan == "ar" ? "rtl" : "ltr"}
    >
      <div className="relative flex flex-col lg:grid lg:grid-cols-2 w-full min-h-screen">
        <section className="relative flex lg:flex-col justify-center bg-gray-50 min-h-screen dark:bg-gray-900 p-6 sm:p-10">
          <div className="mx-2 w-full  my-10 flex items-center justify-center">
            {children}
          </div>
        </section>

        <aside className="relative hidden lg:flex items-center justify-center">
          <img
            aria-hidden="true"
            src="/images/camel.jpg"
            alt=""
            decoding="async"
            fetchPriority="low"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-b from-cedar/25 via-cedar/45 to-ink/75"
          />
          <div className="absolute inset-0 bg-linear-to-tr from-apache/15 via-transparent to-gin/10" />
          <div className="relative z-10 flex flex-col items-center justify-center max-w-md px-6">
            <div className="relative w-full rounded-2xl border border-white/20 bg-white/10 backdrop-blur-[50px] p-6 text-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)]">
              <p className="font-bold leading-relaxed text-white/95">
                {t("signinForm.disc")}
              </p>
            </div>

            <div className="absolute inset-0 z-0 flex items-center justify-center">
              <GridShape />
            </div>
          </div>
        </aside>
        <div className="fixed top-6 right-6 z-50">
          <SwitchLanguageDropDown
            className={
              lan === "ar" ? "" : "bg-white/20 text-gray-800  dark:text-white "
            }
          />
        </div>
        {/* Desktop */}
        {/* <div className="hidden lg:block fixed bottom-6 right-6 z-50">
          <ThemeTogglerTwo />
        </div> */}

        {/* Mobile */}
        {/* <div className="lg:hidden fixed top-6 left-6 z-50">
          <ThemeTogglerTwo />
        </div> */}
      </div>
    </div>
  );
}
