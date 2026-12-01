import { useState } from "react";
import "./navigation.css";

const links = [
    { page: "home", label: "Home" },
    { page: "about", label: "About Us" },
    { page: "methodology", label: "Methodology" },
    { page: "services", label: "Services" },
    { page: "insights", label: "Insights" }
];

function NavigationItem({ page, label, currentPage, closeMenu }) {
    return (
        <li>
            <a
                href={`#/${page}`}
                aria-current={currentPage === page ? "page" : undefined}
                onClick={closeMenu}
            >
                {label}
            </a>
        </li>
    );
}

function Navigation({ currentPage }) {
    const [isOpen, setIsOpen] = useState(false);

    const activePage =
        currentPage === "strategic-planning" ? "services" :
        currentPage === "quick-fixes" ? "insights" :
        currentPage;

    return (
        <nav className="main-nav" aria-label="Main navigation">
            {/* Part 10: custom JavaScript toggle menu */}
            <button
                type="button"
                className="menu-toggle"
                aria-expanded={isOpen}
                aria-controls="navigation-links"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? "Close Menu ×" : "Menu ☰"}
            </button>

            <ul
                id="navigation-links"
                className={isOpen ? "menu-open" : ""}
            >
                {links.map((link) => (
                    <NavigationItem
                        key={link.page}
                        {...link}
                        currentPage={activePage}
                        closeMenu={() => setIsOpen(false)}
                    />
                ))}
            </ul>
        </nav>
    );
}

export default Navigation;