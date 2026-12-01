import { useRef, useState } from "react";
import { API_BASE } from "../api";
import {
    serviceSchema,
    categories,
    serviceImages
} from "../service-schema";
import "./service-form.css";

function ServiceField({ name, label, error, children }) {
    return (
        <div className={`service-field field-${name}`}>
            <label htmlFor={`service-${name}`}>{label}</label>

            {children}

            {error && (
                <p className="field-error" id={`error-${name}`}>
                    {error}
                </p>
            )}
        </div>
    );
}

function ServiceForm({ onAdded }) {
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState({
        type: "",
        message: ""
    });
    const [sending, setSending] = useState(false);
    const inFlight = useRef(false);

    function inputProps(name) {
        return {
            id: `service-${name}`,
            name,
            required: true,
            "aria-invalid": Boolean(errors[name]),
            "aria-describedby": errors[name]
                ? `error-${name}`
                : undefined
        };
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (inFlight.current) return;

        const form = event.currentTarget;
        const formData = Object.fromEntries(new FormData(form));

        // Same Joi rules used by the server.
        const { error, value } = serviceSchema.validate(formData, {
            abortEarly: false
        });

        if (error) {
            const fieldErrors = Object.fromEntries(
                error.details.map((detail) => [
                    detail.path[0] || "form",
                    detail.message
                ])
            );

            setErrors(fieldErrors);
            setStatus({
                type: "error",
                message: "Please correct the highlighted fields."
            });
            return;
        }

        setErrors({});
        setStatus({
            type: "pending",
            message: "Adding your service…"
        });
        setSending(true);
        inFlight.current = true;

        try {
            const response = await fetch(
                `${API_BASE}/api/services`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(value)
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                setErrors(result.errors || {});
                setStatus({
                    type: "error",
                    message: result.message || "The service could not be added."
                });
                return;
            }

            onAdded(result.service);
            form.reset();

            setStatus({
                type: "success",
                message: "Service added! It now appears in the list above."
            });
        } catch {
            setStatus({
                type: "error",
                message:
                    "We could not confirm the addition. Check the list before trying again."
            });
        } finally {
            setSending(false);
            inFlight.current = false;
        }
    }

    return (
        <section className="service-form-section">
            <div className="content">
                <div className="service-form-heading">
                    <p className="eyebrow">Build Our Offerings</p>
                    <h2>Add a Service</h2>
                    <p>
                        Share a new way to help organizations move forward.
                        All fields are required.
                    </p>
                </div>

                <form
                    className="service-form"
                    onSubmit={handleSubmit}
                    noValidate
                    aria-busy={sending}
                >
                    <fieldset disabled={sending}>
                        <legend className="form-legend">
                            Service Information
                        </legend>

                        <div className="service-form-grid">
                            <ServiceField
                                name="title"
                                label="Service Title"
                                error={errors.title}
                            >
                                <input
                                    {...inputProps("title")}
                                    minLength={3}
                                    maxLength={100}
                                    placeholder="Example: Leadership Coaching"
                                />
                            </ServiceField>

                            <ServiceField
                                name="category"
                                label="Category"
                                error={errors.category}
                            >
                                <select
                                    {...inputProps("category")}
                                    defaultValue=""
                                >
                                    <option value="" disabled>
                                        Choose a category
                                    </option>

                                    {categories.map((category) => (
                                        <option
                                            key={category}
                                            value={category}
                                        >
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </ServiceField>

                            <ServiceField
                                name="duration"
                                label="Timeline"
                                error={errors.duration}
                            >
                                <input
                                    {...inputProps("duration")}
                                    minLength={3}
                                    maxLength={80}
                                    placeholder="Example: 4-6 weeks"
                                />
                            </ServiceField>

                            <ServiceField
                                name="audience"
                                label="Best For"
                                error={errors.audience}
                            >
                                <input
                                    {...inputProps("audience")}
                                    minLength={3}
                                    maxLength={160}
                                    placeholder="Example: New team leaders"
                                />
                            </ServiceField>

                            <ServiceField
                                name="description"
                                label="Description (20-1000 characters)"
                                error={errors.description}
                            >
                                <textarea
                                    {...inputProps("description")}
                                    minLength={20}
                                    maxLength={1000}
                                    rows={5}
                                    placeholder="Explain what this service offers."
                                />
                            </ServiceField>

                            <ServiceField
                                name="image"
                                label="Service Image"
                                error={errors.image}
                            >
                                <select
                                    {...inputProps("image")}
                                    defaultValue=""
                                >
                                    <option value="" disabled>
                                        Choose an image
                                    </option>

                                    {serviceImages.map((image) => (
                                        <option
                                            key={image.value}
                                            value={image.value}
                                        >
                                            {image.label}
                                        </option>
                                    ))}
                                </select>
                            </ServiceField>
                        </div>

                        <button
                            className="button gold-button"
                            type="submit"
                            disabled={sending}
                        >
                            {sending ? "Adding Service…" : "Add Service"}
                        </button>
                    </fieldset>

                    <p
                        className={`service-form-status ${status.type}`}
                        role="status"
                    >
                        {status.message}
                    </p>
                </form>
            </div>
        </section>
    );
}

export default ServiceForm;