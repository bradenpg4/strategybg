import "./service-card.css";

function ServiceCard({
    title,
    category,
    duration,
    audience,
    description,
    image,
    onViewDetails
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
            </div>
        </article>
    );
}

export default ServiceCard;