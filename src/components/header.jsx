import "./header.css";
import Navigation from "./navigation";

function Header({ currentPage }) {
    return (
        <header className="main-header">
            <div className="header-content">
                <h1>The Strategy Bridge Group</h1>

                <Navigation currentPage={currentPage} />

                <a className="consultation-button" href="#/contacts">
                    Book a Consultation
                </a>
            </div>
        </header>
    );
}

export default Header;