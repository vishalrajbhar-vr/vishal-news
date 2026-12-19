import { motion } from "framer-motion";
import {
  CheckCircle2,
  Eye,
  Globe2,
  Heart,
  House,
  ShieldCheck,
  Target,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useLanguage } from "../context/LanguageContext";

const About = () => {
  const { language } = useLanguage();

  const content =
    language === "hi"
      ? {
        badge: "हमारे बारे में",
        title: "हमारे बारे में",
        intro:
          "हमारा उद्देश्य लोगों तक सरल, विश्वसनीय और महत्वपूर्ण समाचार पहुंचाना है।",

        purposeTitle: "हमारा उद्देश्य",
        purposeHeading: "सरल और विश्वसनीय समाचार",
        purposeText:
          "हम अलग-अलग क्षेत्रों और जिलों से जुड़ी महत्वपूर्ण खबरों को एक ही प्लेटफॉर्म पर उपलब्ध कराने का प्रयास करते हैं। हमारा लक्ष्य है कि पाठकों को जरूरी जानकारी आसानी से और स्पष्ट रूप से मिल सके।",

        missionTitle: "हमारा मिशन",
        missionText:
          "स्थानीय और क्षेत्रीय समाचारों को लोगों तक तेजी से और व्यवस्थित तरीके से पहुंचाना।",

        visionTitle: "हमारी सोच",
        visionText:
          "एक ऐसा भरोसेमंद समाचार प्लेटफॉर्म बनाना जहां हर क्षेत्र की महत्वपूर्ण खबर आसानी से उपलब्ध हो।",

        prioritiesTitle: "हमारी प्राथमिकताएं",

        publicTitle: "जनहित",
        publicText:
          "जनता से जुड़े महत्वपूर्ण मुद्दों और उपयोगी खबरों को प्राथमिकता देना।",

        trustTitle: "विश्वसनीयता",
        trustText:
          "सही और उपयोगी जानकारी को जिम्मेदारी के साथ पाठकों तक पहुंचाना।",

        regionalTitle: "क्षेत्रीय खबरें",
        regionalText:
          "अलग-अलग जिलों और क्षेत्रों की महत्वपूर्ण खबरों को एक प्लेटफॉर्म पर लाना।",

        transparencyTitle: "पारदर्शिता",
        transparencyText:
          "समाचार और उससे जुड़ी आवश्यक जानकारी को स्पष्ट तरीके से प्रस्तुत करना।",

        newsButton: "सभी खबरें देखें",
      }
      : {
        badge: "ABOUT US",
        title: "About Us",
        intro:
          "Our aim is to bring simple, reliable and important news closer to people.",

        purposeTitle: "OUR PURPOSE",
        purposeHeading: "Simple & Reliable News",
        purposeText:
          "We aim to bring important news from different regions and districts together on one platform. Our goal is to make useful information easy and clear for every reader.",

        missionTitle: "Our Mission",
        missionText:
          "To deliver local and regional news to people in a fast and organised way.",

        visionTitle: "Our Vision",
        visionText:
          "To build a reliable news platform where important news from every region is easily available.",

        prioritiesTitle: "Our Priorities",

        publicTitle: "Public Interest",
        publicText:
          "Giving priority to important public issues and useful information.",

        trustTitle: "Reliability",
        trustText:
          "Delivering useful and accurate information responsibly to readers.",

        regionalTitle: "Regional News",
        regionalText:
          "Bringing important news from different districts and regions together.",

        transparencyTitle: "Transparency",
        transparencyText:
          "Presenting news and necessary information in a clear and transparent way.",

        newsButton: "Explore All News",
      };

  const priorities = [
    {
      icon: Heart,
      title: content.publicTitle,
      text: content.publicText,
    },
    {
      icon: ShieldCheck,
      title: content.trustTitle,
      text: content.trustText,
    },
    {
      icon: Globe2,
      title: content.regionalTitle,
      text: content.regionalText,
    },
    {
      icon: CheckCircle2,
      title: content.transparencyTitle,
      text: content.transparencyText,
    },
  ];

  return (
    <main className="w-full bg-surface">

      <div className="border-b border-line bg-paper px-5 py-4">
        <div className="
          mx-auto
          flex
          max-w-250
          items-center
          justify-between
        ">

          <Link
            to="/"
            className="
              inline-flex
              items-center
              gap-2
              text-sm
              font-bold
              text-ink-600
              transition
              hover:text-accent-600
            "
          >

            <House size={17} />
            Home
          </Link>

        </div>

      </div>
      <section className="w-full border-b border-line bg-paper">
        <div className="mx-auto w-full max-w-225 px-4 py-6 sm:px-6">

          <div className="flex items-center gap-2">
            <span className="h-1 w-8 bg-accent-600" />

            <span className="text-xs font-extrabold uppercase tracking-widest text-navy-700">
              {content.badge}
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold text-ink-900 sm:text-4xl">
            {content.title}
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-500 sm:text-base">
            {content.intro}
          </p>

        </div>
      </section>

      <section className="w-full bg-surface py-8 sm:py-10">

        <div className="mx-auto w-full max-w-225 px-4 sm:px-6">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="border border-line bg-paper"
          >

            {/* Top Border */}
            <div className="flex h-1">
              <div className="w-1/2 bg-navy-700" />
              <div className="w-1/2 bg-accent-600" />
            </div>

            <div className="p-5 sm:p-7">

              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-navy-700">
                <Target size={16} />
                {content.purposeTitle}
              </div>

              <h2 className="mt-3 text-2xl font-extrabold text-ink-900 sm:text-3xl">
                {content.purposeHeading}
              </h2>

              <p className="mt-3 max-w-3xl text-sm leading-7 text-ink-600 sm:text-base">
                {content.purposeText}
              </p>

            </div>

          </motion.div>

        </div>

      </section>

      <section className="w-full bg-paper py-8 sm:py-10">

        <div className="mx-auto w-full max-w-225 px-4 sm:px-6">

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            {/* MISSION */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="border border-line bg-surface p-5 sm:p-6"
            >

              <div className="flex items-start gap-4">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-navy-700 text-white">
                  <Target size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-extrabold text-ink-900">
                    {content.missionTitle}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-ink-500">
                    {content.missionText}
                  </p>
                </div>

              </div>

            </motion.div>

            {/* VISION */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="border border-line bg-surface p-5 sm:p-6"
            >

              <div className="flex items-start gap-4">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-accent-600 text-white">
                  <Eye size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-extrabold text-ink-900">
                    {content.visionTitle}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-ink-500">
                    {content.visionText}
                  </p>
                </div>

              </div>

            </motion.div>

          </div>

        </div>

      </section>

      <section className="w-full border-t border-line bg-surface py-8 sm:py-10">

        <div className="mx-auto w-full max-w-225 px-4 sm:px-6">

          <div className="mb-6">

            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-navy-700">
              <CheckCircle2 size={16} />

              {content.prioritiesTitle}
            </div>

            <div className="mt-3 h-1 w-12 bg-accent-600" />

          </div>

          {/* ONE COLUMN */}
          <div className="grid grid-cols-1 gap-3">

            {priorities.map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={item.title}
                  initial={{
                    opacity: 0,
                    x: -15,
                  }}
                  whileInView={{
                    opacity: 1,
                    x: 0,
                  }}
                  viewport={{
                    once: true,
                  }}
                  transition={{
                    duration: 0.35,
                    delay: index * 0.05,
                  }}
                  className="border border-line bg-paper p-4 sm:p-5"
                >

                  <div className="flex items-center gap-4">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-navy-50 text-navy-700">
                      <Icon size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-extrabold text-ink-900">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-sm leading-6 text-ink-500">
                        {item.text}
                      </p>
                    </div>

                  </div>

                </motion.div>
              );
            })}

          </div>

        </div>

      </section>

      <section className="w-full bg-paper px-4 py-8 sm:px-6 sm:py-10">

        <div className="mx-auto w-full max-w-225">

          <div className="border border-line bg-surface p-5 sm:p-7">

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

              <div className="min-w-0 flex-1">

                <h2 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
                  {content.title}
                </h2>

                <p className="mt-2 text-sm leading-6 text-ink-500">
                  {content.intro}
                </p>

              </div>

              <Link
                to="/news"
                className="inline-flex shrink-0 items-center justify-center bg-navy-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-ink-900"
              >
                {content.newsButton}
              </Link>

            </div>

          </div>

        </div>

      </section>

    </main>
  );
};

export default About;