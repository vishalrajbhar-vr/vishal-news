import { motion } from "framer-motion";
import axios from "axios";
import {
  House,
  Mail,
  Newspaper,
  Phone,
  Send,
  ShieldCheck,
  X,
  User,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { useLanguage } from "../context/LanguageContext";

const Contact = () => {
  const { language } = useLanguage();

  // FORM STATE
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);

  // API
  const api_url = import.meta.env.VITE_API_URL;

  // CONTENT
  const content =
    language === "hi"
      ? {
        badge: "संपर्क करें",

        pageTitle: "संपर्क करें",

        pageDescription:
          "किसी सुझाव, जानकारी या अन्य विषय के लिए हमसे संपर्क करें। हमारी टीम आपके संदेश को प्राथमिकता के साथ देखेगी और जल्द से जल्द आपसे संपर्क करेगी।",

        formBadge: "संदेश फॉर्म",

        formTitle: "हमें अपना संदेश भेजें",

        formDescription:
          "अपनी जानकारी और संदेश भरें। आपका संदेश सीधे हमारी टीम तक पहुंचेगा।",

        name: "पूरा नाम",
        email: "ईमेल पता",
        phone: "फोन नंबर",
        subject: "विषय",
        message: "आपका संदेश",

        namePlaceholder: "अपना पूरा नाम लिखें",
        emailPlaceholder: "अपना ईमेल पता लिखें",
        phonePlaceholder: "अपना फोन नंबर लिखें",
        subjectPlaceholder: "संदेश का विषय लिखें",
        messagePlaceholder: "अपना संदेश विस्तार से लिखें...",

        send: "संदेश भेजें",
        sending: "भेजा जा रहा है...",

        secure: "आपकी जानकारी सुरक्षित रखी जाती है",

        regionalContacts: "क्षेत्रीय संपर्क केंद्र",

        regionalDescription:
          "अपने क्षेत्र से संबंधित समाचार, जानकारी या अन्य सहायता के लिए संबंधित क्षेत्रीय टीम से संपर्क करें।",

        east: "पूर्वी क्षेत्र",
        west: "पश्चिमी क्षेत्र",
        north: "उत्तरी क्षेत्र",
        south: "दक्षिणी क्षेत्र",

        successTitle: "संदेश सफलतापूर्वक भेज दिया गया",

        successDescription:
          "आपका संदेश सफलतापूर्वक प्राप्त हो गया है। हमारी टीम जल्द ही आपसे संपर्क करेगी।",

        failureTitle: "संदेश नहीं भेजा जा सका",
        failureDescription:
          "कृपया दोबारा कोशिश करें। संदेश भेजने में समस्या हुई।",

        close: "बंद करें",
      }
      : {
        badge: "CONTACT US",

        pageTitle: "Contact Us",

        pageDescription:
          "Reach out to us for suggestions, information or any other query. Our team reviews every message and will get back to you as soon as possible.",

        formBadge: "MESSAGE FORM",

        formTitle: "Send Us Your Message",

        formDescription:
          "Share your details and message below. Your query will be delivered directly to our team.",

        name: "Full Name",
        email: "Email Address",
        phone: "Phone Number",
        subject: "Subject",
        message: "Your Message",

        namePlaceholder: "Enter your full name",
        emailPlaceholder: "Enter your email address",
        phonePlaceholder: "Enter your phone number",
        subjectPlaceholder: "What is your message about?",
        messagePlaceholder: "Write your message in detail...",

        send: "Send Message",
        sending: "Sending...",

        secure: "Your information is kept secure",

        regionalContacts: "Regional Contact Centers",

        regionalDescription:
          "Contact the respective regional team for news, information and other region-specific assistance.",

        east: "East Region",
        west: "West Region",
        north: "North Region",
        south: "South Region",

        successTitle: "Message Sent Successfully",

        successDescription:
          "Your message has been received successfully. Our team will contact you soon.",

        failureTitle: "Message could not be sent",
        failureDescription:
          "Please try again. There was a problem sending your message.",

        close: "Close",
      };

  // FORM CHANGE
  const handleChange = (event) => {
    const { name, value } = event.target;

    setNotification(null);
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // FORM SUBMIT
  const handleSubmit = async (event) => {
    event.preventDefault();

    setIsSubmitting(true);
    setNotification(null);

    try {
      const response = await axios.post(
        `${api_url}/contact/send`,
        {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          subject: formData.subject,
          message: formData.message,
        }
      );

      if (response.data?.success) {
        setNotification({ type: "success" });
        setFormData({
          name: "",
          email: "",
          phone: "",
          subject: "",
          message: "",
        });
      } else {
        setNotification({
          type: "error",
          message: response.data?.message || content.failureDescription,
        });
      }
    } catch (error) {
      console.error("CONTACT FORM ERROR:", error);

      setNotification({
        type: "error",
        message: error.response?.data?.message || content.failureDescription,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="bg-surface">

      <div className="border-b border-line bg-paper px-5 py-4">
        <div className="
          mx-auto
          flex
          max-w-[1000px]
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

      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h1 className="text-3xl font-extrabold text-ink-900 sm:text-4xl">
                {content.pageTitle}
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-ink-500 sm:text-base">
                {content.pageDescription}
              </p>
            </div>

            <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-accent-600 text-white">
              <Newspaper size={25} />
            </div>

          </div>
        </div>
      </section>

      <section className="py-2 sm:py-3 lg:py-6">

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <motion.div
            initial={{
              opacity: 0,
              y: 25,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
            }}
            transition={{
              duration: 0.5,
            }}
            className="w-full border border-line bg-paper shadow-sm"
          >

            {/* Top Line */}
            <div className="flex h-1.5">
              <div className="w-1/3 bg-navy-700" />
              <div className="w-1/3 bg-navy-500" />
              <div className="w-1/3 bg-accent-600" />
            </div>

            <div className="p-5 sm:p-8 lg:p-10">

              {notification?.type === "success" ? (
                <motion.div
                  role="status"
                  aria-live="polite"
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="mx-auto max-w-xl border border-green-600 bg-paper p-6 text-center shadow-sm sm:p-8"
                >
                  <motion.div
                    initial={{ scale: 0.5, rotate: -25 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 220,
                      damping: 14,
                      delay: 0.1,
                    }}
                    className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-700"
                  >
                    <motion.svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-9 w-9"
                      aria-hidden="true"
                    >
                      <motion.path
                        d="m5 12 4 4L19 6"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.35, delay: 0.3 }}
                      />
                    </motion.svg>
                  </motion.div>
                  <h2 className="mt-4 text-xl font-extrabold text-ink-900 sm:text-2xl">
                    {content.successTitle}
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-600">
                    {content.successDescription}
                  </p>
                  <button
                    type="button"
                    onClick={() => setNotification(null)}
                    className="mt-6 inline-flex h-10 items-center justify-center border border-line-strong px-6 text-sm font-bold text-ink-700 transition hover:border-navy-700 hover:text-navy-700"
                  >
                    {content.close}
                  </button>
                </motion.div>
              ) : (
                <>
                  {/* Form Header */}
                  <div className="border-b border-line pb-6">

                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-navy-700">

                      <span className="h-px w-8 bg-navy-700" />

                      {content.formBadge}

                    </div>

                    <h2 className="mt-4 text-2xl font-extrabold text-ink-900 sm:text-3xl">
                      {content.formTitle}
                    </h2>

                    <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-500">
                      {content.formDescription}
                    </p>

                  </div>

                  <form
                    onSubmit={handleSubmit}
                    className="mt-8 space-y-6"
                  >
                    {notification?.type === "error" && (
                      <motion.div
                        role="alert"
                        aria-live="polite"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className="flex items-start gap-3 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-600 text-white">
                          <X size={15} strokeWidth={3} />
                        </span>
                        <div>
                          <p className="font-bold">{content.failureTitle}</p>
                          <p className="mt-1">{notification.message}</p>
                        </div>
                      </motion.div>
                    )}

                    {/* NAME + EMAIL */}

                    {/* Name */}
                    <div>

                      <label className="mb-2 block text-sm font-bold text-ink-900">
                        {content.name}
                      </label>

                      <div className="relative">

                        <User
                          size={17}
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-500"
                        />

                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder={content.namePlaceholder}
                          required
                          disabled={isSubmitting}
                          className="h-12 w-full border border-line-strong bg-surface pl-11 pr-4 text-sm text-ink-900 outline-none transition focus:border-navy-700 focus:bg-paper focus:ring-4 focus:ring-navy-600/10 disabled:cursor-not-allowed disabled:opacity-60"
                        />

                      </div>

                    </div>

                    {/* Email */}
                    <div>

                      <label className="mb-2 block text-sm font-bold text-ink-900">
                        {content.email}
                      </label>

                      <div className="relative">

                        <Mail
                          size={17}
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-500"
                        />

                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder={content.emailPlaceholder}
                          required
                          disabled={isSubmitting}
                          className="h-12 w-full border border-line-strong bg-surface pl-11 pr-4 text-sm text-ink-900 outline-none transition focus:border-navy-700 focus:bg-paper focus:ring-4 focus:ring-navy-600/10 disabled:cursor-not-allowed disabled:opacity-60"
                        />

                      </div>

                    </div>

                    {/* PHONE + SUBJECT */}

                    {/* Phone */}
                    <div>

                      <label className="mb-2 block text-sm font-bold text-ink-900">
                        {content.phone}
                      </label>

                      <div className="relative">

                        <Phone
                          size={17}
                          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-500"
                        />

                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder={content.phonePlaceholder}
                          required
                          disabled={isSubmitting}
                          className="h-12 w-full border border-line-strong bg-surface pl-11 pr-4 text-sm text-ink-900 outline-none transition focus:border-navy-700 focus:bg-paper focus:ring-4 focus:ring-navy-600/10 disabled:cursor-not-allowed disabled:opacity-60"
                        />

                      </div>

                    </div>

                    {/* Subject */}
                    <div>

                      <label className="mb-2 block text-sm font-bold text-ink-900">
                        {content.subject}
                      </label>

                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder={content.subjectPlaceholder}
                        required
                        disabled={isSubmitting}
                        className="h-12 w-full border border-line-strong bg-surface px-4 text-sm text-ink-900 outline-none transition focus:border-navy-700 focus:bg-paper focus:ring-4 focus:ring-navy-600/10 disabled:cursor-not-allowed disabled:opacity-60"
                      />

                    </div>

                    {/* MESSAGE */}
                    <div>

                      <div className="mb-2 flex items-center justify-between">

                        <label className="text-sm font-bold text-ink-900">
                          {content.message}
                        </label>

                        <span className="text-xs text-ink-500">
                          {formData.message.length}/1000
                        </span>

                      </div>

                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder={content.messagePlaceholder}
                        required
                        rows={7}
                        maxLength={1000}
                        disabled={isSubmitting}
                        className="w-full resize-none border border-line-strong bg-surface px-4 py-4 text-sm leading-7 text-ink-900 outline-none transition focus:border-navy-700 focus:bg-paper focus:ring-4 focus:ring-navy-600/10 disabled:cursor-not-allowed disabled:opacity-60"
                      />

                    </div>

                    {/* SUBMIT */}
                    <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">

                      <div className="flex items-center gap-2 text-xs text-ink-500">

                        <ShieldCheck
                          size={16}
                          className="text-navy-700"
                        />

                        <span>
                          {content.secure}
                        </span>

                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex h-12 w-full items-center justify-center gap-3 bg-navy-700 px-7 text-sm font-extrabold text-white transition hover:bg-ink-900 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                      >

                        {isSubmitting ? (
                          <>
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                            {content.sending}
                          </>
                        ) : (
                          <>
                            {content.send}

                            <Send size={17} />
                          </>
                        )}

                      </button>

                    </div>

                  </form>
                </>
              )}

            </div>

          </motion.div>

        </div>

      </section>

    </main>
  );
};

export default Contact;
