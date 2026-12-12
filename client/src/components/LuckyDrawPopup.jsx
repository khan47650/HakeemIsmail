import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { FiGift, FiX, FiArrowRight } from "react-icons/fi";
import api from "../api/api";
import "../css/LuckyDrawPopup.css";

function LuckyDrawPopup() {
    const navigate = useNavigate();
    const [settings, setSettings] = useState(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const alreadyEntered = localStorage.getItem("lucky_draw_entered") === "true";
        const closedInSession = sessionStorage.getItem("lucky_draw_popup_closed") === "true";

        if (alreadyEntered || closedInSession) return;

        const fetchSettings = async () => {
            try {
                const res = await api.get("/lucky-draw/settings");
                if (res.data && res.data.showLuckyDrawPopup === true) {
                    setSettings(res.data);
                    setVisible(true);
                }
            } catch (error) {
                console.error("Failed to fetch lucky draw settings:", error);
            }
        };

        fetchSettings();
    }, []);

    // Jab tak popup open ho, background page scroll lock rakhein
    useEffect(() => {
        if (visible) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [visible]);

    const handleClose = () => {
        setVisible(false);
        sessionStorage.setItem("lucky_draw_popup_closed", "true");
    };

    const handleEnterDraw = () => {
        setVisible(false);
        navigate("/lucky-draw");
    };

    if (!visible || !settings) return null;

    const hasUrdu = (text = "") => /[\u0600-\u06FF]/.test(text);

    const popupTitle = settings.popupTitle || "🎉 Lucky Draw Announcement!";
    const popupMessage =
        settings.popupMessage ||
        "Hum apne followers ko apne lucky draw mein shamil kar rahe hain aur unko special gifts denge! Agar aap bhi shamil hona chahte hain to neeche diye gaye button par click karke form fill karein.";
    const buttonText = settings.buttonText || "Enter Lucky Draw";

    const isTitleUrdu = hasUrdu(popupTitle);
    const isMessageUrdu = hasUrdu(popupMessage);
    const isButtonUrdu = hasUrdu(buttonText);

    return createPortal(
        <div className="ld-popup-overlay">
            <div
                className="ld-popup-card"
                role="dialog"
                aria-modal="true"
            >
                <button
                    type="button"
                    className="ld-popup-close"
                    onClick={handleClose}
                    aria-label="Close popup"
                >
                    <FiX />
                </button>

                <div className="ld-popup-icon-badge">
                    <FiGift />
                </div>

                <span className="ld-popup-tag">Hakeem Ismail Special Offer</span>

                <h2
                    className={`ld-popup-title ${isTitleUrdu ? "ld-urdu-title" : ""}`}
                    dir={isTitleUrdu ? "rtl" : "ltr"}
                >
                    {popupTitle}
                </h2>

                <p
                    className={`ld-popup-message ${isMessageUrdu ? "ld-urdu-message" : ""}`}
                    dir={isMessageUrdu ? "rtl" : "ltr"}
                >
                    {popupMessage}
                </p>

                <div className="ld-popup-actions">
                    <button
                        type="button"
                        className={`ld-popup-cta-btn ${isButtonUrdu ? "ld-urdu-btn" : ""}`}
                        dir={isButtonUrdu ? "rtl" : "ltr"}
                        onClick={handleEnterDraw}
                    >
                        <span>{buttonText}</span>
                        {!isButtonUrdu && <FiArrowRight />}
                    </button>

                    <button
                        type="button"
                        className="ld-popup-later-btn"
                        onClick={handleClose}
                    >
                        Next Time
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

export default LuckyDrawPopup;