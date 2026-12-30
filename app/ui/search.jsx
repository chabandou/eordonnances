"use client";
import { useEffect, useRef } from "react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import DropDown from "@/app/ui/DropDown";
import SearchGlass from "@/app/ui/icons/SearchGlass";
import { getSpecialtyColors } from "@/app/libs/specialties";
import styles from "./Search.module.css";
import clsx from "clsx";

export default function Search({ placeholder, specialties = [] }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const activeChipRef = useRef(null);
  const chipsRef = useRef(null);

  const handleSearch = useDebouncedCallback((term) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", "1");
    if (term) {
      params.set("q", term);
    } else {
      params.delete("q");
    }
    replace(`${pathname}?${params.toString()}`);
  }, 400);

  const handleSpecialty = (nextSpecialty) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", "1");
    if (nextSpecialty) {
      params.set("specialty", nextSpecialty);
    } else {
      params.delete("specialty");
    }
    replace(`${pathname}?${params.toString()}`);
  };

  const specialty = searchParams.get("specialty") || "";
  const specialtyColors = specialty ? getSpecialtyColors(specialty) : null;
  const activeColor = specialtyColors ? specialtyColors.g1 : "#00c7a9";

  useEffect(() => {
    const container = chipsRef.current;
    const chip = activeChipRef.current;
    if (!container || !chip || container.offsetParent === null) return;
    const targetLeft =
      chip.offsetLeft - (container.clientWidth - chip.offsetWidth) / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: specialty ? "smooth" : "auto",
    });
  }, [specialty]);

  return (
    <section
      className={clsx(
        styles.searchSection,
        "flex flex-1 flex-col lg:flex-row justify-between items-stretch lg:items-center m-0 p-0 lg:gap-2 h-fit",
      )}
    >
      {/* Mobile specialty filter chips (thumb zone, above search bar) */}
      <div
        ref={chipsRef}
        className={clsx(styles.chips, "vt-diseases-chips")}
        role="group"
        aria-label="Filtrer par spécialité"
      >
        <button
          ref={!specialty ? activeChipRef : null}
          type="button"
          onClick={() => handleSpecialty("")}
          aria-pressed={!specialty}
          className={clsx(styles.chip, !specialty && styles.chipActive)}
        >
          Toutes
        </button>
        {specialties.map((item) => {
          const isSelected = specialty === item;
          return (
            <button
              ref={isSelected ? activeChipRef : null}
              key={item}
              type="button"
              onClick={() => handleSpecialty(item)}
              aria-pressed={isSelected}
              className={clsx(styles.chip, isSelected && styles.chipActive)}
            >
              {item}
            </button>
          );
        })}
      </div>

      <div
        className={clsx(
          styles.searchContainer,
          "vt-diseases-search",
          "flex flex-1 grow transition-all duration-300 ease-in-out",
        )}
      >
        <label htmlFor="search" className="sr-only">
          Rechercher des maladies ou des symptômes
        </label>
        <input
          className={styles.searchBox}
          id="search"
          type="search"
          placeholder={placeholder}
          onChange={(e) => handleSearch(e.target.value)}
          defaultValue={searchParams.get("q")?.toString()}
          style={{ "--active-border-color": activeColor }}
        />
        <SearchGlass className={styles.searchIcon} />
      </div>
      <DropDown
        className={clsx("vt-diseases-specialty", styles.desktopDropdown)}
        replace={replace}
        searchParams={searchParams}
        pathname={pathname}
        items={specialties}
      />
    </section>
  );
}
