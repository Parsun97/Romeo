
Action: file_editor create /app/frontend/src/App.js --file-text "import { useEffect, useState, createContext, useContext } from \"react\";
import \"@/App.css\";
import { BrowserRouter, Routes, Route, Link, useLocation } from \"react-router-dom\";
import axios from \"axios\";
import { motion, AnimatePresence } from \"framer-motion\";
import { Toaster, toast } from \"sonner\";
import { Menu, X, ShoppingCart, Phone, MapPin, Clock, Instagram, Facebook, ChevronDown, Star, Plus, Minus, Trash2, ChevronRight, Calendar, Users, Music, Utensils, Wine, PartyPopper } from \"lucide-react\";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Cart Context
const CartContext = createContext();

export const useCart = () => useContext(CartContext);

const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (item) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    toast.success(`${item.name} added to cart`);
  };

  const removeFromCart = (id) => {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCartItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => setCartItems([]);

  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// Navigation Component
const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { cartCount } = useCart();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener(\"scroll\", handleScroll);
    return () => window.removeEventListener(\"scroll\", handleScroll);
  }, []);

  const navLinks = [
    { path: \"/\", label: \"Home\" },
    { path: \"/about\", label: \"About\" },
    { path: \"/menu\", label: \"Menu\" },
    { path: \"/events\", label: \"Events\" },
    { path: \"/gallery\", label: \"Gallery\" },
    { path: \"/contact\", label: \"Contact\" },
  ];

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? \"glass py-4\" : \"py-6\"
        }`}
      >
        <div className=\"max-w-7xl mx-auto px-6 flex items-center justify-between\">
          <Link to=\"/\" className=\"flex items-center gap-3\">
            <span className=\"text-2xl font-bold gold-text font-accent\">Romeo Lane</span>
          </Link>

          {/* Desktop Navigation */}
          <div className=\"hidden lg:flex items-center gap-8\">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link ${location.pathname === link.path ? \"text-[#D4AF37]\" : \"\"}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className=\"flex items-center gap-4\">
            <Link to=\"/cart\" className=\"relative p-2\" data-testid=\"cart-button\">
              <ShoppingCart className=\"w-6 h-6 text-white\" />
              {cartCount > 0 && (
                <span className=\"cart-badge\">{cartCount}</span>
              )}
            </Link>
            <Link
              to=\"/reservation\"
              className=\"hidden md:inline-block btn-primary text-sm px-6 py-3\"
              data-testid=\"reserve-btn\"
            >
              Reserve Table
            </Link>
            <button
              className=\"lg:hidden p-2\"
              onClick={() => setMobileMenuOpen(true)}
              data-testid=\"mobile-menu-btn\"
            >
              <Menu className=\"w-6 h-6 text-white\" />
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className=\"fixed inset-0 bg-black/60 z-50\"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: \"100%\" }}
              animate={{ x: 0 }}
              exit={{ x: \"100%\" }}
              transition={{ type: \"tween\" }}
              className=\"mobile-menu open\"
            >
              <button
                className=\"absolute top-6 right-6\"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X className=\"w-6 h-6 text-white\" />
              </button>
              <div className=\"mt-16 flex flex-col gap-6\">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className=\"text-xl font-medium text-white hover:text-[#D4AF37] transition-colors\"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  to=\"/reservation\"
                  className=\"btn-primary text-center mt-4\"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Reserve Table
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

// WhatsApp Button
const WhatsAppButton = () => (
  <a
    href=\"https://wa.me/919109107900\"
    target=\"_blank\"
    rel=\"noopener noreferrer\"
    className=\"whatsapp-btn\"
    data-testid=\"whatsapp-btn\"
  >
    <svg viewBox=\"0 0 24 24\" className=\"w-8 h-8 text-white fill-current\">
      <path d=\"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z\" />
    </svg>
  </a>
);

// Footer Component
const Footer = () => (
  <footer className=\"bg-[#0a0a0a] border-t border-white/5 py-16\">
    <div className=\"max-w-7xl mx-auto px-6\">
      <div className=\"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12\">
        <div>
          <h3 className=\"text-2xl font-bold gold-text font-accent mb-4\">Romeo Lane</h3>
          <p className=\"text-gray-400 text-sm leading-relaxed\">
            Where Dining Meets Celebration. Experience premium dining and nightlife in the heart of Karnal.
          </p>
          <div className=\"flex gap-4 mt-6\">
            <a href=\"https://instagram.com\" target=\"_blank\" rel=\"noopener noreferrer\" className=\"w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors\" data-testid=\"instagram-link\">
              <Instagram className=\"w-5 h-5\" />
            </a>
            <a href=\"https://facebook.com\" target=\"_blank\" rel=\"noopener noreferrer\" className=\"w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors\" data-testid=\"facebook-link\">
              <Facebook className=\"w-5 h-5\" />
            </a>
          </div>
        </div>
        <div>
          <h4 className=\"font-bold text-white mb-4\">Quick Links</h4>
          <div className=\"flex flex-col gap-3\">
            <Link to=\"/menu\" className=\"footer-link text-sm\">Our Menu</Link>
            <Link to=\"/reservation\" className=\"footer-link text-sm\">Reserve Table</Link>
            <Link to=\"/events\" className=\"footer-link text-sm\">Events</Link>
            <Link to=\"/gallery\" className=\"footer-link text-sm\">Gallery</Link>
          </div>
        </div>
        <div>
          <h4 className=\"font-bold text-white mb-4\">Contact</h4>
          <div className=\"flex flex-col gap-3 text-sm text-gray-400\">
            <div className=\"flex items-start gap-3\">
              <MapPin className=\"w-4 h-4 mt-1 text-[#D4AF37]\" />
              <span>Namaste Chowk, Grand Trunk Rd, near Bypass, Vijay Nagar, Transport Nagar, Karnal, Haryana 132001</span>
            </div>
            <div className=\"flex items-center gap-3\">
              <Phone className=\"w-4 h-4 text-[#D4AF37]\" />
              <a href=\"tel:+919109107900\" className=\"hover:text-[#D4AF37] transition-colors\">+91 91091 07900</a>
            </div>
            <div className=\"flex items-center gap-3\">
              <Clock className=\"w-4 h-4 text-[#D4AF37]\" />
              <span>Open daily till 12 AM</span>
            </div>
          </div>
        </div>
        <div>
          <h4 className=\"font-bold text-white mb-4\">Opening Hours</h4>
          <div className=\"flex flex-col gap-2 text-sm text-gray-400\">
            <div className=\"flex justify-between\">
              <span>Mon - Thu</span>
              <span className=\"text-white\">12:00 PM - 12:00 AM</span>
            </div>
            <div className=\"flex justify-between\">
              <span>Fri - Sun</span>
              <span className=\"text-white\">12:00 PM - 1:00 AM</span>
            </div>
          </div>
        </div>
      </div>
      <div className=\"section-divider\" />
      <div className=\"text-center text-gray-500 text-sm\">
        <p>© {new Date().getFullYear()} Romeo Lane Karnal. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

// Home Page
const HomePage = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [events, setEvents] = useState([]);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Seed data first
        await axios.post(`${API}/seed`);
        
        const [menuRes, reviewsRes, eventsRes] = await Promise.all([
          axios.get(`${API}/menu`),
          axios.get(`${API}/reviews`),
          axios.get(`${API}/events`),
        ]);
        setMenuItems(menuRes.data.filter((item) => item.is_signature).slice(0, 4));
        setReviews(reviewsRes.data);
        setEvents(eventsRes.data.slice(0, 2));
      } catch (e) {
        console.error(\"Error fetching data:\", e);
      }
    };
    fetchData();
  }, []);

  return (
    <div data-testid=\"home-page\">
      {/* Hero Section */}
      <section className=\"hero-section\" data-testid=\"hero-section\">
        <div className=\"hero-bg\">
          <img
            src=\"https://images.unsplash.com/photo-1673512703111-c38c42a1f1a3?crop=entropy&cs=srgb&fm=jpg&q=85\"
            alt=\"Romeo Lane Lounge\"
          />
          <div className=\"hero-gradient\" />
        </div>
        <div className=\"relative z-10 max-w-7xl mx-auto px-6 py-32\">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className=\"max-w-2xl\"
          >
            <span className=\"text-[#B026FF] text-sm tracking-widest uppercase mb-4 block\">
              Premium Dining & Lounge
            </span>
            <h1 className=\"text-5xl md:text-7xl font-bold mb-6 leading-tight\">
              Where Dining Meets{\" \"}
              <span className=\"gold-text\">Celebration</span>
            </h1>
            <p className=\"text-gray-300 text-lg mb-8 leading-relaxed\">
              Experience the finest fusion of flavors, cocktails, and nightlife at Karnal's most exclusive lounge.
            </p>
            <div className=\"flex flex-wrap gap-4\">
              <Link to=\"/reservation\" className=\"btn-primary\" data-testid=\"hero-reserve-btn\">
                Reserve Your Table
              </Link>
              <Link to=\"/menu\" className=\"btn-outline\" data-testid=\"hero-menu-btn\">
                Explore Menu
              </Link>
              <Link to=\"/order\" className=\"btn-neon\" data-testid=\"hero-order-btn\">
                Order Online
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className=\"py-24 bg-[#0a0a0a]\">
        <div className=\"max-w-7xl mx-auto px-6\">
          <div className=\"grid grid-cols-1 md:grid-cols-3 gap-8\">
            {[
              { icon: Music, title: \"Live Music\", desc: \"DJ nights & live bands every weekend\" },
              { icon: Utensils, title: \"Fine Dining\", desc: \"Curated menu by expert chefs\" },
              { icon: Wine, title: \"Signature Cocktails\", desc: \"Exclusive blends & premium spirits\" },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className=\"text-center p-8 rounded-2xl border border-white/5 hover:border-[#D4AF37]/30 transition-colors\"
              >
                <feature.icon className=\"w-12 h-12 text-[#D4AF37] mx-auto mb-4\" />
                <h3 className=\"text-xl font-bold mb-2\">{feature.title}</h3>
                <p className=\"text-gray-400\">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Signature Dishes Section */}
      <section className=\"py-24\">
        <div className=\"max-w-7xl mx-auto px-6\">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className=\"text-center mb-16\"
          >
            <span className=\"text-[#B026FF] text-sm tracking-widest uppercase mb-4 block\">
              Chef's Selection
            </span>
            <h2 className=\"text-4xl md:text-5xl font-bold mb-4\">
              Signature <span className=\"gold-text\">Dishes</span>
            </h2>
            <p className=\"text-gray-400 max-w-2xl mx-auto\">
              Discover our most loved creations, crafted with passion and premium ingredients.
            </p>
          </motion.div>

          <div className=\"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6\">
            {menuItems.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className=\"menu-card\"
              >
                <div className=\"menu-card-image\">
                  <img src={item.image} alt={item.name} />
                  {item.is_signature && <span className=\"signature-badge\">Signature</span>}
                </div>
                <div className=\"p-5\">
                  <h3 className=\"font-bold text-lg mb-2\">{item.name}</h3>
                  <p className=\"text-gray-400 text-sm mb-3 line-clamp-2\">{item.description}</p>
                  <div className=\"flex items-center justify-between\">
                    <span className=\"price-tag text-xl\">₹{item.price}</span>
                    <button
                      onClick={() => addToCart(item)}
                      className=\"w-10 h-10 rounded-full bg-[#D4AF37] text-black flex items-center justify-center hover:bg-[#F2D06B] transition-colors\"
                      data-testid={`add-cart-${item.id}`}
                    >
                      <Plus className=\"w-5 h-5\" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className=\"text-center mt-12\">
            <Link to=\"/menu\" className=\"btn-outline inline-flex items-center gap-2\">
              View Full Menu <ChevronRight className=\"w-4 h-4\" />
            </Link>
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section className=\"py-24 bg-[#0a0a0a]\">
        <div className=\"max-w-7xl mx-auto px-6\">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className=\"flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4\"
          >
            <div>
              <span className=\"text-[#B026FF] text-sm tracking-widest uppercase mb-2 block\">
                Upcoming
              </span>
              <h2 className=\"text-4xl md:text-5xl font-bold\">
                Events & <span className=\"gold-text\">Experiences</span>
              </h2>
            </div>
            <Link to=\"/events\" className=\"btn-outline inline-flex items-center gap-2\">
              All Events <ChevronRight className=\"w-4 h-4\" />
            </Link>
          </motion.div>

          <div className=\"grid grid-cols-1 md:grid-cols-2 gap-8\">
            {events.map((event, idx) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className=\"event-card h-80\"
              >
                <div className=\"event-card-bg\">
                  <img src={event.image} alt={event.title} />
                </div>
                <div className=\"absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent\" />
                <div className=\"event-card-content h-full flex flex-col justify-end\">
                  <div className=\"flex items-center gap-2 text-[#D4AF37] text-sm mb-2\">
                    <Calendar className=\"w-4 h-4\" />
                    <span>{event.date}</span>
                    <span className=\"mx-2\">•</span>
                    <Clock className=\"w-4 h-4\" />
                    <span>{event.time}</span>
                  </div>
                  <h3 className=\"text-2xl font-bold mb-2\">{event.title}</h3>
                  <p className=\"text-gray-300 text-sm\">{event.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className=\"py-24\">
        <div className=\"max-w-7xl mx-auto px-6\">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className=\"text-center mb-16\"
          >
            <span className=\"text-[#B026FF] text-sm tracking-widest uppercase mb-4 block\">
              Testimonials
            </span>
            <h2 className=\"text-4xl md:text-5xl font-bold mb-4\">
              What Our <span className=\"gold-text\">Guests Say</span>
            </h2>
            <div className=\"flex items-center justify-center gap-2 mt-4\">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className={`w-6 h-6 ${star <= 4.5 ? \"text-[#D4AF37] fill-[#D4AF37]\" : \"text-gray-600\"}`} />
              ))}
              <span className=\"text-xl font-bold ml-2\">4.5</span>
              <span className=\"text-gray-400 ml-1\">/ 5</span>
            </div>
          </motion.div>

          <div className=\"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6\">
            {reviews.slice(0, 3).map((review, idx) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className=\"review-card\"
              >
                <div className=\"flex gap-1 mb-4\">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${star <= review.rating ? \"text-[#D4AF37] fill-[#D4AF37]\" : \"text-gray-600\"}`}
                    />
                  ))}
                </div>
                <p className=\"text-gray-300 mb-4 italic\">\"{review.comment}\"</p>
                <div className=\"flex items-center gap-3\">
                  <div className=\"w-10 h-10 rounded-full bg-[#D4AF37]/20 flex items-center justify-center text-[#D4AF37] font-bold\">
                    {review.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className=\"font-semibold\">{review.name}</h4>
                    <span className=\"text-gray-500 text-sm\">{review.date}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className=\"py-24 bg-[#0a0a0a] relative overflow-hidden\">
        <div className=\"absolute inset-0 opacity-20\">
          <img
            src=\"https://images.unsplash.com/photo-1662530892399-829c9fe01d52?w=1200\"
            alt=\"\"
            className=\"w-full h-full object-cover\"
          />
        </div>
        <div className=\"relative max-w-4xl mx-auto px-6 text-center\">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <PartyPopper className=\"w-16 h-16 text-[#D4AF37] mx-auto mb-6\" />
            <h2 className=\"text-4xl md:text-5xl font-bold mb-6\">
              Ready for an Unforgettable <span className=\"gold-text\">Night?</span>
            </h2>
            <p className=\"text-gray-300 text-lg mb-8 max-w-2xl mx-auto\">
              Book your table now and experience the perfect blend of exquisite cuisine, handcrafted cocktails, and vibrant nightlife.
            </p>
            <div className=\"flex flex-wrap justify-center gap-4\">
              <Link to=\"/reservation\" className=\"btn-primary\">
                Reserve Your Table
              </Link>
              <a href=\"tel:+919109107900\" className=\"btn-outline inline-flex items-center gap-2\">
                <Phone className=\"w-5 h-5\" /> Call Us
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

// About Page
const AboutPage = () => {
  return (
    <div className=\"pt-24\" data-testid=\"about-page\">
      {/* Hero */}
      <section className=\"py-24 relative overflow-hidden\">
        <div className=\"absolute inset-0 opacity-30\">
          <img
            src=\"https://images.unsplash.com/photo-1662530892399-829c9fe01d52?w=1200\"
            alt=\"\"
            className=\"w-full h-full object-cover\"
          />
        </div>
        <div className=\"absolute inset-0 bg-gradient-to-b from-[#050505] via-transparent to-[#050505]\" />
        <div className=\"relative max-w-7xl mx-auto px-6\">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className=\"max-w-3xl\"
          >
            <span className=\"text-[#B026FF] text-sm tracking-widest uppercase mb-4 block\">
              Our Story
            </span>
            <h1 className=\"text-5xl md:text-6xl font-bold mb-6\">
              About <span className=\"gold-text\">Romeo Lane</span>
            </h1>
            <p className=\"text-gray-300 text-lg leading-relaxed\">
              Born from a passion for exceptional dining and nightlife, Romeo Lane Karnal has become the city's premier destination for those who appreciate the finer things in life.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Story Section */}
      <section className=\"py-24 bg-[#0a0a0a]\">
        <div className=\"max-w-7xl mx-auto px-6\">
          <div className=\"grid grid-cols-1 lg:grid-cols-2 gap-16 items-center\">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <img
                src=\"https://images.unsplash.com/photo-1737314090686-e9783abd6c17?w=800\"
                alt=\"Romeo Lane Interior\"
                className=\"rounded-2xl\"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className=\"text-3xl md:text-4xl font-bold mb-6\">
                A New Era of <span className=\"gold-text\">Luxury Dining</span>
              </h2>
              <p className=\"text-gray-300 mb-6 leading-relaxed\">
                Nestled in the heart of Karnal, Romeo Lane represents a bold vision – to bring world-class dining and nightlife experiences to Haryana. Our space combines contemporary elegance with an electric atmosphere that transforms every visit into a celebration.
              </p>
              <p className=\"text-gray-300 mb-6 leading-relaxed\">
                From our meticulously curated menu featuring global cuisines to our handcrafted cocktails and vibrant DJ nights, every element is designed to create unforgettable memories.
              </p>
              <div className=\"grid grid-cols-3 gap-6 mt-8\">
                {[
                  { value: \"500+\", label: \"Happy Guests Daily\" },
                  { value: \"50+\", label: \"Signature Dishes\" },
                  { value: \"4.5★\", label: \"Average Rating\" },
                ].map((stat, idx) => (
                  <div key={idx} className=\"text-center\">
                    <div className=\"text-3xl font-bold gold-text\">{stat.value}</div>
                    <div className=\"text-gray-400 text-sm mt-1\">{stat.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Experience Section */}
      <section className=\"py-24\">
        <div className=\"max-w-7xl mx-auto px-6\">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className=\"text-center mb-16\"
          >
            <h2 className=\"text-4xl md:text-5xl font-bold mb-4\">
              The Romeo Lane <span className=\"gold-text\">Experience</span>
            </h2>
          </motion.div>

          <div className=\"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6\">
            {[
              { icon: Utensils, title: \"Culinary Excellence\", desc: \"Multi-cuisine menu crafted by expert chefs\" },
              { icon: Wine, title: \"Premium Bar\", desc: \"Curated spirits and signature cocktails\" },
              { icon: Music, title: \"Live Entertainment\", desc: \"DJ nights and live bands every weekend\" },
              { icon: Users, title: \"Private Events\", desc: \"Exclusive spaces for celebrations\" },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className=\"p-8 rounded-2xl border border-white/5 hover:border-[#D4AF37]/30 transition-colors text-center\"
              >
                <div className=\"w-16 h-16 rounded-full bg-[#D4AF37]/10 flex items-center justify-center mx-auto mb-4\">
                  <item.icon className=\"w-8 h-8 text-[#D4AF37]\" />
                </div>
                <h3 className=\"text-xl font-bold mb-2\">{item.title}</h3>
                <p className=\"text-gray-400\">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

// Menu Page
const MenuPage = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState(\"all\");
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  const categories = [
    { id: \"all\", label: \"All\" },
    { id: \"indian\", label: \"Indian\" },
    { id: \"continental\", label: \"Continental\" },
    { id: \"asian\", label: \"Asian\" },
    { id: \"italian\", label: \"Italian\" },
    { id: \"platters\", label: \"Platters\" },
    { id: \"cocktails\", label: \"Cocktails\" },
    { id: \"mocktails\", label: \"Mocktails\" },
  ];

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await axios.get(`${API}/menu`);
        setMenuItems(res.data);
      } catch (e) {
        console.error(\"Error fetching menu:\", e);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const filteredItems = activeCategory === \"all\"
    ? menuItems
    : menuItems.filter((item) => item.category === activeCategory);

  return (
    <div className=\"pt-24\" data-testid=\"menu-page\">
      <section className=\"py-16\">
        <div className=\"max-w-7xl mx-auto px-6\">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className=\"text-center mb-12\"
          >
            <span className=\"text-[#B026FF] text-sm tracking-widest uppercase mb-4 block\">
              Discover
            </span>
            <h1 className=\"text-5xl md:text-6xl font-bold mb-4\">
              Our <span className=\"gold-text\">Menu</span>
            </h1>
            <p className=\"text-gray-400 max-w-2xl mx-auto\">
              A culinary journey across continents, crafted with passion and premium ingredients.
            </p>
          </motion.div>

          {/* Category Filters */}
          <div className=\"flex flex-wrap justify-center gap-3 mb-12\" data-testid=\"menu-filters\">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`category-pill ${activeCategory === cat.id ? \"active\" : \"\"}`}
                data-testid={`filter-${cat.id}`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className=\"flex justify-center py-20\">
              <div className=\"spinner\" />
            </div>
          ) : (
            <motion.div
              layout
              className=\"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6\"
            >
              <AnimatePresence mode=\"popLayout\">
                {filteredItems.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className=\"menu-card\"
                  >
                    <div className=\"menu-card-image\">
                      <img src={item.image} alt={item.name} />
                      {item.is_signature && <span className=\"signature-badge\">Signature</span>}
                    </div>
                    <div className=\"p-5\">
                      <div className=\"flex items-start justify-between gap-2 mb-2\">
                        <h3 className=\"font-bold text-lg\">{item.name}</h3>
                        {item.is_vegetarian && (
                          <span className=\"veg-badge shrink-0\">Veg</span>
                        )}
                      </div>
                      <p className=\"text-gray-400 text-sm mb-4 line-clamp-2\">{item.description}</p>
                      <div className=\"flex items-center justify-between\">
                        <span className=\"price-tag text-xl\">₹{item.price}</span>
                        <button
                          onClick={() => addToCart(item)}
                          className=\"w-10 h-10 rounded-full bg-[#D4AF37] text-black flex items-center justify-center hover:bg-[#F2D06B] transition-colors\"
                          data-testid={`menu-add-${item.id}`}
                        >
                          <Plus className=\"w-5 h-5\" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
};

// Events Page
const EventsPage = () => {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await axios.get(`${API}/events`);
        setEvents(res.data);
      } catch (e) {
        console.error(\"Error fetching events:\", e);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className=\"pt-24\" data-testid=\"events-page\">
      <section className=\"py-16\">
        <div className=\"max-w-7xl mx-auto px-6\">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className=\"text-center mb-16\"
          >
            <span className=\"text-[#B026FF] text-sm tracking-widest uppercase mb-4 block\">
              What's Happening
            </span>
            <h1 className=\"text-5xl md:text-6xl font-bold mb-4\">
              Events & <span className=\"gold-text\">Experiences</span>
            </h1>
            <p className=\"text-gray-400 max-w-2xl mx-auto\">
              From electrifying DJ nights to soulful live music, there's always something special at Romeo Lane.
            </p>
          </motion.div>

          <div className=\"grid grid-cols-1 md:grid-cols-2 gap-8\">
            {events.map((event, idx) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className=\"event-card h-96\"
              >
                <div className=\"event-card-bg\">
                  <img src={event.image} alt={event.title} />
                </div>
                <div className=\"absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent\" />
                <div className=\"event-card-content h-full flex flex-col justify-end\">
                  <div className=\"flex items-center gap-2 text-[#D4AF37] text-sm mb-3\">
                    <Calendar className=\"w-4 h-4\" />
                    <span>{event.date}</span>
                    <span className=\"mx-2\">•</span>
                    <Clock className=\"w-4 h-4\" />
                    <span>{event.time}</span>
                  </div>
                  <h3 className=\"text-3xl font-bold mb-3\">{event.title}</h3>
                  <p className=\"text-gray-300 mb-4\">{event.description}</p>
                  <Link to=\"/reservation\" className=\"btn-primary w-fit\">
                    Book Now
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Private Events CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className=\"mt-24 p-12 rounded-3xl border border-white/5 text-center\"
          >
            <PartyPopper className=\"w-16 h-16 text-[#D4AF37] mx-auto mb-6\" />
            <h2 className=\"text-3xl md:text-4xl font-bold mb-4\">
              Host Your <span className=\"gold-text\">Private Event</span>
            </h2>
            <p className=\"text-gray-400 max-w-2xl mx-auto mb-8\">
              Planning a birthday, corporate event, or special celebration? Let us create a bespoke experience for you and your guests.
            </p>
            <Link to=\"/contact\" className=\"btn-primary\">
              Enquire Now
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

// Gallery Page
const GalleryPage = () => {
  const galleryImages = [
    { url: \"https://images.unsplash.com/photo-1673512703111-c38c42a1f1a3?w=800\", category: \"Ambiance\" },
    { url: \"https://images.unsplash.com/photo-1628497622763-36456bb4d56b?w=800\", category: \"Food\" },
    { url: \"https://images.unsplash.com/photo-1597241693839-07d7fb803af1?w=800\", category: \"Cocktails\" },
    { url: \"https://images.unsplash.com/photo-1662530892399-829c9fe01d52?w=800\", category: \"Interior\" },
    { url: \"https://images.unsplash.com/photo-1737314090686-e9783abd6c17?w=800\", category: \"Bar\" },
    { url: \"https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800\", category: \"Events\" },
    { url: \"https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800\", category: \"Cocktails\" },
    { url: \"https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800\", category: \"Food\" },
    { url: \"https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800\", category: \"Events\" },
  ];

  return (
    <div className=\"pt-24\" data-testid=\"gallery-page\">
      <section className=\"py-16\">
        <div className=\"max-w-7xl mx-auto px-6\">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className=\"text-center mb-16\"
          >
            <span className=\"text-[#B026FF] text-sm tracking-widest uppercase mb-4 block\">
              Visual Journey
            </span>
            <h1 className=\"text-5xl md:text-6xl font-bold mb-4\">
              Our <span className=\"gold-text\">Gallery</span>
            </h1>
            <p className=\"text-gray-400 max-w-2xl mx-auto\">
              Glimpses of unforgettable moments, exquisite dishes, and vibrant nights at Romeo Lane.
            </p>
          </motion.div>

          <div className=\"gallery-grid\">
            {galleryImages.map((img, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className=\"gallery-item\"
              >
                <img src={img.url} alt={img.category} />
                <div className=\"absolute bottom-4 left-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity\">
                  <span className=\"text-sm text-white bg-black/50 px-3 py-1 rounded-full\">
                    {img.category}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

// Contact Page
const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: \"\",
    email: \"\",
    phone: \"\",
    message: \"\",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/contact`, formData);
      toast.success(\"Message sent successfully! We'll get back to you soon.\");
      setFormData({ name: \"\", email: \"\", phone: \"\", message: \"\" });
    } catch (error) {
      toast.error(\"Failed to send message. Please try again.\");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className=\"pt-24\" data-testid=\"contact-page\">
      <section className=\"py-16\">
        <div className=\"max-w-7xl mx-auto px-6\">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className=\"text-center mb-16\"
          >
            <span className=\"text-[#B026FF] text-sm tracking-widest uppercase mb-4 block\">
              Get In Touch
            </span>
            <h1 className=\"text-5xl md:text-6xl font-bold mb-4\">
              Contact <span className=\"gold-text\">Us</span>
            </h1>
          </motion.div>

          <div className=\"grid grid-cols-1 lg:grid-cols-2 gap-16\">
            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className=\"text-2xl font-bold mb-8\">Visit Romeo Lane</h2>
              <div className=\"space-y-6\">
                <div className=\"flex items-start gap-4\">
                  <div className=\"w-12 h-12 rounded-full bg-[#D4AF37]/10 flex items-center justify-center shrink-0\">
                    <MapPin className=\"w-6 h-6 text-[#D4AF37]\" />
                  </div>
                  <div>
                    <h3 className=\"font-semibold mb-1\">Address</h3>
                    <p className=\"text-gray-400\">
                      Namaste Chowk, Grand Trunk Rd, near Bypass,<br />
                      Vijay Nagar, Transport Nagar,<br />
                      Karnal, Haryana 132001
                    </p>
                  </div>
                </div>
                <div className=\"flex items-start gap-4\">
                  <div className=\"w-12 h-12 rounded-full bg-[#D4AF37]/10 flex items-center justify-center shrink-0\">
                    <Phone className=\"w-6 h-6 text-[#D4AF37]\" />
                  </div>
                  <div>
                    <h3 className=\"font-semibold mb-1\">Phone</h3>
                    <a href=\"tel:+919109107900\" className=\"text-gray-400 hover:text-[#D4AF37] transition-colors\">
                      +91 91091 07900
                    </a>
                  </div>
                </div>
                <div className=\"flex items-start gap-4\">
                  <div className=\"w-12 h-12 rounded-full bg-[#D4AF37]/10 flex items-center justify-center shrink-0\">
                    <Clock className=\"w-6 h-6 text-[#D4AF37]\" />
                  </div>
                  <div>
                    <h3 className=\"font-semibold mb-1\">Opening Hours</h3>
                    <p className=\"text-gray-400\">Open Daily: 12:00 PM - 12:00 AM</p>
                    <p className=\"text-gray-400\">Weekends: 12:00 PM - 1:00 AM</p>
                  </div>
                </div>
              </div>

              {/* Map */}
              <div className=\"mt-8 rounded-2xl overflow-hidden h-64 bg-[#111]\">
                <a
                  href=\"https://www.google.com/maps/search/?api=1&query=Romeo+Lane+Karnal+Namaste+Chowk\"
                  target=\"_blank\"
                  rel=\"noopener noreferrer\"
                  className=\"w-full h-full flex flex-col items-center justify-center bg-[#111] hover:bg-[#1a1a1a] transition-colors\"
                  data-testid=\"map-link\"
                >
                  <MapPin className=\"w-12 h-12 text-[#D4AF37] mb-4\" />
                  <span className=\"text-white font-semibold\">View on Google Maps</span>
                  <span className=\"text-gray-400 text-sm mt-1\">Click to get directions</span>
                </a>
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className=\"p-8 rounded-2xl glass\">
                <h2 className=\"text-2xl font-bold mb-6\">Send us a Message</h2>
                <form onSubmit={handleSubmit} className=\"space-y-6\" data-testid=\"contact-form\">
                  <div className=\"form-group\">
                    <label>Name</label>
                    <input
                      type=\"text\"
                      required
                      className=\"input-field w-full\"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      data-testid=\"contact-name\"
                    />
                  </div>
                  <div className=\"form-group\">
                    <label>Email</label>
                    <input
                      type=\"email\"
                      required
                      className=\"input-field w-full\"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      data-testid=\"contact-email\"
                    />
                  </div>
                  <div className=\"form-group\">
                    <label>Phone</label>
                    <input
                      type=\"tel\"
                      required
                      className=\"input-field w-full\"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      data-testid=\"contact-phone\"
                    />
                  </div>
                  <div className=\"form-group\">
                    <label>Message</label>
                    <textarea
                      required
                      rows={4}
                      className=\"input-field w-full resize-none\"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      data-testid=\"contact-message\"
                    />
                  </div>
                  <button
                    type=\"submit\"
                    disabled={loading}
                    className=\"btn-primary w-full\"
                    data-testid=\"contact-submit\"
                  >
                    {loading ? \"Sending...\" : \"Send Message\"}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

// Reservation Page
const ReservationPage = () => {
  const [formData, setFormData] = useState({
    name: \"\",
    email: \"\",
    phone: \"\",
    date: \"\",
    time: \"\",
    guests: 2,
    special_requests: \"\",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/reservations`, formData);
      toast.success(\"Reservation submitted! We'll confirm your booking shortly.\");
      setFormData({
        name: \"\",
        email: \"\",
        phone: \"\",
        date: \"\",
        time: \"\",
        guests: 2,
        special_requests: \"\",
      });
    } catch (error) {
      toast.error(\"Failed to submit reservation. Please try again.\");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className=\"pt-24\" data-testid=\"reservation-page\">
      <section className=\"py-16\">
        <div className=\"max-w-4xl mx-auto px-6\">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className=\"text-center mb-12\"
          >
            <span className=\"text-[#B026FF] text-sm tracking-widest uppercase mb-4 block\">
              Book Your Experience
            </span>
            <h1 className=\"text-5xl md:text-6xl font-bold mb-4\">
              Reserve a <span className=\"gold-text\">Table</span>
            </h1>
            <p className=\"text-gray-400 max-w-xl mx-auto\">
              Secure your spot for an unforgettable evening of fine dining and celebration.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className=\"p-8 md:p-12 rounded-3xl glass\"
          >
            <form onSubmit={handleSubmit} className=\"space-y-6\" data-testid=\"reservation-form\">
              <div className=\"grid grid-cols-1 md:grid-cols-2 gap-6\">
                <div className=\"form-group\">
                  <label>Full Name</label>
                  <input
                    type=\"text\"
                    required
                    className=\"input-field w-full\"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    data-testid=\"reservation-name\"
                  />
                </div>
                <div className=\"form-group\">
                  <label>Email</label>
                  <input
                    type=\"email\"
                    required
                    className=\"input-field w-full\"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    data-testid=\"reservation-email\"
                  />
                </div>
              </div>

              <div className=\"form-group\">
                <label>Phone Number</label>
                <input
                  type=\"tel\"
                  required
                  className=\"input-field w-full\"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  data-testid=\"reservation-phone\"
                />
              </div>

              <div className=\"grid grid-cols-1 md:grid-cols-3 gap-6\">
                <div className=\"form-group\">
                  <label>Date</label>
                  <input
                    type=\"date\"
                    required
                    className=\"input-field w-full\"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    data-testid=\"reservation-date\"
                  />
                </div>
                <div className=\"form-group\">
                  <label>Time</label>
                  <select
                    required
                    className=\"input-field w-full\"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    data-testid=\"reservation-time\"
                  >
                    <option value=\"\">Select Time</option>
                    <option value=\"12:00\">12:00 PM</option>
                    <option value=\"13:00\">1:00 PM</option>
                    <option value=\"14:00\">2:00 PM</option>
                    <option value=\"18:00\">6:00 PM</option>
                    <option value=\"19:00\">7:00 PM</option>
                    <option value=\"20:00\">8:00 PM</option>
                    <option value=\"21:00\">9:00 PM</option>
                    <option value=\"22:00\">10:00 PM</option>
                  </select>
                </div>
                <div className=\"form-group\">
                  <label>Guests</label>
                  <div className=\"flex items-center gap-4\">
                    <button
                      type=\"button\"
                      onClick={() => setFormData({ ...formData, guests: Math.max(1, formData.guests - 1) })}
                      className=\"w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:border-[#D4AF37] transition-colors\"
                      data-testid=\"guests-minus\"
                    >
                      <Minus className=\"w-4 h-4\" />
                    </button>
                    <span className=\"text-xl font-bold w-8 text-center\">{formData.guests}</span>
                    <button
                      type=\"button\"
                      onClick={() => setFormData({ ...formData, guests: Math.min(20, formData.guests + 1) })}
                      className=\"w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:border-[#D4AF37] transition-colors\"
                      data-testid=\"guests-plus\"
                    >
                      <Plus className=\"w-4 h-4\" />
                    </button>
                  </div>
                </div>
              </div>

              <div className=\"form-group\">
                <label>Special Requests (Optional)</label>
                <textarea
                  rows={3}
                  className=\"input-field w-full resize-none\"
                  placeholder=\"Birthday celebration, dietary requirements, seating preference...\"
                  value={formData.special_requests}
                  onChange={(e) => setFormData({ ...formData, special_requests: e.target.value })}
                  data-testid=\"reservation-requests\"
                />
              </div>

              <button
                type=\"submit\"
                disabled={loading}
                className=\"btn-primary w-full text-lg py-4\"
                data-testid=\"reservation-submit\"
              >
                {loading ? \"Submitting...\" : \"Confirm Reservation\"}
              </button>

              <p className=\"text-center text-gray-500 text-sm\">
                Or book directly via{\" \"}
                <a
                  href=\"https://www.eazydiner.com\"
                  target=\"_blank\"
                  rel=\"noopener noreferrer\"
                  className=\"text-[#D4AF37] hover:underline\"
                >
                  EazyDiner
                </a>
              </p>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

// Cart Page
const CartPage = () => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const [orderForm, setOrderForm] = useState({
    customer_name: \"\",
    customer_email: \"\",
    customer_phone: \"\",
    address: \"\",
  });
  const [loading, setLoading] = useState(false);

  const handleOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      toast.error(\"Your cart is empty!\");
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API}/orders`, {
        ...orderForm,
        items: cartItems.map((item) => ({
          item_id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        total: cartTotal,
      });
      toast.success(\"Order placed successfully! We'll contact you shortly.\");
      clearCart();
      setOrderForm({
        customer_name: \"\",
        customer_email: \"\",
        customer_phone: \"\",
        address: \"\",
      });
    } catch (error) {
      toast.error(\"Failed to place order. Please try again.\");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className=\"pt-24\" data-testid=\"cart-page\">
      <section className=\"py-16\">
        <div className=\"max-w-6xl mx-auto px-6\">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className=\"text-center mb-12\"
          >
            <span className=\"text-[#B026FF] text-sm tracking-widest uppercase mb-4 block\">
              Your Selection
            </span>
            <h1 className=\"text-5xl md:text-6xl font-bold mb-4\">
              Order <span className=\"gold-text\">Online</span>
            </h1>
          </motion.div>

          {cartItems.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className=\"text-center py-20\"
            >
              <ShoppingCart className=\"w-20 h-20 text-gray-600 mx-auto mb-6\" />
              <h2 className=\"text-2xl font-bold mb-4\">Your cart is empty</h2>
              <p className=\"text-gray-400 mb-8\">Add some delicious items from our menu!</p>
              <Link to=\"/menu\" className=\"btn-primary\">
                Explore Menu
              </Link>
            </motion.div>
          ) : (
            <div className=\"grid grid-cols-1 lg:grid-cols-3 gap-8\">
              {/* Cart Items */}
              <div className=\"lg:col-span-2 space-y-4\">
                {cartItems.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    className=\"flex gap-4 p-4 rounded-xl bg-[#111] border border-white/5\"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className=\"w-24 h-24 rounded-lg object-cover\"
                    />
                    <div className=\"flex-1\">
                      <h3 className=\"font-bold\">{item.name}</h3>
                      <p className=\"text-[#D4AF37] font-semibold\">₹{item.price}</p>
                      <div className=\"flex items-center gap-3 mt-2\">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className=\"w-8 h-8 rounded-full border border-white/20 flex items-center justify-center hover:border-[#D4AF37] transition-colors\"
                          data-testid={`cart-minus-${item.id}`}
                        >
                          <Minus className=\"w-4 h-4\" />
                        </button>
                        <span className=\"font-bold\">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className=\"w-8 h-8 rounded-full border border-white/20 flex items-center justify-center hover:border-[#D4AF37] transition-colors\"
                          data-testid={`cart-plus-${item.id}`}
                        >
                          <Plus className=\"w-4 h-4\" />
                        </button>
                      </div>
                    </div>
                    <div className=\"flex flex-col items-end justify-between\">
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className=\"text-gray-500 hover:text-red-500 transition-colors\"
                        data-testid={`cart-remove-${item.id}`}
                      >
                        <Trash2 className=\"w-5 h-5\" />
                      </button>
                      <span className=\"font-bold text-lg\">₹{item.price * item.quantity}</span>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Order Form */}
              <div className=\"p-6 rounded-2xl glass h-fit\">
                <h2 className=\"text-xl font-bold mb-6\">Order Details</h2>
                <form onSubmit={handleOrder} className=\"space-y-4\" data-testid=\"order-form\">
                  <div className=\"form-group\">
                    <label>Name</label>
                    <input
                      type=\"text\"
                      required
                      className=\"input-field w-full\"
                      value={orderForm.customer_name}
                      onChange={(e) => setOrderForm({ ...orderForm, customer_name: e.target.value })}
                      data-testid=\"order-name\"
                    />
                  </div>
                  <div className=\"form-group\">
                    <label>Email</label>
                    <input
                      type=\"email\"
                      required
                      className=\"input-field w-full\"
                      value={orderForm.customer_email}
                      onChange={(e) => setOrderForm({ ...orderForm, customer_email: e.target.value })}
                      data-testid=\"order-email\"
                    />
                  </div>
                  <div className=\"form-group\">
                    <label>Phone</label>
                    <input
                      type=\"tel\"
                      required
                      className=\"input-field w-full\"
                      value={orderForm.customer_phone}
                      onChange={(e) => setOrderForm({ ...orderForm, customer_phone: e.target.value })}
                      data-testid=\"order-phone\"
                    />
                  </div>
                  <div className=\"form-group\">
                    <label>Delivery Address</label>
                    <textarea
                      required
                      rows={3}
                      className=\"input-field w-full resize-none\"
                      value={orderForm.address}
                      onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })}
                      data-testid=\"order-address\"
                    />
                  </div>

                  <div className=\"border-t border-white/10 pt-4 mt-4\">
                    <div className=\"flex justify-between text-lg mb-4\">
                      <span className=\"text-gray-400\">Subtotal</span>
                      <span className=\"font-bold\">₹{cartTotal}</span>
                    </div>
                    <div className=\"flex justify-between text-xl mb-6\">
                      <span className=\"font-bold\">Total</span>
                      <span className=\"font-bold gold-text\">₹{cartTotal}</span>
                    </div>
                  </div>

                  <button
                    type=\"submit\"
                    disabled={loading}
                    className=\"btn-primary w-full\"
                    data-testid=\"order-submit\"
                  >
                    {loading ? \"Placing Order...\" : \"Place Order\"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

// Order Page (alias for Cart)
const OrderPage = () => <CartPage />;

// Main App
function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <div className=\"min-h-screen bg-[#050505] text-white\">
          <div className=\"noise-overlay\" />
          <Navigation />
          <Toaster
            position=\"top-right\"
            toastOptions={{
              style: {
                background: \"#111\",
                border: \"1px solid rgba(255,255,255,0.1)\",
                color: \"#fff\",
              },
            }}
          />
          <Routes>
            <Route path=\"/\" element={<HomePage />} />
            <Route path=\"/about\" element={<AboutPage />} />
            <Route path=\"/menu\" element={<MenuPage />} />
            <Route path=\"/events\" element={<EventsPage />} />
            <Route path=\"/gallery\" element={<GalleryPage />} />
            <Route path=\"/contact\" element={<ContactPage />} />
            <Route path=\"/reservation\" element={<ReservationPage />} />
            <Route path=\"/cart\" element={<CartPage />} />
            <Route path=\"/order\" element={<OrderPage />} />
          </Routes>
          <Footer />
          <WhatsAppButton />
        </div>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
"
Observation: Overwrite successful: /app/frontend/src/App.js
