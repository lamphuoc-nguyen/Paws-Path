import type { ElementType, ReactNode } from "react";
import { Link } from "react-router-dom";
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
    title: "STUDENTS",
    color: "from-[#FB50DA] to-[#A558FC]",
    Icon: GraduationCap,
  },
  {
    title: "PARENTS",
    color: "from-[#C2FE47] to-[#94C334]",
    Icon: UsersRound,
  },
  {
    title: "SCHOOL",
    color: "from-[#3EA7FE] to-[#1456E2]",
    Icon: School,
  },
];

const pricing = [
  {
    title: "Free Trial",
    price: "0 đ",
    period: "",
    desc: "Basic progress tracking\nFor Parent accounts",
    button: "Free Trial",
    popular: false,
  },
  {
    title: "Premium Monthly",
    price: "149.000 đ",
    period: "/ month",
    desc: "AI Report\nExport reports\nAdvanced features",
    button: "Upgrade",
    popular: true,
    gradient: true,
  },
  {
    title: "Premium Yearly",
    price: "1.490.000 đ",
    period: "/ year",
    desc: "Save around 2 months\nFull Premium features",
    button: "Upgrade",
    popular: false,
  },
  {
    title: "School",
    price: "50.000.000 đ",
    period: "/ year",
    desc: "Unlimited students\nClassroom management\nSchool dashboard",
    button: "Upgrade",
    popular: false,
  },
];

const testimonials = [
  {
    name: "Le Thi Tuyet",
    role: "Parent of a 4th grader",
    avatar: "T",
    text: `"My child is now much more self-motivated in learning geography; every evening they eagerly show off which region they explored on the map."`,
  },
  {
    name: "Huynh Kha Tu",
    role: "Geography Teacher",
    avatar: "T",
    text: `"The assignment feature integrated with the 3D map makes classes so much more lively, and students are more proactive in completing their homework."`,
  },
  {
    name: "ABC Secondary School",
    role: "School Administration",
    avatar: "S",
    text: `"Onboarded over 400 students in just one morning thanks to Excel import; our school's IT team saved a massive amount of time."`,
  },
];

const faqs = [
  {
    q: "Is Paws-Path free?",
    a: "Yes. Parent accounts come with a FREE plan that includes basic progress tracking, with no payment required immediately after registration.",
  },
  {
    q: "How do teachers register for an account?",
    a: "Teachers do not register themselves. Schools will create and issue accounts in bulk via Excel import, and teachers simply need to log in with the provided credentials.",
  },
  {
    q: "How do parents connect to their child's profile?",
    a: "Use the invite code provided by the school or student to connect the Parent account with the student profile.",
  },
  {
    q: "How do payments work for the School plan?",
    a: "Schools pay via bank transfer, upload the receipt, and wait for the Paws-Path team to confirm within 1–2 working days.",
  },
  {
    q: "Is students' learning data secure?",
    a: "Yes. Interaction data is collected anonymously and is only used to generate progress reports for the relevant parents, teachers, and schools.",
  },
];

