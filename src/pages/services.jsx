import { useEffect, useState } from "react";
import "./services.css";
import ServiceCard from "../components/service-card";

const API_BASE = "https://thestrategybg-backend.onrender.com";

function Services() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        let active = true;

        async function fetchServices() {
            try {
                const response = await fetch(
                    `${API_BASE}/api/services`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("Could not load services");
                }

                const data = await response.json();

                if (!Array.isArray(data)) {
                    throw new Error("Unexpected server response");
                }

                if (active) {
                    setServices(data);
                }
            } catch {
                if (active) {
                    setError(
                        "Services could not load. Please refresh to try again."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchServices();

        return () => {
            active = false;
            controller.abort();
        };
    }, []);

    return (
        <main className="services-page" id="main-content">
            <section className="services-hero">
                <div className="content columns">
                    <div>
                        <p className="eyebrow">Our Services</p>

                        <h2>Services Designed for Real Progress</h2>

                        <p>
                            Focused support for leaders who are ready to
                            strengthen their organizations and move from
                            challenge to action.
                        </p>
                    </div>

                    <img
                        src={`${process.env.PUBLIC_URL}/images/image-006.jpg`}
                        alt="Business leader leading a strategy meeting"
                    />
                </div>
            </section>

            <section className="json-services">
                <div className="content">
                    <p className="eyebrow">How We Can Help</p>

                    <h2>Explore Our Services</h2>

                    <p className="section-intro">
                        Explore the focused support we provide for leaders
                        and organizations ready to move forward.
                    </p>

                    {loading && (
                        <p role="status">
                            Loading services… The server may take a moment
                            to wake up.
                        </p>
                    )}

                    {error && <p role="alert">{error}</p>}

                    {!loading && !error && services.length === 0 && (
                        <p>No services are available right now.</p>
                    )}

                    {!loading && !error && (
                        <div className="json-services-grid">
                            {services.map((service) => (
                                <ServiceCard
                                    key={service._id}
                                    {...service}
                                    image={`${API_BASE}/${service.image}`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <section className="services-callout">
                <div className="content">
                    <h2>Let’s Build a Strategy That Works</h2>

                    <p>
                        Start a conversation about the support your
                        organization needs most.
                    </p>

                    <a className="button gold-button" href="#/contacts">
                        Book a Consultation
                    </a>
                </div>
            </section>
        </main>
    );
}

export default Services;