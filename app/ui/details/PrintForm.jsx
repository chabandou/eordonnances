"use client";

import { useForm } from "react-hook-form";
import styles from "./PrintForm.module.css";
import clsx from "clsx";
import { getMedData, normalizeRxSections } from "@/app/libs/rx";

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
    return (
        <section className={clsx(styles.printSection, "grid grid-cols-2 place-items-center h-fit")}>
        <div id="prescription" className={styles.prescription}>
          <p className={clsx(styles.date, "font-bold text-black")}>{date}</p>
          <p className={clsx(styles.name, "font-bold text-black text-xl capitalize")}>{name}</p>
          <p className={clsx(styles.age, "font-bold text-black capitalize")}>{age}</p>
          <p className={clsx(styles.sex, "font-bold text-black capitalize")}>{sex}</p>
          <div className={styles.rx}>
            {normalizeRxSections(Rx).map((section, sectionIdx) => (
              <div key={sectionIdx} className="text-black">
                {section.title && <p className="font-bold uppercase">{section.title}</p>}
                <ol className="list-decimal space-y-1 pl-5">
                  {section.items.map((rawMed, medIdx) => {
                    const med = getMedData(rawMed);
                    return (
                      <li key={medIdx}>
                        <span className="font-semibold">{med.name}</span>
                        {med.quantity && <span> — {med.quantity}</span>}
                        {med.dosage && <div className="text-sm">{med.dosage}</div>}
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        </div>
        <div>
          <form
            className="flex flex-col gap-4"
            onSubmit={handleSubmit((data) => console.log(data))}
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
            <button>Imprimer</button>
          </form>
        </div>
      </section>
    );
}