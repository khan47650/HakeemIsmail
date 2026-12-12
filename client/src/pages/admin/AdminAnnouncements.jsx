import { useEffect, useState } from "react";
import {
    FiGift,
    FiEdit2,
    FiTrash2,
    FiSearch,
    FiDownload,
    FiUsers,
    FiX,
    FiCheckCircle,
    FiEyeOff,
    FiAlertTriangle
} from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../../api/api";
import "../../css/AdminCategoryForm.css";
import "../../css/AdminAnnouncements.css";


function AdminAnnouncements() {
    const [settings, setSettings] = useState({
        showLuckyDrawPopup: false,
        popupTitle: "🎉 Lucky Draw Announcement!",
        popupMessage:
            "Hum apne followers ko apne lucky draw mein shamil kar rahe hain aur unko special gifts denge! Agar aap bhi shamil hona chahte hain to button par click karke form fill karein.",
        buttonText: "Enter Lucky Draw",
    });

    const [entries, setEntries] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [toggling, setToggling] = useState(false);

    // Modal state (AdminCategoryForm style)
    const [showModal, setShowModal] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        showLuckyDrawPopup: false,
        popupTitle: "",
        popupMessage: "",
        buttonText: "",
    });
    const [errors, setErrors] = useState({});

    // Delete / Clear All Confirmation Modal State
    const [confirmDialog, setConfirmDialog] = useState({
        isOpen: false,
        type: null, // "single" | "all"
        entryId: null,
        entryName: "",
    });
    const [isDeleting, setIsDeleting] = useState(false);

    const fetchAnnouncementData = async () => {
        try {
            setLoading(true);
            const [settingsRes, entriesRes] = await Promise.all([
                api.get("/lucky-draw/settings"),
                api.get("/lucky-draw/entries"),
            ]);

            if (settingsRes.data) {
                setSettings(settingsRes.data);
            }
            setEntries(entriesRes.data?.entries || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load lucky draw data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnnouncementData();
    }, []);

    // Quick Show/Hide Popup Toggle
    const handleTogglePopup = async () => {
        try {
            setToggling(true);
            const nextValue = !settings.showLuckyDrawPopup;
            const res = await api.put("/lucky-draw/settings", {
                showLuckyDrawPopup: nextValue,
            });

            setSettings(res.data.settings);
            toast.success(
                nextValue
                    ? "Lucky Draw Popup is ON!"
                    : "Lucky Draw Popup is OFF!"
            );
        } catch (error) {
            toast.error("Problem toggling popup visibility");
        } finally {
            setToggling(false);
        }
    };

    // Open Edit Modal (AdminCategoryForm design)
    const openEditModal = () => {
        setFormData({
            showLuckyDrawPopup: Boolean(settings.showLuckyDrawPopup),
            popupTitle: settings.popupTitle || "",
            popupMessage: settings.popupMessage || "",
            buttonText: settings.buttonText || "Enter Lucky Draw",
        });
        setErrors({});
        setShowModal(true);
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
        setErrors((prev) => ({ ...prev, [name]: "" }));
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.popupTitle.trim()) {
            newErrors.popupTitle = "Popup title is required";
        }
        if (!formData.popupMessage.trim()) {
            newErrors.popupMessage = "Announcement message is required";
        }
        if (!formData.buttonText.trim()) {
            newErrors.buttonText = "Button text is required";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSaveSettings = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        try {
            setIsSaving(true);
            const res = await api.put("/lucky-draw/settings", formData);
            setSettings(res.data.settings);
            setShowModal(false);
            toast.success("Announcement popup settings updated!");
        } catch (error) {
            toast.error(
                error?.response?.data?.message || "Failed to update announcement"
            );
        } finally {
            setIsSaving(false);
        }
    };

    // Open confirmation modal for single delete
    const openDeleteConfirm = (id, name) => {
        setConfirmDialog({
            isOpen: true,
            type: "single",
            entryId: id,
            entryName: name,
        });
    };

    // Open confirmation modal for clear all
    const openClearAllConfirm = () => {
        if (!entries.length) return;
        setConfirmDialog({
            isOpen: true,
            type: "all",
            entryId: null,
            entryName: "",
        });
    };

    const closeConfirmDialog = () => {
        if (isDeleting) return;
        setConfirmDialog({
            isOpen: false,
            type: null,
            entryId: null,
            entryName: "",
        });
    };

    // Execute Delete / Clear All after confirmation
    const handleConfirmDelete = async () => {
        try {
            setIsDeleting(true);

            if (confirmDialog.type === "single" && confirmDialog.entryId) {
                await api.delete(`/lucky-draw/entries/${confirmDialog.entryId}`);
                setEntries((prev) =>
                    prev.filter((item) => item._id !== confirmDialog.entryId)
                );
                toast.success("Entry deleted successfully!");
            } else if (confirmDialog.type === "all") {
                await api.delete("/lucky-draw/entries");
                setEntries([]);
                toast.success("All entries cleared!");
            }

            setConfirmDialog({
                isOpen: false,
                type: null,
                entryId: null,
                entryName: "",
            });
        } catch (error) {
            toast.error(
                confirmDialog.type === "all"
                    ? "Failed to clear entries"
                    : "Failed to delete entry"
            );
        } finally {
            setIsDeleting(false);
        }
    };

    // Clear all entries for a new lucky draw
    const handleClearAll = async () => {
        if (!entries.length) return;
        if (
            !window.confirm(
                "Are you sure you want to clear all entries? This action cannot be undone."
            )
        ) {
            return;
        }

        try {
            await api.delete("/lucky-draw/entries");
            setEntries([]);
            toast.success("All entries cleared!");
        } catch (error) {
            toast.error("Failed to clear entries");
        }
    };

    // Export entries to CSV
    const handleExportCSV = () => {
        if (!entries.length) {
            toast.info("Entries list is empty. No data to export.");
            return;
        }

        const headers = [
            "Sr No",
            "Name",
            "WhatsApp Number",
            "Email",
            "Address",
            "Product Name",
            "Date",
        ];
        const rows = entries.map((item, idx) => {
            const cleanAddress = (item.address || "")
                .replace(/\r?\n|\r/g, " ")
                .replace(/"/g, '""');

            return [
                idx + 1,
                `"${(item.name || "").replace(/"/g, '""')}"`,
                `"${(item.whatsapp || "").replace(/"/g, '""')}"`,
                `"${(item.email || "").replace(/"/g, '""')}"`,
                `"${cleanAddress}"`,
                `"${(item.productName || "").replace(/"/g, '""')}"`,
                `"${new Date(item.createdAt).toLocaleDateString("en-GB")}"`,
            ];
        });

        const csvString = [
            headers.join(","),
            ...rows.map((r) => r.join(",")),
        ].join("\r\n");

        const blob = new Blob(["\uFEFF" + csvString], {
            type: "text/csv;charset=utf-8;",
        });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.setAttribute(
            "download",
            `lucky-draw-participants-${new Date().toISOString().slice(0, 10)}.csv`
        );
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const filteredEntries = entries.filter((item) => {
        const q = searchQuery.toLowerCase().trim();
        if (!q) return true;
        return (
            item.name?.toLowerCase().includes(q) ||
            item.whatsapp?.toLowerCase().includes(q) ||
            item.email?.toLowerCase().includes(q) ||
            item.address?.toLowerCase().includes(q) ||
            item.productName?.toLowerCase().includes(q)
        );
    });

    if (loading) {
        return <div className="ann-loading">Loading Announcements...</div>;
    }

    return (
        <section className="ann-page">
            {/* TOP HEADER */}
            <div className="ann-top-bar">
                <div>
                    <h1 className="ann-heading">Lucky Draw Announcements</h1>
                    <p className="ann-subheading">
                        Home page popup control karein aur Lucky Draw participants ka data dekhein
                    </p>
                </div>

                <div className="ann-top-actions">
                    <button
                        type="button"
                        className="ann-edit-btn"
                        onClick={openEditModal}
                    >
                        <FiEdit2 /> Edit Popup Text
                    </button>
                </div>
            </div>

            {/* POPUP CONTROL CARD */}
            <div className="ann-control-card">
                <div className="ann-control-left">
                    <div className="ann-control-icon">
                        <FiGift />
                    </div>
                    <div>
                        <div className="ann-status-row">
                            <h3>Home Page Lucky Draw Popup</h3>
                            <span
                                className={`ann-status-badge ${settings.showLuckyDrawPopup ? "active" : "hidden"
                                    }`}
                            >
                                {settings.showLuckyDrawPopup ? (
                                    <>
                                        <FiCheckCircle /> Active (Visible on Home)
                                    </>
                                ) : (
                                    <>
                                        <FiEyeOff /> Hidden
                                    </>
                                )}
                            </span>
                        </div>
                        <p className="ann-preview-title">
                            <strong>Title:</strong> {settings.popupTitle}
                        </p>
                        <p className="ann-preview-msg">{settings.popupMessage}</p>
                    </div>
                </div>

                <div className="ann-control-right">
                    <label className="ann-switch-wrap">
                        <span className="ann-switch-label">
                            {settings.showLuckyDrawPopup ? "Popup ON" : "Popup OFF"}
                        </span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={settings.showLuckyDrawPopup}
                            disabled={toggling}
                            onClick={handleTogglePopup}
                            className={`ann-toggle-btn ${settings.showLuckyDrawPopup ? "on" : ""
                                }`}
                        >
                            <span className="ann-toggle-knob" />
                        </button>
                    </label>
                </div>
            </div>

            {/* PARTICIPANTS TABLE SECTION */}
            <div className="ann-table-card">
                <div className="ann-table-header">
                    <div className="ann-table-title-wrap">
                        <FiUsers />
                        <h2>Lucky Draw Participants</h2>
                        <span className="ann-count-badge">{entries.length}</span>
                    </div>

                    <div className="ann-table-tools">
                        <div className="ann-search-box">
                            <FiSearch />
                            <input
                                type="text"
                                placeholder="Search name, WhatsApp, email..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <button
                            type="button"
                            className="ann-export-btn"
                            onClick={handleExportCSV}
                        >
                            <FiDownload /> Export CSV
                        </button>

                        {entries.length > 0 && (
                            <button
                                type="button"
                                className="ann-clear-btn"
                                onClick={openClearAllConfirm}
                            >
                                <FiTrash2 /> Clear All
                            </button>
                        )}
                    </div>
                </div>

                {filteredEntries.length === 0 ? (
                    <div className="ann-empty">
                        {entries.length === 0
                            ? "Abhi tak kisi user ne Lucky Draw form fill nahi kiya."
                            : "Search ke mutabiq koi participant nahi mila."}
                    </div>
                ) : (
                    <div className="ann-table-responsive">
                        <table className="ann-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Name</th>
                                    <th>WhatsApp Number</th>
                                    <th>Email</th>
                                    <th>Address</th>
                                    <th>Product Name</th>
                                    <th>Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredEntries.map((item, index) => (
                                    <tr key={item._id}>
                                        <td>{index + 1}</td>
                                        <td className="ann-td-name">{item.name}</td>
                                        <td className="ann-td-phone">{item.whatsapp}</td>
                                        <td>{item.email}</td>
                                        <td className="ann-td-address">{item.address}</td>
                                        <td>{item.productName || "-"}</td>
                                        <td>
                                            {new Date(item.createdAt).toLocaleDateString("en-GB", {
                                                day: "2-digit",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </td>
                                        <td>
                                            <button
                                                type="button"
                                                className="ann-delete-icon-btn"
                                                title="Delete Entry"
                                                onClick={() => openDeleteConfirm(item._id, item.name)}
                                            >
                                                <FiTrash2 />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* EDIT POPUP MODAL (Matches AdminCategoryForm.jsx design) */}
            {showModal && (
                <div className="admin-form-overlay">
                    <div className="admin-form-modal">
                        <div className="admin-form-header">
                            <h2>Edit Lucky Draw Announcement</h2>
                            <button
                                type="button"
                                className="admin-form-close"
                                onClick={() => setShowModal(false)}
                                disabled={isSaving}
                            >
                                <FiX />
                            </button>
                        </div>

                        <form onSubmit={handleSaveSettings} className="admin-form">
                            <div className="admin-form-group">
                                <label>Popup Title *</label>
                                <input
                                    type="text"
                                    name="popupTitle"
                                    value={formData.popupTitle}
                                    onChange={handleChange}
                                    placeholder="Enter popup title"
                                    className={`admin-input ${errors.popupTitle ? "error" : ""}`}
                                    disabled={isSaving}
                                    required
                                />
                                {errors.popupTitle && (
                                    <span className="admin-error">{errors.popupTitle}</span>
                                )}
                            </div>

                            <div className="admin-form-group">
                                <label>Announcement Message (Roman Urdu) *</label>
                                <textarea
                                    name="popupMessage"
                                    value={formData.popupMessage}
                                    onChange={handleChange}
                                    placeholder="Enter announcement message"
                                    className={`admin-textarea ${errors.popupMessage ? "error" : ""
                                        }`}
                                    rows="4"
                                    disabled={isSaving}
                                    required
                                />
                                {errors.popupMessage && (
                                    <span className="admin-error">{errors.popupMessage}</span>
                                )}
                            </div>

                            <div className="admin-form-group">
                                <label>Button Text *</label>
                                <input
                                    type="text"
                                    name="buttonText"
                                    value={formData.buttonText}
                                    onChange={handleChange}
                                    placeholder="e.g. Enter Lucky Draw"
                                    className={`admin-input ${errors.buttonText ? "error" : ""}`}
                                    disabled={isSaving}
                                    required
                                />
                                {errors.buttonText && (
                                    <span className="admin-error">{errors.buttonText}</span>
                                )}
                            </div>

                            <div className="admin-form-group ann-modal-checkbox-row">
                                <label className="ann-checkbox-label">
                                    <input
                                        type="checkbox"
                                        name="showLuckyDrawPopup"
                                        checked={formData.showLuckyDrawPopup}
                                        onChange={handleChange}
                                        disabled={isSaving}
                                    />
                                    <span>Show Lucky Draw Popup on Home Page</span>
                                </label>
                            </div>

                            <div className="admin-form-actions">
                                <button
                                    type="button"
                                    className="admin-btn-secondary"
                                    onClick={() => setShowModal(false)}
                                    disabled={isSaving}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="admin-btn-primary"
                                    disabled={isSaving}
                                >
                                    {isSaving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DELETE / CLEAR ALL CONFIRMATION DIALOG */}
            {confirmDialog.isOpen && (
                <div className="admin-form-overlay" onClick={closeConfirmDialog}>
                    <div
                        className="admin-form-modal ann-confirm-modal"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="admin-form-header">
                            <h2>
                                {confirmDialog.type === "all"
                                    ? "Clear All Entries"
                                    : "Delete Participant"}
                            </h2>
                            <button
                                type="button"
                                className="admin-form-close"
                                onClick={closeConfirmDialog}
                                disabled={isDeleting}
                            >
                                <FiX />
                            </button>
                        </div>

                        <div className="ann-confirm-body">
                            <div className="ann-confirm-icon">
                                <FiAlertTriangle />
                            </div>

                            {confirmDialog.type === "all" ? (
                                <>
                                    <h3>Are you sure?</h3>
                                    <p>
                                        This will permanently delete the data of all <strong>{entries.length} participants</strong>. This action cannot be undone.
                                    </p>
                                </>
                            ) : (
                                <>
                                    <h3>Are you sure?</h3>
                                    <p>
                                        This will permanently delete the entry for <strong>"{confirmDialog.entryName}"</strong>. This action cannot be undone.
                                    </p>
                                </>
                            )}

                            <div className="admin-form-actions ann-confirm-actions">
                                <button
                                    type="button"
                                    className="admin-btn-secondary"
                                    onClick={closeConfirmDialog}
                                    disabled={isDeleting}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="ann-danger-btn"
                                    onClick={handleConfirmDelete}
                                    disabled={isDeleting}
                                >
                                    <FiTrash2 />
                                    {isDeleting
                                        ? "Deleting..."
                                        : confirmDialog.type === "all"
                                            ? "Yes, Clear All"
                                            : "Yes, Delete"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default AdminAnnouncements;