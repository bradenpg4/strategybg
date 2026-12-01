import { useEffect, useState } from "react";
import { API_BASE } from "../api";
import ServiceCard from "../components/service-card";
import ServiceForm from "../components/service-form";
import ServiceDetails from "../components/service-details";
import "./services.css";

function Services() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const [selectedService, setSelectedService] = useState(null);

    useEffect(() => {
        const controller = new AbortController();
        let active = true;

        const timeout = setTimeout(() => {
            controller.abort();
        }, 90000);

        async function fetchServices() {
            setLoading(true);
            setError("");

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
                        "Services could not load. Please try again."
                    );
                }
            } finally {
                clearTimeout(timeout);

                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchServices();

        return () => {
            active = false;
            clearTimeout(timeout);
            controller.abort();
        };
    }, [attempt]);

    function handleServiceAdded(newService) {
        // Update the list immediately without reloading.
        setServices((currentServices) => [
            ...currentServices,
            newService
        ]);
    }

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
                        Explore our services and select View Details
                        to learn more about each offering.
                    </p>

                    {loading && (
                        <p role="status">
                            Loading services… The server may take
                            a moment to wake up.
                        </p>
                    )}

                    {!loading && error && (
                        <div role="alert">
                            <p>{error}</p>

                            <button
                                type="button"
                                className="button gold-button"
                                onClick={() =>
                                    setAttempt((current) => current + 1)
                                }
                            >
                                Try Again
                            </button>
                        </div>
                    )}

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
                                    onViewDetails={() =>
                                        setSelectedService(service)
                                    }
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {!loading && !error && (
                <ServiceForm onAdded={handleServiceAdded} />
            )}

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

            <ServiceDetails
                service={selectedService}
                onClose={() => setSelectedService(null)}
            />
        </main>
    );
}

export default Services;