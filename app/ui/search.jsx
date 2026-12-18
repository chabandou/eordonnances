"use client";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import DropDown from "@/app/ui/DropDown";
import SearchGlass from "@/app/ui/icons/SearchGlass";
import { getSpecialtyColors, SPECIALTY_COLORS } from "@/app/libs/specialties";
import styles from "./Search.module.css";
import clsx from "clsx";

export default function Search({ placeholder, specialties }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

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

  const specialty = searchParams.get("specialty");
  const specialtyColors = specialty ? getSpecialtyColors(specialty) : null;
  const activeColor = specialtyColors ? specialtyColors.g1 : "#00c7a9";

  return (
    <section className="flex flex-1 flex-col lg:flex-row justify-between items-center m-0 p-0 gap-2 h-fit">
      <div
        className={clsx(
          styles.searchContainer,
          "vt-diseases-search",
          "flex flex-1 grow transition-all duration-300 ease-in-out",
        )}
      >
        <label htmlFor="search" className="sr-only">
          Rechercher
        </label>
        <input
          className={styles.searchBox}
          id="search"
          placeholder={placeholder}
          onChange={(e) => handleSearch(e.target.value)}
          defaultValue={searchParams.get("q")?.toString()}
          style={{ "--active-border-color": activeColor }}
        />
        <SearchGlass className={styles.searchIcon} />
      </div>
      <DropDown
        className="vt-diseases-specialty"
        replace={replace}
        searchParams={searchParams}
        pathname={pathname}
        items={specialties}
      />
    </section>
  );
}
