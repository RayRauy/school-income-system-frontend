import { createI18n } from "vue-i18n";
import en from "./translation/en.json";
import km from "./translation/km.json";
import zh from "./translation/zh.json";

const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem("language") || "en",
  fallbackLocale: "en",

  messages: {
    en,
    km,
    zh
  }
});

export default i18n;