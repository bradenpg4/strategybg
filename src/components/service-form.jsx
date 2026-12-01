import { useEffect, useRef, useState } from "react";
import {
    serviceSchema,
    categories,
    serviceImages
} from "../service-schema";
import "./service-form.css";

const fields = [
    {
        name: "title",
        label: "Service Title",
        min: 3,
        max: 100
    },
    {
        name: "category",
        label: "Category",
        options: categories.map((category) => ({
            value: category,
            label: category
        }))
    },
    {
        name: "duration",
        label: "Timeline",
        min: 3,
        max: 80
    },
    {
        name: "audience",
        label: "Best For",
        min: 3,
        max: 160
    },
    {
        name: "description",
        label: "Description (20-1000 characters)",
        min: 20,
        max: 1000,
        multiline: true
    },
    {
        name: "image",
        label: "Service Image",
        options: serviceImages
    }
];

function ServiceField({ field, initialValue, error }) {
    const props = {
        id: `service-${field.name}`,
        name: field.name,
        defaultValue: initialValue,
        required: true,
        "aria-invalid": Boolean(error),
        "aria-describedby": error
            ? `error-${field.name}`
            : undefined
    };

    return (
        <div className={`service-field field-${field.name}`}>
            <label htmlFor={props.id}>{field.label}</label>

            {field.options ? (
                <select {...props}>
                    <option value="" disabled>
                        Choose an option
                    </option>

                    {field.options.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                        >
                            {option.label}
                        </option>
                    ))}
                </select>
            ) : field.multiline ? (
                <textarea
                    {...props}
                    rows={5}
                    minLength={field.min}
                    maxLength={field.max}
                />
            ) : (
                <input
                    {...props}
                    minLength={field.min}
                    maxLength={field.max}
                />
            )}

            {error && (
                <p
                    className="field-error"
                    id={`error-${field.name}`}
                >
                    {error}
                </p>
            )}
        </div>
    );
}

function ServiceForm({ service, onSave, onCancel, busy }) {
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState("");
    const formRef = useRef(null);
    const inFlight = useRef(false);
    const isEditing = Boolean(service);

    useEffect(() => {
        if (service) {
            formRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            formRef.current
                ?.querySelector('[name="title"]')
                ?.focus({ preventScroll: true });
        }
    }, [service]);

    async function handleSubmit(event) {
        event.preventDefault();

        if (inFlight.current || busy) return;

        const form = event.currentTarget;
        const formData = Object.fromEntries(new FormData(form));

        const { error, value } = serviceSchema.validate(formData, {
            abortEarly: false
        });

        if (error) {
            setErrors(
                Object.fromEntries(
                    error.details.map((detail) => [
                        detail.path[0] || "form",
                        detail.message
                    ])
                )
            );

            setStatus("Please correct the highlighted fields.");
            return;
        }

        setErrors({});
        setStatus(isEditing ? "Saving changes…" : "Adding service…");
        inFlight.current = true;

        try {
            const result = await onSave(value);

            if (!result.success) {
                setErrors(result.errors || {});
                setStatus(result.message);
                return;
            }

            if (!isEditing) {
                form.reset();
                setStatus("Service added successfully.");
            }
        } catch {
            setStatus("Could not confirm the changes. Please check the list.");
        } finally {
            inFlight.current = false;
        }
    }

    return (
        <section className="service-form-section">
            <div className="content">
                <div className="service-form-heading">
                    <p className="eyebrow">
                        {isEditing ? "Refine Our Offerings" : "Build Our Offerings"}
                    </p>

                    <h2>
                        {isEditing ? "Edit Service" : "Add a Service"}
                    </h2>

                    <p>
                        {isEditing
                            ? "Update the details below and save your changes."
                            : "Share a new way to help organizations move forward."}
                        {" "}All fields are required.
                    </p>
                </div>

                <form
                    ref={formRef}
                    className="service-form"
                    onSubmit={handleSubmit}
                    noValidate
                    aria-busy={busy}
                >
                    <fieldset disabled={busy}>
                        <legend className="form-legend">
                            Service Information
                        </legend>

                        <div className="service-form-grid">
                            {fields.map((field) => (
                                <ServiceField
                                    key={field.name}
                                    field={field}
                                    initialValue={service?.[field.name] ?? ""}
                                    error={errors[field.name]}
                                />
                            ))}
                        </div>

                        <div className="service-form-actions">
                            <button
                                className="button gold-button"
                                type="submit"
                                disabled={busy}
                            >
                                {busy
                                    ? "Please Wait…"
                                    : isEditing
                                        ? "Save Changes"
                                        : "Add Service"}
                            </button>

                            {isEditing && (
                                <button
                                    className="cancel-edit-button"
                                    type="button"
                                    onClick={onCancel}
                                    disabled={busy}
                                >
                                    Cancel Edit
                                </button>
                            )}
                        </div>
                    </fieldset>

                    <p className="service-form-status" role="status">
                        {status}
                    </p>
                </form>
            </div>
        </section>
    );
}

export default ServiceForm;