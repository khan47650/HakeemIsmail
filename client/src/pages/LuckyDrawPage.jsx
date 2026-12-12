import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    FiGift,
    FiUser,
    FiMapPin,
    FiPackage,
    FiPhone,
    FiMail,
    FiCheckCircle,
    FiX,
    FiArrowLeft,
} from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../api/api";
import SEO from "../components/SEO";
import "../css/LuckyDrawPage.css";

function LuckyDrawPage() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        address: "",
        productName: "",
        whatsapp: "",
        email: "",
    });

    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [alreadySubmitted, setAlreadySubmitted] = useState(false);
    const [showThankYouModal, setShowThankYouModal] = useState(false);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (localStorage.getItem("lucky_draw_entered") === "true") {
            setAlreadySubmitted(true);
        }
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: "" }));
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = "Name is required!.";
        }

        if (!formData.address.trim()) {
            newErrors.address = "Address is required!";
        }

        if (!formData.productName.trim()) {
            newErrors.productName = "Product name is required!";
        }

        const phoneDigits = formData.whatsapp.replace(/\D/g, "");
        if (!formData.whatsapp.trim()) {
            newErrors.whatsapp = "WhatsApp number is required!";
        } else if (phoneDigits.length < 10) {
            newErrors.whatsapp = "Please enter a valid WhatsApp number (e.g. 03001234567).";
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email.trim()) {
            newErrors.email = "Email address is required!";
        } else if (!emailRegex.test(formData.email.trim())) {
            newErrors.email = "Please enter a valid email address.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (alreadySubmitted) {
            toast.info("You have already submitted the Lucky Draw form!");
            return;
        }

        if (!validate()) {
            toast.error("Please fill in all required fields.");
            return;
        }

        try {
            setSubmitting(true);
            await api.post("/lucky-draw/entries", formData);

            localStorage.setItem("lucky_draw_entered", "true");
            setAlreadySubmitted(true);
            setShowThankYouModal(true);
        } catch (error) {
            const resData = error?.response?.data;
            if (error?.response?.status === 409 || resData?.alreadyEntered) {
                localStorage.setItem("lucky_draw_entered", "true");
                setAlreadySubmitted(true);
                toast.warning(
                    resData?.message ||
                    "You have already submitted the Lucky Draw form.!"
                );
            } else {
                toast.error(
                    resData?.message || "There was an error submitting the form. Please try again."
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    // Thank you popup close hone par seedha Home page par wapas jayein
    const handleCloseThankYou = () => {
        setShowThankYouModal(false);
        navigate("/");
    };

    return (
        <main className="ld-form-page">
            <SEO
                title="Enter Lucky Draw | Hakeem Ismail"
                description="Join our Lucky Draw and stand a chance to win special gifts from Hakeem Ismail! Fill out the form to participate."
                canonical="/lucky-draw"
            />

            <div className="container">
                <button
                    type="button"
                    className="ld-back-btn"
                    onClick={() => navigate("/")}
                >
                    <FiArrowLeft /> Back to Home
                </button>

                <div className="ld-form-wrapper">
                    <div className="ld-form-header">
                        <div className="ld-form-badge-icon">
                            <FiGift />
                        </div>
                        <h1>Hakeem Ismail Lucky Draw</h1>
                        <p>
                            We are inviting our followers to participate in our Lucky Draw and win special gifts! Fill out the form below to enter.
                        </p>
                    </div>

                    {alreadySubmitted && !showThankYouModal ? (
                        <div className="ld-already-box">
                            <FiCheckCircle className="ld-already-icon" />
                            <h2>You Have Already Submitted!</h2>
                            <p>
                                Your entry has already been submitted to our Lucky Draw.
                                Each user can only submit the form once.
                            </p>
                            <button
                                type="button"
                                className="ld-submit-btn"
                                onClick={() => navigate("/")}
                            >
                                Back to Home Page
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="ld-form" noValidate>
                            {/* Name */}
                            <div className="ld-field-group">
                                <label htmlFor="ld-name">
                                    <FiUser /> Full Name *
                                </label>
                                <input
                                    id="ld-name"
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    className={`ld-input ${errors.name ? "error" : ""}`}
                                    required
                                />
                                {errors.name && (
                                    <span className="ld-error-text">{errors.name}</span>
                                )}
                            </div>

                            {/* WhatsApp Number */}
                            <div className="ld-field-group">
                                <label htmlFor="ld-whatsapp">
                                    <FiPhone /> WhatsApp Number *
                                </label>
                                <input
                                    id="ld-whatsapp"
                                    type="tel"
                                    name="whatsapp"
                                    value={formData.whatsapp}
                                    onChange={handleChange}
                                    placeholder="0300 1234567"
                                    className={`ld-input ${errors.whatsapp ? "error" : ""}`}
                                    required
                                />
                                {errors.whatsapp && (
                                    <span className="ld-error-text">{errors.whatsapp}</span>
                                )}
                            </div>

                            {/* Email */}
                            <div className="ld-field-group">
                                <label htmlFor="ld-email">
                                    <FiMail /> Email Address *
                                </label>
                                <input
                                    id="ld-email"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="example@gmail.com"
                                    className={`ld-input ${errors.email ? "error" : ""}`}
                                    required
                                />
                                {errors.email && (
                                    <span className="ld-error-text">{errors.email}</span>
                                )}
                            </div>

                            {/* Address */}
                            <div className="ld-field-group">
                                <label htmlFor="ld-address">
                                    <FiMapPin /> Complete Address *
                                </label>
                                <input
                                    id="ld-address"
                                    type="text"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter your complete address"
                                    className={`ld-input ${errors.address ? "error" : ""}`}
                                    required
                                />
                                {errors.address && (
                                    <span className="ld-error-text">{errors.address}</span>
                                )}
                            </div>

                            {/* Product Name */}
                            <div className="ld-field-group">
                                <label htmlFor="ld-productName">
                                    <FiPackage /> Product Name *
                                </label>
                                <input
                                    id="ld-productName"
                                    type="text"
                                    name="productName"
                                    value={formData.productName}
                                    onChange={handleChange}
                                    placeholder="Enter the product name"
                                    className={`ld-input ${errors.productName ? "error" : ""}`}
                                    required
                                />
                                {errors.productName && (
                                    <span className="ld-error-text">{errors.productName}</span>
                                )}
                            </div>

                            <button
                                type="submit"
                                className="ld-submit-btn"
                                disabled={submitting}
                            >
                                {submitting ? "Submitting..." : "Submit Form"}
                            </button>
                        </form>
                    )}
                </div>
            </div>

            {/* THANK YOU & CONFIRMATION POPUP */}
            {showThankYouModal && (
                <div className="ld-thanks-overlay" onClick={handleCloseThankYou}>
                    <div
                        className="ld-thanks-modal"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                    >
                        <button
                            type="button"
                            className="ld-thanks-close"
                            onClick={handleCloseThankYou}
                            aria-label="Close confirmation"
                        >
                            <FiX />
                        </button>

                        <div className="ld-thanks-check">
                            <FiCheckCircle />
                        </div>

                        <h2>Thank You! Entry Confirmed 🎉</h2>
                        <p>
                            Your entry has already been submitted to our Lucky Draw.
                            We appreciate your participation and wish you the best of luck! We will contact you once the winner is announced, so stay tuned!
                        </p>

                        <button
                            type="button"
                            className="ld-thanks-ok-btn"
                            onClick={handleCloseThankYou}
                        >
                            Back to Home
                        </button>
                    </div>
                </div>
            )}
        </main>
    );
}

export default LuckyDrawPage;