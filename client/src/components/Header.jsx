import { useEffect, useState, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { HiOutlineMenuAlt3, HiOutlineX } from 'react-icons/hi';
import {
    FiChevronLeft,
    FiChevronRight,
    FiUser,
    FiLogOut,
    FiGrid,
    FiSearch,
    FiGift
} from 'react-icons/fi';
import '../css/Header.css';
import SignInDialog from './SignInDialog';
import SignUpDialog from './SignUpDialog';
import { useAuth } from '../context/AuthContext';
import api from "../api/api";
import { toast } from "react-toastify";

function Header() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [allProducts, setAllProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [showSearchDropdown, setShowSearchDropdown] = useState(false);
    const searchRef = useRef(null);

    const [sliderImages, setSliderImages] = useState([]);
    const [sliderLoading, setSliderLoading] = useState(true);
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(true);

    const location = useLocation();
    const navigate = useNavigate();
    const [authDialog, setAuthDialog] = useState(null);
    const { user, logout, isAdmin } = useAuth();
    const [showLuckyDraw, setShowLuckyDraw] = useState(false);

    useEffect(() => {
        const fetchLuckyDrawStatus = async () => {
            try {
                const res = await api.get("/lucky-draw/settings");
                setShowLuckyDraw(Boolean(res.data?.showLuckyDrawPopup));
            } catch (error) {
                console.error("Lucky draw settings fetch error:", error);
                setShowLuckyDraw(false);
            }
        };
        fetchLuckyDrawStatus();
    }, [location.pathname]);

    const isHomePage = location.pathname === '/';

    const closeMenu = () => setMenuOpen(false);

    // Screen size track karne ke liye
    const [isMobileScreen, setIsMobileScreen] = useState(window.innerWidth <= 768);

    useEffect(() => {
        const handleResize = () => setIsMobileScreen(window.innerWidth <= 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleSearchChange = (e) => {
        const query = e.target.value;
        setSearchQuery(query);

        if (query.trim()) {
            const matches = allProducts.filter(product =>
                product.name.toLowerCase().includes(query.toLowerCase())
            );
            setFilteredProducts(matches);
            setShowSearchDropdown(true);
        } else {
            setShowSearchDropdown(false);
        }
    };

    const handleProductClick = (productId) => {
        setShowSearchDropdown(false);
        setSearchQuery('');
        navigate(`/products/${productId}`);
    };

    useEffect(() => {
        const fetchSliderImages = async () => {
            try {
                setSliderLoading(true);
                const response = await api.get("/slider-images");
                setSliderImages(Array.isArray(response.data) ? response.data : []);
            } catch (error) {
                console.error("Slider images fetch error:", error);
                setSliderImages([]);
            } finally {
                setSliderLoading(false);
            }
        };
        fetchSliderImages();
    }, []);


    const desktopImages = sliderImages.filter(img => !img.isMobile);
    const mobileImages = sliderImages.filter(img => img.isMobile);
    const maxSlides = Math.max(desktopImages.length, mobileImages.length);

    const filteredImages = sliderImages.filter(img =>
        isMobileScreen ? img.isMobile : !img.isMobile
    );

    const displaySlides = filteredImages.length
        ? filteredImages.map(img => img.imageUrl)
        : ["/slide_4.jpeg"];

    const renderSlides = displaySlides.length > 1 ? [...displaySlides, displaySlides[0]] : displaySlides;

    useEffect(() => {
        if (!isHomePage || displaySlides.length <= 1) return;

        const interval = setInterval(() => {
            setIsTransitioning(true);
            setCurrentSlide((prev) => prev + 1);
        }, 8000);

        return () => clearInterval(interval);
    }, [isHomePage, displaySlides.length]);

    // NAYA CODE: Jab cloned image (aakhri) par pohnch jaye toh chupke se 1st par snap karein
    useEffect(() => {
        if (currentSlide === displaySlides.length) {
            const timeout = setTimeout(() => {
                setIsTransitioning(false); // Transition/Animation band ki
                setCurrentSlide(0); // Foran pehli image par wapas le gaye (bina dikhaye)
            }, 800); // 800ms ka time (CSS transition 0.8s ke barabar)

            return () => clearTimeout(timeout);
        }
    }, [currentSlide, displaySlides.length]);

    const goNext = () => {
        if (displaySlides.length <= 1 || currentSlide >= displaySlides.length) return;
        setIsTransitioning(true);
        setCurrentSlide((prev) => prev + 1);
    };

    const goPrev = () => {
        if (displaySlides.length <= 1) return;

        if (currentSlide === 0) {
            setIsTransitioning(false);
            setCurrentSlide(displaySlides.length);
            setTimeout(() => {
                setIsTransitioning(true);
                setCurrentSlide(displaySlides.length - 1);
            }, 50);
        } else {
            setIsTransitioning(true);
            setCurrentSlide((prev) => prev - 1);
        }
    };

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await api.get("/products");
                setAllProducts(Array.isArray(res.data) ? res.data : []);

                const popularExists = Array.isArray(res.data) && res.data.some((product) => product.category === "popular");
                setHasPopularProducts(popularExists);
            } catch (error) {
                console.log(error);
            }
        };
        fetchProducts();
    }, []);
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (
                searchRef.current &&
                !searchRef.current.contains(e.target)
            ) {
                setSearchQuery('');
                setFilteredProducts([]);
                setShowSearchDropdown(false);
            }

            if (!e.target.closest('.user-dropdown-wrapper')) {
                setDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('touchstart', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, []);

    return (
        <header className={`main-header ${isHomePage ? 'home-header' : 'inner-header'}`}>

            <div className="header-top-bar">
                <div className="container top-bar-inner">
                    <div className="nav-left" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
                        <img src="/logo-store-2.png" alt="Logo" className="nav-logo" />
                        <span className="brand-name">Hakeem Ismail</span>
                    </div>

                    <div className="search-bar-container" ref={searchRef}>
                        <div className="header-search-form">
                            <input
                                type="text"
                                placeholder="Search for products..."
                                value={searchQuery}
                                onChange={handleSearchChange}
                                onFocus={() => {
                                    if (searchQuery.trim()) {
                                        setShowSearchDropdown(true);
                                    }
                                }}
                            />

                            <button
                                type="button"
                                className="search-submit-btn"
                                style={{ cursor: 'default', pointerEvents: 'none' }}
                            >
                                <FiSearch />
                            </button>
                        </div>

                        {/* Live Search Dropdown UI */}
                        {showSearchDropdown && (
                            <div className="search-dropdown">
                                {filteredProducts.length > 0 ? (
                                    filteredProducts.map((product) => (
                                        <div
                                            key={product._id}
                                            className="search-dropdown-item"
                                            onClick={() => handleProductClick(product._id)}
                                        >
                                            {product.name}
                                        </div>
                                    ))
                                ) : (
                                    <div className="search-dropdown-no-result">No product found</div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="nav-right">
                        {showLuckyDraw && (
                            <button
                                type="button"
                                className="nav-luckydraw-btn"
                                onClick={() => navigate('/lucky-draw')}
                            >
                                <FiGift /> <span>Enter Our Lucky Draw</span>
                            </button>
                        )}
                        <div className="desktop-auth-area">
                            {!user ? (
                                <button className="nav-signin-btn" onClick={() => setAuthDialog('signin')}>
                                    <FiUser style={{ marginRight: '6px' }} /> Sign In
                                </button>
                            ) : (
                                <div className="auth-buttons-wrapper">
                                    {isAdmin && (
                                        <button className="nav-action-btn" onClick={() => navigate('/admin')}>
                                            <FiGrid style={{ marginRight: '6px' }} /> Dashboard
                                        </button>
                                    )}
                                    <button className="nav-action-btn logout-btn" onClick={() => { logout(); navigate('/'); }}>
                                        <FiLogOut style={{ marginRight: '6px' }} /> Logout
                                    </button>
                                </div>
                            )}
                        </div>

                        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
                            {menuOpen ? <HiOutlineX /> : <HiOutlineMenuAlt3 />}
                        </button>
                    </div>
                </div>
            </div>

            <div className="header-nav-bar">
                <div className="container">
                    <nav className="desktop-nav">
                        <NavLink to="/" className="nav-link">Home</NavLink>
                        <NavLink to="/products" className="nav-link">Products</NavLink>
                        <NavLink to="/articles" className="nav-link">Articles</NavLink>
                        <NavLink to="/blogs" className="nav-link">Blogs</NavLink>
                        <NavLink to="/videos" className="nav-link">Videos</NavLink>
                        <NavLink to="/shorts" className="nav-link">Shorts</NavLink>
                        <NavLink to="/about" className="nav-link">About Us</NavLink>
                        <NavLink to="/contact" className="nav-link">Contact Us</NavLink>
                    </nav>
                </div>
            </div>

            {menuOpen && <div className="mobile-menu-overlay" onClick={closeMenu} />}
            <div className={`mobile-menu-dropdown ${menuOpen ? 'active' : ''}`}>
                {/* --- Ye naya close button yahan add karein --- */}
                <button className="mobile-menu-close-btn" onClick={closeMenu}>
                    <HiOutlineX />
                </button>
                {/* ------------------------------------------- */}
                <NavLink to="/" className="mobile-menu-item" onClick={closeMenu}>Home</NavLink>
                <NavLink to="/products" className="mobile-menu-item" onClick={closeMenu}>Products</NavLink>
                <NavLink to="/articles" className="mobile-menu-item" onClick={closeMenu}>Articles</NavLink>
                <NavLink to="/blogs" className="mobile-menu-item" onClick={closeMenu}>Blogs</NavLink>
                <NavLink to="/videos" className="mobile-menu-item" onClick={closeMenu}>Videos</NavLink>
                <NavLink to="/shorts" className="mobile-menu-item" onClick={closeMenu}>Shorts</NavLink>
                <NavLink to="/about" className="mobile-menu-item" onClick={closeMenu}>About Us</NavLink>
                <NavLink to="/contact" className="mobile-menu-item" onClick={closeMenu}>Contact Us</NavLink>
                <div className="mobile-menu-divider"></div>
                <div className="mobile-menu-auth">
                    {showLuckyDraw && (
                        <button
                            type="button"
                            className="mobile-menu-luckydraw"
                            onClick={() => { navigate('/lucky-draw'); closeMenu(); }}
                        >
                            <FiGift /> Enter Our Lucky Draw
                        </button>
                    )}
                    {!user ? (
                        <button className="mobile-menu-signin" onClick={() => { setAuthDialog("signin"); closeMenu(); }}>Sign In</button>
                    ) : (
                        <div className="mobile-auth-actions">
                            {isAdmin && (
                                <button className="mobile-menu-action" onClick={() => { navigate('/admin'); closeMenu(); }}>
                                    <FiGrid /> Dashboard
                                </button>
                            )}
                            <button className="mobile-menu-action logout" onClick={() => { logout(); navigate('/'); closeMenu(); }}>
                                <FiLogOut /> Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {isHomePage && (
                <div className="hero-slider-wrapper">
                    {displaySlides.length > 1 && (
                        <button type="button" className="slider-arrow slider-left" onClick={goPrev} aria-label="Previous slide">
                            <FiChevronLeft />
                        </button>
                    )}

                    <div className="hero-slider-frame">
                        {sliderLoading ? (
                            <div className="hero-slider-loading"><span /></div>
                        ) : (
                            <div
                                className="hero-slider-track"
                                style={{
                                    transform: `translateX(-${currentSlide * 100}%)`,
                                    transition: isTransitioning ? 'transform 0.8s cubic-bezier(0.25, 0.8, 0.25, 1)' : 'none'
                                }}
                            >
                                {renderSlides.map((slide, index) => (
                                    <div className="hero-slide" key={index}>
                                        <img src={slide} alt={`Homepage slider ${index + 1}`} className="hero-slide-image" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {displaySlides.length > 1 && (
                        <button type="button" className="slider-arrow slider-right" onClick={goNext} aria-label="Next slide">
                            <FiChevronRight />
                        </button>
                    )}

                    {displaySlides.length > 1 && (
                        <div className="hero-slider-dots">
                            {displaySlides.map((_, index) => (
                                <button
                                    type="button"
                                    key={index}
                                    className={currentSlide === index ? "active" : ""}
                                    onClick={() => setCurrentSlide(index)}
                                    aria-label={`Go to slide ${index + 1}`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}

            {authDialog === 'signin' && <SignInDialog onClose={() => setAuthDialog(null)} onSwitchToSignUp={() => setAuthDialog('signup')} />}
            {authDialog === 'signup' && <SignUpDialog onClose={() => setAuthDialog(null)} onSwitchToSignIn={() => setAuthDialog('signin')} />}
        </header>
    );
}

export default Header;