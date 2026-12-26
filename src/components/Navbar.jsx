import { useEffect, useState } from "react";

import { navLinks } from "../constants";
import { logo } from "../assets";
import { scrollToTop } from "../smoothScroll";
import LampToggle from "./LampToggle";

// Section links scroll within the page; links with an `href` (the blog) open
// another page.
const linkHref = (nav) => nav.href ?? `#${nav.id}`;

// The section crossing the middle of the window.
const useActiveSection = () => {
  const [active, setActive] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (isIntersecting) setActive(target.id);
          else setActive((current) => (current === target.id ? "" : current));
        });
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    navLinks.forEach(({ id, href }) => {
      const section = !href && document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);
  return active;
};

const Navbar = () => {
  const active = useActiveSection();
  return (
    <>
      <div className='masthead'>
        <a
          href='/'
          onClick={(e) => {
            e.preventDefault();
            window.history.replaceState(null, "", "/");
            scrollToTop();
          }}
        >
          <img src={logo} alt='Jagrat Arora logo' width='36' height='36' />
          <span>Jagrat Arora</span>
        </a>
      </div>
      <div className='lamp-holder'>
        <LampToggle />
      </div>

      {/* The navigation is a dial: its scale turns as the page scrolls. */}
      <nav className='dial-nav' aria-label='Main'>
        <div className='dial-scale' aria-hidden='true' />
        <ul>
          {navLinks.map((nav) => (
            <li key={nav.id}>
              <a href={linkHref(nav)} aria-current={active === nav.id ? "true" : undefined}>
                {nav.title}
              </a>
            </li>
          ))}
          <li>
            <button type='button' aria-label='Back to top' title='Back to top' onClick={scrollToTop}>
              <svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' strokeWidth='2.4' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                <path d='M12 19V5M5 12l7-7 7 7' />
              </svg>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
};

export default Navbar;
