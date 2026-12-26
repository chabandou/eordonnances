"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import clsx from "clsx";
import Rx from "@/app/ui/icons/Rx";
import Add from "@/app/ui/icons/Add";
import Search from "@/app/ui/icons/Search";
import Home from "@/app/ui/icons/Home";
import { Bars3Icon } from "@heroicons/react/24/outline";
import ThemeToggle from "./ThemeToggle";
import { useEffect, useRef, useState } from "react";
import styles from "./Navbar.module.css";
import LinkPendingBar from "./LinkPendingBar";

export default function Navbar() {
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);

  // Hide Navbar on large screens for disease details page: /diseases/[id]
  // We check if it starts with /diseases/ and has a segment after it, BUT exclude /diseases/add
  const isDetailsPage = /^\/diseases\/[^/]+$/.test(pathname) && pathname !== '/diseases/add';
  const isAddPage = pathname === '/diseases/add';

  const shouldCollapse = isAddPage && !isHovered;

  return (
    <nav
      className={clsx(
        styles.navContainer,
        isDetailsPage && styles.hiddenOnDesktop,
        shouldCollapse && styles.collapsed
      )}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Hamburger Icon (Visible when collapsed) */}
      <div
        className={styles.hamburgerContainer}
        onMouseEnter={() => setIsHovered(true)}
      >
        <div className={styles.iconWrapper}>
          <Bars3Icon className="w-6 h-6" />
        </div>
      </div>

      {/* Menu Items (Visible when expanded) */}
      <div className={styles.menuItems}>
        <div className={styles.menuItem}>
          <ThemeToggle />
        </div>
        <div className={styles.menuItem}>
          <NavLink href="/diseases/add" title="AJOUTER" icon={<Add />} />
        </div>
        <div className={styles.menuItem}>
          <NavLink href="/diseases" title="RECHERCHE" icon={<Search />} />
        </div>
        <div className={styles.menuItem}>
          <NavLink href="/" title="ACCUEIL" icon={<Home />} />
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, title, icon }) {
  const pathname = usePathname();
  const router = useRouter();
  const isActive = pathname === href;
  // The add page is behind Basic auth: prefetching it makes every visitor request a 401.
  const canPrefetch = href !== "/diseases/add";
  // Hover is JS-owned because a view transition clears :hover, which would collapse the label
  // and resize the captured navbar mid-transition.
  const [isHovered, setIsHovered] = useState(false);
  const linkRef = useRef(null);

  useEffect(() => {
    const sync = (e) => {
      if (document.documentElement.matches(":active-view-transition")) return;
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const next = !!under && !!linkRef.current?.contains(under);
      setIsHovered((prev) => (prev === next ? prev : next));
    };
    window.addEventListener("pointermove", sync);
    return () => window.removeEventListener("pointermove", sync);
  }, []);

  return (
    <Link
      ref={linkRef}
      href={href}
      prefetch={canPrefetch ? undefined : false}
      className={clsx(
        styles.navLink,
        isActive && styles.active,
        isHovered && styles.hovered
      )}
      aria-label={title}
      aria-current={isActive ? "page" : undefined}
      onMouseEnter={() => canPrefetch && router.prefetch(href)}
    >
      <div className={styles.iconWrapper}>
        {icon}
      </div>
      <span className={styles.navLabel}>{title}</span>
      <LinkPendingBar />
    </Link>
  );
}
