import "./service-card.css";

function ServiceCard({
    title,
    category,
    duration,
    audience,
    description,
    image,
    onViewDetails,
    onEdit,
    onDelete,
    busy
}) {
    return (
        <article className="service-card">
            <img src={image} alt={title} />

            <div className="service-card-content">
                <p className="eyebrow">{category}</p>
                <h3>{title}</h3>
                <p>{description}</p>

                <ul>
                    <li>
                        <strong>Duration:</strong> {duration}
                    </li>
                    <li>
                        <strong>For:</strong> {audience}
                    </li>
                </ul>

                <button
                    type="button"
                    className="service-details-button"
                    aria-label={`View details for ${title}`}
                    onClick={onViewDetails}
                >
                    View Details →
                </button>

                <div className="service-card-actions">
                    <button
                        type="button"
                        className="service-edit-button"
                        aria-label={`Edit ${title}`}
                        onClick={onEdit}
                        disabled={busy}
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        className="service-delete-button"
                        aria-label={`Delete ${title}`}
                        onClick={onDelete}
                        disabled={busy}
                    >
                        Delete
                    </button>
                </div>
            </div>
        </article>
    );
}

export default ServiceCard;