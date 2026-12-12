import { createI18n } from "vue-i18n";
import en from "./en.json";
import km from "./km.json";
import zh from "./zh.json";

const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem("language") || "zh",
  // locale: "zh",
  fallbackLocale: "km",

  messages: {
    en,
    km,
    zh,
  },
});

export default i18n;
