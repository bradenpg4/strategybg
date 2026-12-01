import { useEffect, useRef, useState } from "react";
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

    const [selectedId, setSelectedId] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState({
        type: "",
        message: ""
    });

    const mutationLock = useRef(false);

    const selectedService = services.find(
        (service) => service._id === selectedId
    ) || null;

    const editingService = services.find(
        (service) => service._id === editingId
    ) || null;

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
                    setError("Services could not load. Please try again.");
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

    function handleEdit(service) {
        if (mutationLock.current) return;

        setEditingId(service._id);
        setNotice({ type: "", message: "" });
    }

    async function handleSave(values) {
        if (mutationLock.current) {
            return {
                success: false,
                message: "Please wait for the current request."
            };
        }

        mutationLock.current = true;
        setBusy(true);
        setNotice({ type: "", message: "" });

        const isEditing = Boolean(editingService);

        const url = isEditing
            ? `${API_BASE}/api/services/${editingService._id}`
            : `${API_BASE}/api/services`;

        try {
            const response = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(values)
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                return {
                    success: false,
                    message: result.message || "The service could not be saved.",
                    errors: result.errors || {}
                };
            }

            setServices((currentServices) =>
                isEditing
                    ? currentServices.map((service) =>
                        service._id === result.service._id
                            ? result.service
                            : service
                    )
                    : [...currentServices, result.service]
            );

            setEditingId(null);

            setNotice({
                type: "success",
                message: isEditing
                    ? "Service updated successfully."
                    : "Service added successfully."
            });

            return { success: true };
        } catch {
            return {
                success: false,
                message:
                    "Could not confirm the save. Check the list before trying again."
            };
        } finally {
            mutationLock.current = false;
            setBusy(false);
        }
    }

    async function handleDelete(service) {
        if (mutationLock.current) return;

        const confirmed = window.confirm(
            `Delete "${service.title}"?`
        );

        if (!confirmed) return;

        mutationLock.current = true;
        setBusy(true);

        setNotice({
            type: "pending",
            message: "Deleting service…"
        });

        try {
            const response = await fetch(
                `${API_BASE}/api/services/${service._id}`,
                { method: "DELETE" }
            );

            const result = await response.json();

            if (response.status !== 200 || !result.success) {
                throw new Error(
                    result.message || "The service could not be deleted."
                );
            }

            setServices((currentServices) =>
                currentServices.filter(
                    (item) => item._id !== result.deletedId
                )
            );

            if (editingId === result.deletedId) {
                setEditingId(null);
            }

            if (selectedId === result.deletedId) {
                setSelectedId(null);
            }

            setNotice({
                type: "success",
                message: "Service deleted successfully."
            });
        } catch (error) {
            setNotice({
                type: "error",
                message: error.message || "Could not confirm deletion."
            });
        } finally {
            mutationLock.current = false;
            setBusy(false);
        }
    }

    return (
        <main className="services-page" id="main-content">
            <section className="services-hero">
                <div className="content columns">
                    <div>
                        <p className="eyebrow">Our Services</p>
                        <h2>Services Designed for Real Progress</h2>

                        <p>
                            Focused support for leaders ready to
                            strengthen their organizations and move
                            from challenge to action.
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
                        Explore service details, update an offering,
                        or add something new below.
                    </p>

                    <p
                        className={`service-notice ${notice.type}`}
                        role="status"
                    >
                        {notice.message}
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
                        <p>No services yet. Add one using the form below.</p>
                    )}

                    {!loading && !error && (
                        <div className="json-services-grid">
                            {services.map((service) => (
                                <ServiceCard
                                    key={service._id}
                                    {...service}
                                    image={`${API_BASE}/${service.image}`}
                                    busy={busy}
                                    onViewDetails={() =>
                                        setSelectedId(service._id)
                                    }
                                    onEdit={() => handleEdit(service)}
                                    onDelete={() => handleDelete(service)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {!loading && !error && (
                <ServiceForm
                    key={editingId ?? "new-service"}
                    service={editingService}
                    onSave={handleSave}
                    onCancel={() => setEditingId(null)}
                    busy={busy}
                />
            )}

            <section className="services-callout">
                <div className="content">
                    <h2>Let’s Build a Strategy That Works</h2>

                    <p>
                        Start a conversation about the support
                        your organization needs most.
                    </p>

                    <a className="button gold-button" href="#/contacts">
                        Book a Consultation
                    </a>
                </div>
            </section>

            <ServiceDetails
                service={selectedService}
                onClose={() => setSelectedId(null)}
            />
        </main>
    );
}

export default Services;