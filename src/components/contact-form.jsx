import { useRef, useState } from "react";
import Select from "react-select";
import toast from "react-hot-toast";
import "./contact-form.css";

const serviceOptions = [
    { value: "Strategic Planning", label: "Strategic Planning" },
    {
        value: "Organizational Improvement",
        label: "Organizational Improvement"
    },
    {
        value: "Leadership Development",
        label: "Leadership Development"
    },
    { value: "General Inquiry", label: "General Inquiry" }
];

// Part 10 libraries:
// React Select: searchable service dropdown.
// React Hot Toast: success and error notifications.
function ContactForm() {
    const [service, setService] = useState(null);
    const [sending, setSending] = useState(false);
    const [status, setStatus] = useState("");
    const inFlight = useRef(false);

    async function handleSubmit(event) {
        event.preventDefault();

        if (inFlight.current) return;

        if (!service) {
            setStatus("Please choose a service.");
            toast.error("Please choose a service.");
            return;
        }

        const form = event.currentTarget;
        const data = Object.fromEntries(new FormData(form));

        if (data.botcheck) return;
        delete data.botcheck;

        data.access_key = "25a817cc-675a-42a1-abfd-5470e1aeecc5";
        data.subject = "Strategy Bridge Group Website Inquiry";
        data.from_name = "Strategy Bridge Group";
        data.service = service.value;

        inFlight.current = true;
        setSending(true);
        setStatus("Sending your message…");

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);

        try {
            const response = await fetch(
                "https://api.web3forms.com/submit",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json"
                    },
                    body: JSON.stringify(data),
                    signal: controller.signal
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error("Submission failed");
            }

            setStatus("Thank you! Your message was sent.");
            toast.success("Your message was sent!");
            form.reset();
            setService(null);
        } catch {
            setStatus(
                "We could not confirm delivery. Please try again."
            );
            toast.error("Could not confirm delivery. Please try again.");
        } finally {
            clearTimeout(timeout);
            inFlight.current = false;
            setSending(false);
        }
    }

    return (
        <form
            className="contact-form"
            onSubmit={handleSubmit}
            aria-busy={sending}
        >
            <h3>Let’s Start a Conversation</h3>
            <p>Tell us how we can help your organization.</p>

            <fieldset disabled={sending}>
                <label htmlFor="contact-name">Name</label>
                <input
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    maxLength={120}
                    required
                />

                <label htmlFor="contact-email">Email</label>
                <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                />

                <label htmlFor="contact-organization">
                    Organization (optional)
                </label>
                <input
                    id="contact-organization"
                    name="organization"
                    autoComplete="organization"
                    maxLength={160}
                />

                <label htmlFor="contact-service">
                    How can we help?
                </label>
                <Select
                    inputId="contact-service"
                    instanceId="contact-service"
                    options={serviceOptions}
                    value={service}
                    onChange={setService}
                    isDisabled={sending}
                    className="service-select"
                    classNamePrefix="service-select"
                    placeholder="Choose a service…"
                    required
                />

                <label htmlFor="contact-message">Message</label>
                <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    maxLength={5000}
                    required
                />

                <input
                    className="bot-field"
                    type="checkbox"
                    name="botcheck"
                    tabIndex={-1}
                    aria-hidden="true"
                />

                <button
                    className="button gold-button"
                    type="submit"
                    disabled={sending}
                >
                    {sending ? "Sending…" : "Send Message"}
                </button>
            </fieldset>

            <p className="form-status" role="status">
                {status}
            </p>
        </form>
    );
}

export default ContactForm;