export default function Landing() {
  return (
    <MainLayout>
      {/* HERO */}
      <section className="relative min-h-[640px]">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center gap-10 px-6 pt-[105px] lg:flex-row xl:px-0">
          <div className="w-full lg:w-[52%]">
            <h1 className="max-w-[760px] text-[54px] font-bold leading-[1.05] tracking-[1.44px] text-[#FF3BFF] md:text-[72px]">
              Learn Geography Visually
            </h1>

            <p className="mt-8 max-w-[630px] text-[20px] font-normal leading-7 text-white md:text-[24px]">
              Conquer knowledge of maps, climate, and topography through vivid
              3D maps — transforming each lesson into a true journey of
              discovery.
            </p>

            <div className="mt-10 flex gap-7">
              <Link
                to="/register"
                className="rounded-full bg-white/20 px-8 py-6 text-[20px] font-semibold text-white transition hover:bg-white/30"
              >
                Get started
              </Link>

              <Link
                to="/register/school"
                className="rounded-full bg-[#D3F501] px-8 py-6 text-[20px] font-semibold text-[#002DAC] outline outline-2 outline-white transition hover:scale-[1.03]"
              >
                For Schools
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
              alt="Geography visual illustration"
              className="w-[560px] max-w-none object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.35)]"
            />
          </div>
        </div>
      </section>

      <div className="h-[110px] bg-[#000843]" />

      {/* WHO IS IT FOR */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-[1240px] px-6 xl:px-0">
          <SectionTitle
            eyebrow="Who is it for ?"
            title="One platform, three roles"
            desc="Each role features a unique onboarding journey and experience tailored to your specific needs."
          />

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {roleCards.map(({ title, color, Icon }) => (
              <div
                key={title}
                className={`relative h-[208px] overflow-hidden rounded-[24px] bg-gradient-to-br ${color} p-6 shadow-[0_5px_7.3px_rgba(0,0,0,0.25)]`}
              >
                <h3 className="text-[24px] font-extrabold uppercase leading-[40px] text-white">
                  {title}
                </h3>

                <div className="absolute bottom-6 left-6 flex h-[125px] w-[165px] items-center justify-center rounded-[22px] bg-white/25">
                  <Icon size={72} strokeWidth={2.2} className="text-white" />
                </div>

                <Link
                  to="/register"
                  className="absolute bottom-10 right-6 rounded-full bg-white/25 px-8 py-5 text-[20px] font-semibold text-white transition hover:bg-white/35"
                >
                  Get started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative bg-[#F6F8FF] py-16">
        <div className="mx-auto max-w-[1240px] px-6 xl:px-0">
          <SectionTitle
            eyebrow="Key Features"
            title="Everything you need to track learning"
            desc="From basic tracking to advanced AI reports and school-wide management."
          />

          <div className="mt-14 grid gap-6 lg:grid-cols-[400px_1fr]">
            <FeatureCard
              big
              title="Progress Overview"
              Icon={ChartNoAxesCombined}
            />

            <div className="grid gap-6 md:grid-cols-2">
              <FeatureCard
                title="AI Report"
                Icon={Bot}
                tag="Premium"
              />

              <FeatureCard
                title="Export Data"
                Icon={Download}
                tag="Premium"
              />

              <FeatureCard
                title="Learning Plan"
                Icon={BookOpenCheck}
                tag="Miễn Phí"
              />

              <FeatureCard
                title="School Dashboard"
                Icon={LayoutDashboard}
                tag="Miễn Phí"
              />
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="bg-white py-16">
        <div className="mx-auto max-w-[1240px] px-6 xl:px-0">
          <SectionTitle
            eyebrow="Pricing Plans"
            title="Choose the plan that's right for you"
            desc={
              <>
                Start for free, upgrade when you need more features.
                <br />
                No payment required immediately after registration.
              </>
            }
          />

          <div className="mt-14 grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-4">
            {pricing.map((item) => (
              <PricingCard key={item.title} {...item} />
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white pb-10">
        <div className="mx-auto max-w-[1240px] px-6 xl:px-0">
          <SectionTitle
            eyebrow="How It works"
            title="Get started in just 4 steps"
          />
        </div>

        <div className="mt-8 bg-[linear-gradient(90deg,#000843_0%,#0015A9_49%,#000843_100%)] py-6">
          <div className="mx-auto grid max-w-[1240px] gap-5 px-6 md:grid-cols-4 xl:px-0">
            {[
              ["1", "Sign up", "Choose your role as a Parent or School."],
              ["2", "Connect student / school", "Use an invite code or school information."],
              ["3", "Track progress", "View learning reports directly on your dashboard."],
              ["4", "Upgrade as needed", "Unlock AI reports and advanced features."],
            ].map(([num, title, desc], index) => (
              <div key={num} className="rounded-full bg-white/20 px-6 py-4 text-white">
                <div className="flex items-center gap-5">
                  <div
                    className={`flex h-[46px] w-[46px] items-center justify-center rounded-full text-[24px] font-extrabold ${index % 2 === 0
                        ? "bg-gradient-to-b from-[#FB50DA] to-[#A658FB]"
                        : "bg-gradient-to-b from-[#3EA7FE] to-[#1455E2]"
                      }`}
                  >
                    {num}
                  </div>

                  <div>
                    <h3 className="text-[12px] font-bold uppercase leading-6">
                      {title}
                    </h3>
                    <p className="text-[10px] leading-4">{desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIAL */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-[1240px] px-6 xl:px-0">
          <SectionTitle
            eyebrow="What the community says"
            title="Trusted by parents, teachers & schools"
            desc="Real feedback from Paws & Path users every day"
          />

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <div
                key={item.name}
                className="rounded-[24px] border border-black/30 bg-white p-6"
              >
                <div className="text-[#FFB800]">★★★★★</div>

                <p className="mt-4 text-[16px] font-medium text-[#5A5A5A]">
                  {item.text}
                </p>

                <div className="mt-6 flex items-center gap-4">
                  <div className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#3EA7FE] text-[32px] font-extrabold text-white">
                    {item.avatar}
                  </div>

                  <div>
                    <h3 className="text-[24px] font-extrabold text-[#002DAC]">
                      {item.name}
                    </h3>
                    <p className="text-[10px] text-[#5A5A5A]">{item.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[#F6F8FF] py-16">
        <div className="mx-auto max-w-[1240px] px-6 xl:px-0">
          <SectionTitle
            eyebrow="Frequently asked questions ?"
            title="What do you need to know before getting started?"
          />

          <div className="mt-10 space-y-8">
            {faqs.map((item) => (
              <div key={item.q}>
                <h3 className="text-[24px] font-extrabold text-black">
                  {item.q}
                </h3>
                <p className="mt-2 text-[16px] font-medium leading-6 text-black">
                  {item.a}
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
      <p className="text-[24px] font-black tracking-[0.48px] text-black">
        {eyebrow}
      </p>

      <h2 className="mt-4 text-[32px] font-extrabold uppercase leading-[40px] text-[#002DAC] md:text-[36px]">
        {title}
      </h2>

      {desc && (
        <p className="mt-4 text-[20px] font-normal text-[#1C1C1C] md:text-[24px]">
          {desc}
        </p>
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
      className={`relative rounded-[24px] bg-white p-7 shadow-[2px_3px_4.5px_rgba(0,0,0,0.25)] ${big ? "min-h-[461px] border border-[#1455E2]" : "min-h-[208px]"
        }`}
    >
      <div className="flex h-[77px] w-[81px] items-center justify-center rounded-[13px] bg-gradient-to-b from-[#FB50DA] to-[#AA65F8] shadow">
        <Icon size={38} strokeWidth={2.4} className="text-white" />
      </div>

      {tag && (
        <span className="absolute right-6 top-6 rounded-full bg-[#C2FE47] px-5 py-1 text-[13px] font-medium text-black">
          {tag}
        </span>
      )}

      <h3 className="mt-6 text-[24px] font-extrabold text-[#002DAC]">
        {title}
      </h3>
    </div>
  );
}

function PricingCard({
  title,
  price,
  period,
  desc,
  button,
  popular,
  gradient,
}: {
  title: string;
  price: string;
  period: string;
  desc: string;
  button: string;
  popular?: boolean;
  gradient?: boolean;
}) {
  return (
    <div className="relative h-full">
      {popular && (
        <div className="absolute -top-5 left-8 z-10 rounded-full bg-[#C2FE47] px-6 py-2 text-[16px] font-medium text-black shadow-md">
          Popular
        </div>
      )}

      <div
        className={`flex h-full min-h-[330px] flex-col rounded-[24px] p-7 shadow-[0_4px_8px_rgba(0,0,0,0.22)] ${gradient
            ? "bg-[linear-gradient(180deg,#010119_4%,#002DAC_42%,#00A0FE_72%,rgba(255,255,255,0.27)_100%)]"
            : "bg-[#000843]"
          }`}
      >
        <h3 className="text-[24px] font-normal text-[#C2FE47]">
          {title}
        </h3>

        <div className="mt-4 flex flex-wrap items-end gap-2">
          <span className="whitespace-nowrap text-[32px] font-extrabold leading-none text-[#FB50DA] xl:text-[34px]">
            {price}
          </span>

          {period && (
            <span className="pb-1 text-[14px] font-medium text-white">
              {period}
            </span>
          )}
        </div>

        <p className="mt-6 whitespace-pre-line text-[14px] font-medium leading-6 text-white">
          {desc}
        </p>

        <button className="mt-auto w-fit rounded-full bg-[#C2FE47] px-10 py-4 text-[20px] font-semibold text-black transition hover:scale-[1.04] hover:shadow-lg">
          {button}
        </button>
      </div>
    </div>
  );
}
