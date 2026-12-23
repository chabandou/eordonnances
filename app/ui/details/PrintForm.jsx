"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import styles from "./PrintForm.module.css";
import clsx from "clsx";
import {
  buildPrintSections,
  itemDetails,
  listAlternatives,
  normalizeRx,
  printKey,
} from "@/app/libs/rx";

// The sheet clips whatever doesn't fit, so measure a copy laid out at A4 width.
function fitsOnA4(sheet, rxClassName) {
  const copy = sheet.cloneNode(true);
  copy.removeAttribute("id");
  Object.assign(copy.style, {
    position: "absolute",
    left: "-10000px",
    top: "0",
    width: "210mm",
    maxWidth: "none",
    fontSize: "1rem",
  });
  document.body.appendChild(copy);
  const rx = copy.getElementsByClassName(rxClassName)[0];
  const fits = rx.scrollHeight <= rx.clientHeight + 1;
  copy.remove();
  return fits;
}

export default function PrintForm({ Rx }) {
    const currentDate = new Date().toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
    const {
      register,
      handleSubmit,
      formState: { errors },
      watch,
    } = useForm({
      defaultValues: {
        date: currentDate,
      },
    });
    const date = watch("date");
    const name = watch("name");
    const age = watch("age");
    const sex = watch("sex");

    const sections = normalizeRx(Rx);
    const [choices, setChoices] = useState({});
    const [overflows, setOverflows] = useState(false);
    const sheetRef = useRef(null);
    const choose = (key, change) =>
      setChoices((all) => ({ ...all, [key]: { ...all[key], ...change } }));

    useEffect(() => {
      // Wait for the web font, which changes line wrapping.
      let cancelled = false;
      document.fonts.ready.then(() => {
        if (!cancelled) setOverflows(!fitsOnA4(sheetRef.current, styles.rx));
      });
      return () => {
        cancelled = true;
      };
    }, [choices]);

    return (
        <section className={clsx(styles.printSection, "grid grid-cols-2 place-items-center h-fit")}>
        <div id="prescription" ref={sheetRef} className={styles.prescription}>
          <p className={clsx(styles.date, "font-bold text-black")}>{date}</p>
          <p className={clsx(styles.name, "font-bold text-black text-xl capitalize")}>{name}</p>
          <p className={clsx(styles.age, "font-bold text-black capitalize")}>{age}</p>
          <p className={clsx(styles.sex, "font-bold text-black capitalize")}>{sex}</p>
          <div className={styles.rx}>
            {buildPrintSections(sections, choices).map((section, sectionIdx) => (
              <div key={sectionIdx} className="text-black">
                {section.title && <p className="font-bold uppercase">{section.title}</p>}
                <ol className="list-decimal space-y-1 pl-5">
                  {section.items.map((med, medIdx) => (
                    <li key={medIdx}>
                      <span className="font-semibold">{med.name}</span>
                      {med.quantity && <span> — {med.quantity}</span>}
                      {med.dosage && <div className="text-sm">{med.dosage}</div>}
                      {med.details.map((line, lineIdx) => (
                        <div key={lineIdx} className="text-sm italic">{line}</div>
                      ))}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
        <div>
          <form
            className="flex flex-col gap-4"
            onSubmit={handleSubmit(() => {
              if (!overflows) window.print();
            })}
          >
            <input
              type="text"
              placeholder="Date"
              {...register("date", { required: "Ce champ est requis" })}
            />
            <p className="text-red-500 text-sm">{errors.date?.message}</p>
            <input
              type="text"
              placeholder="Nom du patient"
              {...register("name", { required: "Ce champ est requis" })}
            />
            <p className=" text-red-500 text-sm">{errors.name?.message}</p>
            <input
              type="text"
              placeholder="Âge"
              {...register("age", { required: "Ce champ est requis" })}
            />
            <p className=" text-red-500 text-sm">{errors.age?.message}</p>
            <input
              type="text"
              placeholder="Sexe"
              {...register("sex", { required: "Ce champ est requis" })}
            />
            <p className=" text-red-500 text-sm">{errors.sex?.message}</p>
            <fieldset className="flex max-w-md flex-col gap-3">
              <legend className="mb-1 font-bold">Contenu imprimé</legend>
              {sections.map((section, sectionIdx) =>
                section.items.map((item, itemIdx) => {
                  const key = printKey(sectionIdx, itemIdx);
                  const { pick = 0, details = false } = choices[key] ?? {};
                  const options = [item, ...listAlternatives(item)];
                  const lines = itemDetails(options[pick]);
                  return (
                    <div key={key} className="flex flex-col gap-1">
                      <select
                        aria-label={`Ligne : ${item.name}`}
                        value={pick}
                        onChange={(e) => choose(key, { pick: Number(e.target.value), details: false })}
                        className="w-full rounded border border-gray-300 bg-white p-1 text-sm text-gray-900"
                      >
                        {options.map((option, optionIdx) => (
                          <option key={optionIdx} value={optionIdx}>
                            {optionIdx > 0 ? `Alternative : ${option.name}` : option.name}
                          </option>
                        ))}
                        <option value={-1}>Ne pas imprimer : {item.name}</option>
                      </select>
                      {lines.length > 0 && (
                        <label className="flex items-start gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={details}
                            onChange={(e) => choose(key, { details: e.target.checked })}
                          />
                          <span>Ajouter : {lines.join(" · ")}</span>
                        </label>
                      )}
                    </div>
                  );
                }),
              )}
            </fieldset>
            {overflows && (
              <p role="alert" className="max-w-md text-sm font-bold text-red-500">
                L’ordonnance dépasse la page : des lignes seraient coupées. Retirez des éléments avant d’imprimer.
              </p>
            )}
            <button type="submit" disabled={overflows} className="disabled:opacity-40">
              Imprimer
            </button>
          </form>
        </div>
      </section>
    );
}