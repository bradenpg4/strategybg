import { useEffect, useRef } from "react";
import { API_BASE } from "../api";
import "./service-details.css";

function ServiceDetails({ service, onClose }) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (service && !dialog.open) {
            dialog.showModal();
        } else if (!service && dialog.open) {
            dialog.close();
        }
    }, [service]);

    return (
        <dialog
            ref={dialogRef}
            className="service-details"
            aria-labelledby="service-details-title"
            onClose={onClose}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
        >
            {service && (
                <>
                    <div className="service-details-toolbar">
                        <span>Service Overview</span>

                        <button type="button" onClick={onClose}>
                            Close ×
                        </button>
                    </div>

                    <img
                        className="service-details-image"
                        src={`${API_BASE}/${service.image}`}
                        alt={service.title}
                    />

                    <div className="service-details-body">
                        <p className="eyebrow">
                            {service.category}
                        </p>

                        <h2 id="service-details-title">
                            {service.title}
                        </h2>

                        <p>{service.description}</p>

                        <dl>
                            <div>
                                <dt>Timeline</dt>
                                <dd>{service.duration}</dd>
                            </div>

                            <div>
                                <dt>Best For</dt>
                                <dd>{service.audience}</dd>
                            </div>
                        </dl>

                        <a
                            className="button gold-button"
                            href="#/contacts"
                            onClick={onClose}
                        >
                            Discuss This Service
                        </a>
                    </div>
                </>
            )}
        </dialog>
    );
}

export default ServiceDetails;