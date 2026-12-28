import dormContract from "@/assets/documents/dorm-contract.pdf.asset.json";
import dormGuide2026 from "@/assets/documents/dorm-guide-2026.pdf.asset.json";
import campusRulesRu from "@/assets/documents/campus-rules-ru.pdf.asset.json";
import campusRulesEn from "@/assets/documents/campus-rules-en.pdf.asset.json";
import order0775 from "@/assets/documents/order-0775.pdf.asset.json";
import order0776 from "@/assets/documents/order-0776.pdf.asset.json";
import order1564 from "@/assets/documents/order-1564.pdf.asset.json";
import order0764 from "@/assets/documents/order-0764.pdf.asset.json";
import order0859 from "@/assets/documents/order-0859.pdf.asset.json";
import digitalServicesRegulation from "@/assets/documents/digital-services-regulation.pdf.asset.json";
import firstYearDormRegulation from "@/assets/documents/first-year-dorm-regulation.pdf.asset.json";
import safetyEn from "@/assets/documents/safety-en.pdf.asset.json";
import safetyRu from "@/assets/documents/safety-ru.pdf.asset.json";

export interface DocumentItem {
  title: string;
  description: string;
  fileName: string;
  language: "Русский" | "English";
  url: string;
}

export const DOCUMENTS: DocumentItem[] = [
  {
    title: "Как получить общежитие в 2026 году",
    description: "Пошаговый порядок получения места в студенческом городке Мосполитеха.",
    fileName: "dorm-guide-2026.pdf",
    language: "Русский",
    url: dormGuide2026.url,
  },
  {
    title: "Формы договора найма жилого помещения",
    description: "Договоры найма для проживающих в студенческом городке.",
    fileName: "dorm-contract.pdf",
    language: "Русский",
    url: dormContract.url,
  },
  {
    title: "Правила внутреннего распорядка",
    description: "Правила проживания и поведения в студенческом городке Мосполитеха.",
    fileName: "campus-rules-ru.pdf",
    language: "Русский",
    url: campusRulesRu.url,
  },
  {
    title: "Campus internal regulations",
    description: "English version of the Moscow Polytech student campus rules.",
    fileName: "campus-rules-en.pdf",
    language: "English",
    url: campusRulesEn.url,
  },
  {
    title: "Регламент цифровых сервисов и проживания",
    description: "Право проживания и использование цифровых сервисов студенческого городка.",
    fileName: "digital-services-regulation.pdf",
    language: "Русский",
    url: digitalServicesRegulation.url,
  },
  {
    title: "Проживание для первокурсников",
    description: "Регламент предоставления права проживания поступающим на первый курс.",
    fileName: "first-year-dorm-regulation.pdf",
    language: "Русский",
    url: firstYearDormRegulation.url,
  },
  {
    title: "Инструкция по технике безопасности",
    description: "Правила безопасности для проживающих в общежитиях.",
    fileName: "safety-ru.pdf",
    language: "Русский",
    url: safetyRu.url,
  },
  {
    title: "Safety instructions for dormitory residents",
    description: "English safety instructions for students living in dormitories.",
    fileName: "safety-en.pdf",
    language: "English",
    url: safetyEn.url,
  },
  {
    title: "Приказ № 0775-ОД от 01.07.2025",
    description: "Изменения в приказ № 0859-ОД от 05.08.2024.",
    fileName: "order-0775.pdf",
    language: "Русский",
    url: order0775.url,
  },
  {
    title: "Приказ № 0776-ОД от 01.07.2025",
    description: "Размеры платы для необучающихся на 2025 год.",
    fileName: "order-0776.pdf",
    language: "Русский",
    url: order0776.url,
  },
  {
    title: "Приказ № 1564-ОД от 28.12.2024",
    description: "Размеры платы за дополнительную услугу.",
    fileName: "order-1564.pdf",
    language: "Русский",
    url: order1564.url,
  },
  {
    title: "Приказ № 0764-ОД от 26.06.2025",
    description: "Официальный приказ Мосполитеха из базы знаний помощника.",
    fileName: "order-0764.pdf",
    language: "Русский",
    url: order0764.url,
  },
  {
    title: "Приказ № 0859-ОД от 05.08.2024",
    description: "Официальный приказ Мосполитеха из базы знаний помощника.",
    fileName: "order-0859.pdf",
    language: "Русский",
    url: order0859.url,
  },
];
