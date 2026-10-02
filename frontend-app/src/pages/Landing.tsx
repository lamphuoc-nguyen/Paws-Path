import type { ElementType, ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  GraduationCap,
  UsersRound,
  School,
  ChartNoAxesCombined,
  Bot,
  Download,
  BookOpenCheck,
  LayoutDashboard,
} from "lucide-react";

import MainLayout from "../layouts/MainLayout";
import Erth from "../assets/Erth.webp";

const roleCards = [
  {
    key: "students",
    color: "from-[#FB50DA] to-[#A558FC]",
    ink: "text-white",
    Icon: GraduationCap,
  },
  {
    key: "parents",
    color: "from-[#C2FE47] to-[#94C334]",
    ink: "text-[#090F43]",
    Icon: UsersRound,
  },
  {
    key: "school",
    color: "from-[#3EA7FE] to-[#1456E2]",
    ink: "text-white",
    Icon: School,
  },
] as const;

const pricing = [
  { key: "free", price: "0 đ", to: "/register/parent", popular: false, gradient: false },
  { key: "monthly", price: "149.000 đ", to: "/register", popular: true, gradient: true },
  { key: "yearly", price: "1.490.000 đ", to: "/register", popular: false, gradient: false },
  { key: "school", price: "50.000.000 đ", to: "/register/school", popular: false, gradient: false },
] as const;

const testimonials = [
  { key: "t1", name: "Le Thi Tuyet", avatar: "T" },
  { key: "t2", name: "Huynh Kha Tu", avatar: "T" },
  { key: "t3", name: "ABC Secondary School", avatar: "S" },
] as const;

const faqs = ["q1", "q2", "q3", "q4", "q5"] as const;
const steps = ["s1", "s2", "s3", "s4"] as const;

