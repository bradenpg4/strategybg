import { useEffect, useRef, useState } from "react";
import { API_BASE } from "../api";
import {
    serviceSchema,
    categories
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
    }
];

function validatePicture(file) {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        return "Please select a JPG, PNG, or WebP picture.";
    }

    if (file.size === 0) {
        return "The selected picture is empty.";
    }

    if (file.size > 5 * 1024 * 1024) {
        return "Pictures must be 5 MB or smaller.";
    }

    return "";
}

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
    const [picture, setPicture] = useState(null);
    const [preview, setPreview] = useState("");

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

    useEffect(() => {
        if (!picture || validatePicture(picture)) {
            setPreview(
                service?.image
                    ? `${API_BASE}/${service.image}`
                    : ""
            );
            return;
        }

        const imageUrl = URL.createObjectURL(picture);
        setPreview(imageUrl);

        return () => {
            URL.revokeObjectURL(imageUrl);
        };
    }, [picture, service]);

    function handlePictureChange(event) {
        const file = event.target.files[0] || null;
        setPicture(file);

        setErrors((current) => ({
            ...current,
            image: file ? validatePicture(file) : ""
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (inFlight.current || busy) return;

        const form = event.currentTarget;
        const rawData = new FormData(form);

        // Validate only the five text fields with Joi.
        const textData = Object.fromEntries(
            fields.map((field) => [
                field.name,
                rawData.get(field.name)
            ])
        );

        const { error, value } = serviceSchema.validate(textData, {
            abortEarly: false
        });

        const fieldErrors = error
            ? Object.fromEntries(
                error.details.map((detail) => [
                    detail.path[0] || "form",
                    detail.message
                ])
            )
            : {};

        if (!isEditing && !picture) {
            fieldErrors.image = "Please select a service picture.";
        }

        if (picture) {
            const pictureError = validatePicture(picture);

            if (pictureError) {
                fieldErrors.image = pictureError;
            }
        }

        if (Object.keys(fieldErrors).length > 0) {
            setErrors(fieldErrors);
            setStatus("Please correct the highlighted fields.");
            return;
        }

        // Send validated text and the actual picture file.
        const uploadData = new FormData();

        Object.entries(value).forEach(([name, text]) => {
            uploadData.append(name, text);
        });

        if (picture) {
            uploadData.append("image", picture);
        }

        setErrors({});
        setStatus(
            isEditing ? "Saving changes…" : "Adding service…"
        );
        inFlight.current = true;

        try {
            const result = await onSave(uploadData);

            if (!result.success) {
                setErrors(result.errors || {});
                setStatus(
                    result.message || "The service could not be saved."
                );
                return;
            }

            if (!isEditing) {
                form.reset();
                setPicture(null);
                setStatus("Service added successfully.");
            }
        } catch {
            setStatus(
                "Could not confirm the changes. Please check the list."
            );
        } finally {
            inFlight.current = false;
        }
    }

    return (
        <section className="service-form-section">
            <div className="content">
                <div className="service-form-heading">
                    <p className="eyebrow">
                        {isEditing
                            ? "Refine Our Offerings"
                            : "Build Our Offerings"}
                    </p>

                    <h2>
                        {isEditing ? "Edit Service" : "Add a Service"}
                    </h2>

                    <p>
                        {isEditing
                            ? "Update the details and optionally replace the picture."
                            : "Add service details and upload a picture."}
                    </p>
                </div>

                <form
                    ref={formRef}
                    className="service-form"
                    onSubmit={handleSubmit}
                    encType="multipart/form-data"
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
                                    initialValue={
                                        service?.[field.name] ?? ""
                                    }
                                    error={errors[field.name]}
                                />
                            ))}

                            <div className="service-field field-image">
                                <label htmlFor="service-image">
                                    {isEditing
                                        ? "Replace Picture (optional)"
                                        : "Service Picture"}
                                </label>

                                <input
                                    id="service-image"
                                    name="image"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    required={!isEditing}
                                    onChange={handlePictureChange}
                                    aria-invalid={Boolean(errors.image)}
                                    aria-describedby={
                                        errors.image
                                            ? "picture-help error-image"
                                            : "picture-help"
                                    }
                                />

                                <p
                                    className="picture-help"
                                    id="picture-help"
                                >
                                    JPG, PNG, or WebP. Maximum 5 MB.
                                    {isEditing &&
                                        " Leave blank to keep the current picture."}
                                </p>

                                {errors.image && (
                                    <p
                                        className="field-error"
                                        id="error-image"
                                    >
                                        {errors.image}
                                    </p>
                                )}

                                {preview && (
                                    <img
                                        className="service-picture-preview"
                                        src={preview}
                                        alt="Service picture preview"
                                    />
                                )}
                            </div>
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

                    <p
                        className="service-form-status"
                        role="status"
                    >
                        {status}
                    </p>
                </form>
            </div>
        </section>
    );
}

export default ServiceForm;