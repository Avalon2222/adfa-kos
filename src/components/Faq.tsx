"use client";

import { faqs, rules } from "@/data/content";
import { useLang } from "./LangProvider";

export function Faq() {
  const { t, lang } = useLang();
  const id = lang === "id";
  return (
    <section className="sec faq-sec" id="tanya">
      <div className="wrap faq">
        <div className="faq-rules" data-reveal>
          <p className="eyebrow">{id ? "Aturan rumah" : "House rules"}</p>
          <h2>
            {id ? "Sedikit aturan," : "A few rules,"} <em>{id ? "supaya semua betah." : "so everyone feels at home."}</em>
          </h2>
          <ul>
            {rules.map((rule) => (
              <li key={rule.title.id}>
                <b>{t(rule.title)}</b>
                <span>{t(rule.body)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="faq-list" data-reveal>
          <p className="eyebrow">{id ? "Tanya jawab" : "FAQ"}</p>
          {faqs.map((item, index) => (
            <details key={item.q.id} open={index === 0}>
              <summary>
                {t(item.q)}
                <i aria-hidden="true" />
              </summary>
              <p>{t(item.a)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