export default function Landing() {
  const { t } = useTranslation("landing");

  return (
    <MainLayout>
      {/* HERO */}
      <section className="relative min-h-[640px]">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center gap-10 px-6 pt-16 md:pt-[105px] lg:flex-row xl:px-0">
          <div className="w-full lg:w-[52%]">
            <h1 className="max-w-[760px] text-[40px] font-bold leading-[1.05] tracking-[1.44px] text-[#FF3BFF] sm:text-[54px] md:text-[72px]">
              {t("hero.title")}
            </h1>

            <p className="mt-8 max-w-[630px] text-[18px] font-normal leading-7 text-white sm:text-[20px] md:text-[24px]">
              {t("hero.subtitle")}
            </p>

            <div className="mt-10 flex flex-wrap gap-4 md:gap-7">
              <Link
                to="/register"
                className="rounded-full bg-white/20 px-6 py-4 text-[18px] font-semibold text-white transition hover:bg-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2FE47] md:px-8 md:py-6 md:text-[20px]"
              >
                {t("hero.start")}
              </Link>

              <Link
                to="/register/school"
                className="rounded-full bg-[#D3F501] px-6 py-4 text-[18px] font-semibold text-[#002DAC] outline outline-2 outline-white transition hover:scale-[1.03] focus-visible:outline-offset-2 focus-visible:outline-[#C2FE47] md:px-8 md:py-6 md:text-[20px]"
              >
                {t("hero.schools")}
              </Link>
            </div>
          </div>

          <div className="relative hidden h-[470px] flex-1 items-center justify-center lg:flex">
            <img
              src={Erth}
              width={560}
              height={604}
              loading="lazy"
              decoding="async"
              alt={t("hero.imageAlt")}
              className="w-[560px] max-w-none object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.35)]"
            />
          </div>
        </div>
      </section>

      <div className="h-[110px] bg-[#000843]" aria-hidden="true" />

      {/* WHO IS IT FOR */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-[1240px] px-6 xl:px-0">
          <SectionTitle
            eyebrow={t("roles.eyebrow")}
            title={t("roles.title")}
            desc={t("roles.desc")}
          />

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {roleCards.map(({ key, color, ink, Icon }) => {
              const title = t(`roles.${key}`);
              return (
                <div
                  key={key}
                  className={`relative h-[208px] overflow-hidden rounded-[24px] bg-gradient-to-br ${color} p-6 shadow-[0_5px_7.3px_rgba(0,0,0,0.25)]`}
                >
                  <h3 className={`text-[24px] font-extrabold uppercase leading-[40px] ${ink}`}>
                    {title}
                  </h3>

                  <div
                    aria-hidden="true"
                    className="absolute bottom-6 left-6 flex h-[110px] w-[110px] items-center justify-center rounded-[22px] bg-white/25 sm:h-[125px] sm:w-[165px] md:w-[110px] lg:w-[165px]"
                  >
                    <Icon size={72} strokeWidth={2.2} className={ink} />
                  </div>

                  <Link
                    to="/register"
                    aria-label={t("roles.ctaLabel", { role: title })}
                    className={`absolute bottom-10 right-6 inline-flex min-h-[44px] items-center rounded-full bg-white/25 px-5 py-3 text-[16px] font-semibold transition hover:bg-white/35 sm:px-8 sm:py-5 sm:text-[20px] md:px-5 md:py-3 md:text-[16px] lg:px-8 lg:py-5 lg:text-[20px] ${ink} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
                  >
                    {t("roles.cta")}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative bg-[#F6F8FF] py-16">
        <div className="mx-auto max-w-[1240px] px-6 xl:px-0">
          <SectionTitle
            eyebrow={t("features.eyebrow")}
            title={t("features.title")}
            desc={t("features.desc")}
          />

          <div className="mt-14 grid gap-6 lg:grid-cols-[400px_1fr]">
            <FeatureCard big title={t("features.progress")} Icon={ChartNoAxesCombined} />

            <div className="grid gap-6 md:grid-cols-2">
              <FeatureCard title={t("features.ai")} Icon={Bot} tag={t("features.premium")} />
              <FeatureCard title={t("features.export")} Icon={Download} tag={t("features.premium")} />
              <FeatureCard title={t("features.plan")} Icon={BookOpenCheck} tag={t("features.free")} />
              <FeatureCard
                title={t("features.dashboard")}
                Icon={LayoutDashboard}
                tag={t("features.free")}
              />
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="bg-white py-16">
        <div className="mx-auto max-w-[1240px] px-6 xl:px-0">
          <SectionTitle
            eyebrow={t("pricing.eyebrow")}
            title={t("pricing.title")}
            desc={
              <>
                {t("pricing.desc1")}
                <br />
                {t("pricing.desc2")}
              </>
            }
          />

          <div className="mt-14 grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-4">
            {pricing.map((item) => (
              <PricingCard
                key={item.key}
                title={t(`pricing.${item.key}.title`)}
                price={item.price}
                period={t(`pricing.${item.key}.period`)}
                desc={t(`pricing.${item.key}.desc`)}
                button={t(`pricing.${item.key}.button`)}
                to={item.to}
                popular={item.popular}
                popularLabel={t("pricing.popular")}
                gradient={item.gradient}
              />
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white pb-10">
        <div className="mx-auto max-w-[1240px] px-6 xl:px-0">
          <SectionTitle eyebrow={t("how.eyebrow")} title={t("how.title")} />
        </div>

        <div className="mt-8 bg-[linear-gradient(90deg,#000843_0%,#0015A9_49%,#000843_100%)] py-6">
          <ol className="mx-auto grid max-w-[1240px] gap-5 px-6 sm:grid-cols-2 md:grid-cols-4 xl:px-0">
            {steps.map((step, index) => (
              <li key={step} className="rounded-[32px] bg-white/20 px-6 py-4 text-white md:rounded-full">
                <div className="flex items-center gap-5">
                  <div
                    aria-hidden="true"
                    className={`flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full text-[24px] font-extrabold ${
                      index % 2 === 0
                        ? "bg-gradient-to-b from-[#FB50DA] to-[#A658FB]"
                        : "bg-gradient-to-b from-[#3EA7FE] to-[#1455E2]"
                    }`}
                  >
                    {index + 1}
                  </div>

                  <div>
                    <h3 className="text-[14px] font-bold uppercase leading-6">
                      {t(`how.${step}.title`)}
                    </h3>
                    <p className="text-[12px] leading-4">{t(`how.${step}.desc`)}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TESTIMONIAL */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-[1240px] px-6 xl:px-0">
          <SectionTitle
            eyebrow={t("testimonials.eyebrow")}
            title={t("testimonials.title")}
            desc={t("testimonials.desc")}
          />

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <figure
                key={item.key}
                className="rounded-[24px] border border-black/30 bg-white p-6"
              >
                <div role="img" aria-label={t("testimonials.rating")} className="text-[#B57F00]">
                  <span aria-hidden="true">★★★★★</span>
                </div>

                <blockquote className="mt-4 text-[16px] font-medium text-[#5A5A5A]">
                  {t(`testimonials.${item.key}.text`)}
                </blockquote>

                <figcaption className="mt-6 flex items-center gap-4">
                  <div
                    aria-hidden="true"
                    className="flex h-[56px] w-[56px] shrink-0 items-center justify-center rounded-full bg-[#1456E2] text-[32px] font-extrabold text-white"
                  >
                    {item.avatar}
                  </div>

                  <div className="min-w-0">
                    <h3 className="break-words text-[24px] font-extrabold text-[#002DAC]">
                      {item.name}
                    </h3>
                    <p className="text-[12px] text-[#5A5A5A]">
                      {t(`testimonials.${item.key}.role`)}
                    </p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-[#F6F8FF] py-16">
        <div className="mx-auto max-w-[1240px] px-6 xl:px-0">
          <SectionTitle eyebrow={t("faq.eyebrow")} title={t("faq.title")} />

          <div className="mt-10 space-y-8">
            {faqs.map((key) => (
              <div key={key}>
                <h3 className="text-[20px] font-extrabold text-black md:text-[24px]">
                  {t(`faq.${key}.q`)}
                </h3>
                <p className="mt-2 text-[16px] font-medium leading-6 text-black">
                  {t(`faq.${key}.a`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

function SectionTitle({
  eyebrow,
  title,
  desc,
}: {
  eyebrow: string;
  title: string;
  desc?: ReactNode;
}) {
  return (
    <div>
      <p className="text-[20px] font-black tracking-[0.48px] text-black md:text-[24px]">
        {eyebrow}
      </p>

      <h2 className="mt-4 break-words text-[28px] font-extrabold uppercase leading-[1.25] text-[#002DAC] sm:text-[32px] md:text-[36px] md:leading-[40px]">
        {title}
      </h2>

      {desc && (
        <p className="mt-4 text-[18px] font-normal text-[#1C1C1C] md:text-[24px]">{desc}</p>
      )}
    </div>
  );
}

function FeatureCard({
  Icon,
  title,
  tag,
  big,
}: {
  Icon: ElementType;
  title: string;
  tag?: string;
  big?: boolean;
}) {
  return (
    <div
      className={`relative rounded-[24px] bg-white p-7 shadow-[2px_3px_4.5px_rgba(0,0,0,0.25)] ${
        big ? "min-h-[300px] border border-[#1455E2] md:min-h-[461px]" : "min-h-[208px]"
      }`}
    >
      <div
        aria-hidden="true"
        className="flex h-[77px] w-[81px] items-center justify-center rounded-[13px] bg-gradient-to-b from-[#FB50DA] to-[#AA65F8] shadow"
      >
        <Icon size={38} strokeWidth={2.4} className="text-white" />
      </div>

      {tag && (
        <span className="absolute right-6 top-6 rounded-full bg-[#C2FE47] px-5 py-1 text-[13px] font-medium text-black">
          {tag}
        </span>
      )}

      <h3 className="mt-6 text-[24px] font-extrabold text-[#002DAC]">{title}</h3>
    </div>
  );
}

function PricingCard({
  title,
  price,
  period,
  desc,
  button,
  to,
  popular,
  popularLabel,
  gradient,
}: {
  title: string;
  price: string;
  period: string;
  desc: string;
  button: string;
  to: string;
  popular?: boolean;
  popularLabel: string;
  gradient?: boolean;
}) {
  return (
    <div className="relative h-full">
      {popular && (
        <div className="absolute -top-5 left-8 z-10 rounded-full bg-[#C2FE47] px-6 py-2 text-[16px] font-medium text-black shadow-md">
          {popularLabel}
        </div>
      )}

      <div
        className={`flex h-full min-h-[330px] flex-col rounded-[24px] p-7 shadow-[0_4px_8px_rgba(0,0,0,0.22)] ${
          gradient
            ? "bg-[linear-gradient(180deg,#010119_4%,#002DAC_42%,#00A0FE_72%,rgba(255,255,255,0.27)_100%)]"
            : "bg-[#000843]"
        }`}
      >
        <h3 className="text-[24px] font-normal text-[#C2FE47]">{title}</h3>

        <div className="mt-4 flex flex-wrap items-end gap-2">
          <span className="whitespace-nowrap text-[32px] font-extrabold leading-none text-[#FB50DA] xl:text-[34px]">
            {price}
          </span>

          {period && <span className="pb-1 text-[14px] font-medium text-white">{period}</span>}
        </div>

        <p className="mt-6 whitespace-pre-line text-[14px] font-medium leading-6 text-white">
          {desc}
        </p>

        <Link
          to={to}
          className="mt-6 inline-flex min-h-[44px] w-fit items-center rounded-full bg-[#C2FE47] px-8 py-3 text-[18px] font-semibold text-black transition hover:scale-[1.04] hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:text-[20px]"
        >
          {button}
        </Link>
      </div>
    </div>
  );
}
