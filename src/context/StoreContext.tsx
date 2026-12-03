/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Product,
  Order,
  BespokeEnquiry,
  Category,
  JournalArticle,
  SiteContent,
} from '@/data/db-schema';
import {
  SEED_PRODUCTS,
  SEED_CATEGORIES,
  SEED_ARTICLES,
} from '@/data/db-seed';
import { authClient } from '@/lib/auth/client';

export interface CartLineItem {
  id: string;
  product: Product;
  quantity: number;
  selectedColorName: string;
  selectedColorHex: string;
  selectedSize: string;
}

export interface UserAddress {
  id: string;
  label: string;
  address: string;
  city: string;
  digitalAddress?: string;
  latitude?: number;
  longitude?: number;
  googleMapsUrl?: string;
  appleMapsUrl?: string;
  isDefault: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  isLoggedIn: boolean;
  avatarId?: string;
  addresses: UserAddress[];
  loyaltyPoints: number;
  tier: 'Patron' | 'Vanguard' | 'Ambassador';
}

export interface PromoCode {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minSpendGhc?: number;
  description: string;
  isActive: boolean;
}

export const DEFAULT_PROMO_CODES: PromoCode[] = [
  {
    id: 'promo-1',
    code: 'WELCOME10',
    type: 'percentage',
    value: 10,
    minSpendGhc: 0,
    description: '10% Welcome privilege for new patrons',
    isActive: true,
  },
  {
    id: 'promo-2',
    code: 'VIPGHANA',
    type: 'percentage',
    value: 15,
    minSpendGhc: 5000,
    description: '15% VIP Patron Privilege on orders over GH₵ 5,000',
    isActive: true,
  },
  {
    id: 'promo-3',
    code: 'ACCRA50',
    type: 'fixed',
    value: 50,
    minSpendGhc: 500,
    description: 'GH₵ 50 instant courier credit',
    isActive: true,
  },
  {
    id: 'promo-4',
    code: 'TIMEFITS',
    type: 'percentage',
    value: 20,
    minSpendGhc: 8000,
    description: '20% Couture Launch Celebration on luxury silhouettes',
    isActive: true,
  },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  announcementBarText:
    'T.I.M.E FITS · TAILORED PERFECTION, TIMELESS STYLE · ACCRA ATELIER · EXPRESS SAME-DAY DELIVERY IN ACCRA METRO',
  // Hero single photo & narrative (Canonical luxury showpiece)
  heroCampaignBadge: 'SUMMER 2026 CAMPAIGN',
  heroHeadlinePrefix: 'Sculpting Ancestral Ghanaian Splendor into Minimalist',
  heroHeadlineAccent: 'Couture',
  heroHeadlineSuffix: '.',
  heroSubtitle:
    'Designed by Tracey Kuukua Yeboah-Quansah in Accra. Hand-loomed Bonwire silks, architectural velvet tailoring, and zero-waste bespoke silhouettes.',
  heroImageUrl:
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1800&q=85',
  heroPrimaryCta: 'Shop Now',
  heroSecondaryCta: 'Our Story',
  heroPrimaryView: 'shop',
  heroSecondaryView: 'our-story',

  // Backwards compatibility fields
  hero2CampaignBadge: 'T.I.M.E FITS · COUTURE ATELIER',
  hero2HeadlinePrefix: 'Ancestral Craft,',
  hero2HeadlineAccent: 'Contemporary',
  hero2HeadlineSuffix: ' Soul.',
  hero2Subtitle:
    'From the looms of Bonwire to the runways of Accra — each piece carries generations of mastery, reimagined for today.',
  hero2ImageUrl:
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1800&q=85',
  hero2PrimaryCta: 'Explore Collections',
  hero2SecondaryCta: 'View Lookbook',
  hero2PrimaryView: 'collections',
  hero2SecondaryView: 'collections',

  heroSlideDuration: 5,
  heroAutoplay: false,
  heroTransitionEffect: 'instant',

  // Just Landed Banner
  bannerVisible: true,
  bannerBadge: 'TAILORED PERFECTION · TIMELESS STYLE',
  bannerHeadline: 'Meaning Woven Into Every Thread',
  bannerSubtitle:
    'Enjoy complimentary express delivery across Greater Accra with bespoke garment packaging and fitting consultation.',
  bannerDiscountText: 'We don’t design for seasons; we design for lifetimes.',
};

interface StoreContextType {
  products: Product[];
  categories: Category[];
  articles: JournalArticle[];
  siteContent: SiteContent;
  cart: CartLineItem[];
  wishlist: string[];
  orders: Order[];
  enquiries: BespokeEnquiry[];
  user: UserAccount;
  activeView: string;
  selectedCategory: string;
  quickViewProduct: Product | null;
  isBespokeModalOpen: boolean;
  isCartDrawerOpen: boolean;
  isSearchOpen: boolean;
  isBrandMenuOpen: boolean;
  isAuthModalOpen: boolean;
  authRedirectView: string | null;
  authModalMode: 'login' | 'register' | 'forgot-password';
  isSizeGuideOpen: boolean;
  selectedDeliveryZone:
    | 'Accra Metro'
    | 'Tema / Spintex'
    | 'Kumasi'
    | 'Takoradi'
    | 'Nationwide Express';
  selectedDeliveryMethod:
    | 'Standard Courier (2-3 Days)'
    | 'Express Same-Day Priority';
  appliedPromoCode: string | null;
  promoDiscountPercent: number;
  promoDiscountFixed: number;

  // Actions
  setSelectedCategory: (catId: string) => void;
  navigateToCategory: (catId: string) => void;
  addToCart: (
    product: Product,
    size?: string,
    colorName?: string,
    colorHex?: string,
    qty?: number
  ) => void;
  removeFromCart: (lineId: string) => void;
  updateCartQuantity: (lineId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  setActiveView: (view: string) => void;
  setQuickViewProduct: (product: Product | null) => void;
  setIsBespokeModalOpen: (open: boolean) => void;
  setIsCartDrawerOpen: (open: boolean) => void;
  setIsSearchOpen: (open: boolean) => void;
  setIsBrandMenuOpen: (open: boolean) => void;
  setIsAuthModalOpen: (open: boolean) => void;
  setAuthRedirectView: (view: string | null) => void;
  setAuthModalMode: (mode: 'login' | 'register' | 'forgot-password') => void;
  openAuthModal: (
    mode?: 'login' | 'register' | 'forgot-password',
    redirectView?: string | null
  ) => void;
  setIsSizeGuideOpen: (open: boolean) => void;
  setSelectedDeliveryZone: (
    zone:
      | 'Accra Metro'
      | 'Tema / Spintex'
      | 'Kumasi'
      | 'Takoradi'
      | 'Nationwide Express'
  ) => void;
  setSelectedDeliveryMethod: (
    method: 'Standard Courier (2-3 Days)' | 'Express Same-Day Priority'
  ) => void;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  removePromoCode: () => void;
  submitBespokeEnquiry: (
    enquiry: Omit<BespokeEnquiry, 'id' | 'createdAt' | 'status'>
  ) => void;
  placeOrder: (orderData: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    deliveryAddress: string;
    city: string;
    mapCoordinates?: string;
    googleMapsUrl?: string;
    appleMapsUrl?: string;
    paymentMethod:
      | 'MTN Mobile Money'
      | 'Telecel Cash'
      | 'AirtelTigo Money'
      | 'Credit / Debit Card'
      | 'Cash on Delivery';
  }) => Order;
  updateOrderStatus: (
    orderId: string,
    status: 'Packed' | 'Shipped' | 'Delivered' | 'Returned'
  ) => void;
  updateOrderTracking: (
    orderId: string,
    updates: {
      status?: 'Packed' | 'Shipped' | 'Delivered' | 'Returned';
      riderName?: string;
      riderPhone?: string;
      trackingTimeline?: { title: string; time: string; completed: boolean }[];
    }
  ) => void;
  loginUser: (
    email: string,
    name?: string,
    id?: string,
    options?: { isNewAccount?: boolean; avatarId?: string }
  ) => void;
  logoutUser: () => void;
  updateUserAvatar: (avatarId: string) => void;
  addAddress: (address: Omit<UserAddress, 'id'>) => void;
  removeAddress: (addressId: string) => void;
  setDefaultAddress: (addressId: string) => void;

  // CRUD for Products (Admin)
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  // CRUD for Site Content / Banners (Admin)
  updateSiteContent: (updates: Partial<SiteContent>) => void;

  // Promos & Discounts (Admin & Checkout)
  promoCodes: PromoCode[];
  addPromoCode: (promo: Omit<PromoCode, 'id'>) => PromoCode;
  updatePromoCode: (id: string, updates: Partial<PromoCode>) => void;
  deletePromoCode: (id: string) => void;
  togglePromoCode: (id: string) => void;

  // CRUD for Articles / Journal (Admin)
  addArticle: (article: Omit<JournalArticle, 'id'>) => JournalArticle;
  updateArticle: (id: string, updates: Partial<JournalArticle>) => void;
  deleteArticle: (id: string) => void;

  // Reset to default data
  resetToDefaultData: () => void;

  // Calculations
  cartCount: number;
  cartSubtotalGhc: number;
  deliveryFeeGhc: number;
  discountAmountGhc: number;
  cartTotalGhc: number;
  getWhatsAppOrderUrl: (
    product: Product,
    size?: string,
    color?: string
  ) => string;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [categories] = useState<Category[]>(SEED_CATEGORIES);
  const [articles, setArticles] = useState<JournalArticle[]>(SEED_ARTICLES);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);

  const [cart, setCart] = useState<CartLineItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [activeView, setActiveView] = useState<string>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isBespokeModalOpen, setIsBespokeModalOpen] = useState(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isBrandMenuOpen, setIsBrandMenuOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authRedirectView, setAuthRedirectView] = useState<string | null>(null);
  const [authModalMode, setAuthModalMode] = useState<
    'login' | 'register' | 'forgot-password'
  >('login');

  const openAuthModal = (
    mode: 'login' | 'register' | 'forgot-password' = 'login',
    redirectView: string | null = null
  ) => {
    setAuthModalMode(mode);
    if (redirectView) setAuthRedirectView(redirectView);
    setIsAuthModalOpen(true);
  };
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  const [selectedDeliveryZone, setSelectedDeliveryZone] = useState<
    | 'Accra Metro'
    | 'Tema / Spintex'
    | 'Kumasi'
    | 'Takoradi'
    | 'Nationwide Express'
  >('Accra Metro');
  const [selectedDeliveryMethod, setSelectedDeliveryMethod] = useState<
    'Standard Courier (2-3 Days)' | 'Express Same-Day Priority'
  >('Standard Courier (2-3 Days)');

  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoDiscountPercent, setPromoDiscountPercent] = useState(0);
  const [promoDiscountFixed, setPromoDiscountFixed] = useState(0);

  // Dynamic promo codes list (Admin CMS editable & localStorage backed)
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('tkq_promo_codes');
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return DEFAULT_PROMO_CODES;
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('tkq_promo_codes', JSON.stringify(promoCodes));
      } catch {}
    }
  }, [promoCodes]);

  const [user, setUser] = useState<UserAccount>({
    id: 'usr-001',
    name: 'Patron',
    email: '',
    phone: '',
    isLoggedIn: false, // Default as guest per specs: "Everything is public. No login wall."
    avatarId: 'avi-atelier-crown',
    addresses: [],
    loyaltyPoints: 0,
    tier: 'Vanguard',
  });

  // Tracked orders: Defaults to empty [] for unauthenticated guests so order track count is 0
  const [orders, setOrders] = useState<Order[]>([]);

  const [enquiries, setEnquiries] = useState<BespokeEnquiry[]>([
    {
      id: 'enq-01',
      name: 'Yaa Asantewaa Boateng',
      email: 'yaa@capitalgh.com',
      phone: '+233 24 555 7890',
      serviceType: 'Bespoke Tailoring',
      preferredDate: '2026-03-15',
      budgetGhc: 'GH₵ 25,000+',
      message:
        'Looking for a custom Kente gala gown for the Independence Day Ball.',
      createdAt: '2026-02-16',
      status: 'Fitting Scheduled',
    },
  ]);

  // Load state from localStorage on mount
  useEffect(() => {
    try {
      const savedProducts = localStorage.getItem('tkq_admin_products');
      if (savedProducts) {
        const parsed: Product[] = JSON.parse(savedProducts);
        const seedMap = new Map(SEED_PRODUCTS.map((sp) => [sp.id, sp]));
        const updated = parsed.map((p) => {
          const seed = seedMap.get(p.id);
          if (seed) {
            return {
              ...p,
              images: seed.images,
              category: seed.category,
              categoryId: seed.categoryId,
            };
          }
          return p;
        });
        const existingIds = new Set(updated.map((p) => p.id));
        const missingSeeds = SEED_PRODUCTS.filter((sp) => !existingIds.has(sp.id));
        const merged = [...updated, ...missingSeeds];
        setProducts(merged);
        localStorage.setItem('tkq_admin_products', JSON.stringify(merged));
      }

      const savedContent = localStorage.getItem('tkq_admin_site_content');
      if (savedContent) {
        const parsed = JSON.parse(savedContent);
        // Automatically migrate legacy green neon image to canonical yellow showpiece
        if (
          !parsed.heroImageUrl ||
          parsed.heroImageUrl ===
            'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1800&q=85'
        ) {
          parsed.heroImageUrl = DEFAULT_SITE_CONTENT.heroImageUrl;
          parsed.heroHeadlinePrefix = DEFAULT_SITE_CONTENT.heroHeadlinePrefix;
          parsed.heroHeadlineAccent = DEFAULT_SITE_CONTENT.heroHeadlineAccent;
          parsed.heroHeadlineSuffix = DEFAULT_SITE_CONTENT.heroHeadlineSuffix;
          parsed.heroCampaignBadge = DEFAULT_SITE_CONTENT.heroCampaignBadge;
        }
        if (typeof parsed.heroSubtitle === 'string') {
          parsed.heroSubtitle = parsed.heroSubtitle
            .replace('Tracey Kuukua Quansah', 'Tracey Kuukua Yeboah-Quansah')
            .replace('Tracey Kuukue Yeboah-Quansah', 'Tracey Kuukua Yeboah-Quansah')
            .replace('Kukua-Tracey', 'Tracey Kuukua Yeboah-Quansah');
        }
        setSiteContent({ ...DEFAULT_SITE_CONTENT, ...parsed });
      }

      const savedOrders = localStorage.getItem('tkq_user_orders');
      if (savedOrders) {
        try {
          setOrders(JSON.parse(savedOrders));
        } catch {}
      }

      const savedArticles = localStorage.getItem('tkq_admin_articles');
      if (savedArticles) {
        setArticles(JSON.parse(savedArticles));
      }

      const savedCart = localStorage.getItem('tkq_guest_cart');
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }

      const savedWishlist = localStorage.getItem('tkq_guest_wishlist');
      if (savedWishlist) {
        setWishlist(JSON.parse(savedWishlist));
      }

      const savedUser = localStorage.getItem('tkq_user_session');
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        if ((parsedUser.tier as string) === 'Connoisseur') {
          parsedUser.tier = 'Vanguard';
        }
        if (!parsedUser.avatarId) {
          parsedUser.avatarId = 'avi-atelier-crown';
        }
        setUser(parsedUser);
      }
    } catch {
      // LocalStorage access fallback
    }

    // Verify authenticated session with Neon Auth & hydrate full profile + orders from Neon DB
    authClient
      .getSession()
      .then((session) => {
        if (session?.data?.user) {
          const u = session.data.user;
          setUser((prev) => {
            const updated: UserAccount = {
              ...prev,
              id: u.id,
              name: u.name || prev.name,
              email: u.email,
              isLoggedIn: true,
            };
            try {
              localStorage.setItem('tkq_user_session', JSON.stringify(updated));
            } catch {}
            return updated;
          });

          // Hydrate saved addresses, avatar, points, and orders for this user from Neon DB
          fetch('/api/users', { cache: 'no-store' })
            .then((r) => r.json())
            .then((uData) => {
              const matched = Array.isArray(uData?.users)
                ? uData.users.find(
                    (row: { email?: string }) =>
                      row.email?.toLowerCase() === u.email?.toLowerCase()
                  )
                : null;
              if (matched) {
                setUser((prev) => {
                  const hydrated: UserAccount = {
                    ...prev,
                    id: u.id,
                    name: matched.name || prev.name,
                    email: u.email,
                    phone: matched.phone ?? prev.phone,
                    avatarId: matched.avatarId || prev.avatarId || 'avi-atelier-crown',
                    tier:
                      matched.tier === 'Connoisseur'
                        ? 'Vanguard'
                        : (matched.tier as UserAccount['tier']) || prev.tier,
                    loyaltyPoints:
                      typeof matched.loyaltyPoints === 'number'
                        ? matched.loyaltyPoints
                        : prev.loyaltyPoints,
                    addresses: Array.isArray(matched.addresses)
                      ? matched.addresses
                      : prev.addresses,
                    isLoggedIn: true,
                  };
                  try {
                    localStorage.setItem('tkq_user_session', JSON.stringify(hydrated));
                  } catch {}
                  return hydrated;
                });
              }
            })
            .catch(() => {});

          fetch('/api/orders', { cache: 'no-store' })
            .then((r) => r.json())
            .then((oData) => {
              if (Array.isArray(oData?.orders)) {
                const userOrders = oData.orders.filter(
                  (ord: Order) =>
                    ord.customerEmail?.toLowerCase() === u.email?.toLowerCase()
                );
                if (userOrders.length > 0) {
                  setOrders(userOrders);
                }
              }
            })
            .catch(() => {});
        }
      })
      .catch(() => {});

    // Sync with Neon Database if connected
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        if (data?.products && data.products.length > 0 && data.source === 'neon') {
          const dbProducts = data.products;
          const dbIds = new Set(dbProducts.map((p: Product) => p.id));
          const missingSeeds = SEED_PRODUCTS.filter((sp) => !dbIds.has(sp.id));
          const combined = [...dbProducts, ...missingSeeds];
          setProducts(combined);
          localStorage.setItem('tkq_admin_products', JSON.stringify(combined));
        }
      })
      .catch(() => {});

    fetch('/api/content')
      .then((res) => res.json())
      .then((data) => {
        if (data?.content && data.source === 'neon') {
          const nextContent = { ...DEFAULT_SITE_CONTENT, ...data.content };
          if (typeof nextContent.heroSubtitle === 'string') {
            nextContent.heroSubtitle = nextContent.heroSubtitle
              .replace('Tracey Kuukua Quansah', 'Tracey Kuukua Yeboah-Quansah')
              .replace('Tracey Kuukue Yeboah-Quansah', 'Tracey Kuukua Yeboah-Quansah')
              .replace('Kukua-Tracey', 'Tracey Kuukua Yeboah-Quansah');
          }
          setSiteContent(nextContent);
        }
      })
      .catch(() => {});
  }, []);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('tkq_guest_cart', JSON.stringify(cart));
      localStorage.setItem('tkq_guest_wishlist', JSON.stringify(wishlist));
    } catch {}
  }, [cart, wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('tkq_admin_products', JSON.stringify(products));
    } catch {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(
        'tkq_admin_site_content',
        JSON.stringify(siteContent)
      );
    } catch {}
  }, [siteContent]);

  useEffect(() => {
    try {
      localStorage.setItem('tkq_admin_articles', JSON.stringify(articles));
    } catch {}
  }, [articles]);

  useEffect(() => {
    try {
      localStorage.setItem('tkq_user_orders', JSON.stringify(orders));
    } catch {}
  }, [orders]);

  // Category navigation helper
  const navigateToCategory = (catId: string) => {
    setSelectedCategory(catId);
    setActiveView('shop');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Add / Edit / Delete Products (Admin)
  const addProduct = (productData: Omit<Product, 'id'>): Product => {
    const newProduct: Product = {
      ...productData,
      id: `prod-${Date.now()}`,
    };
    setProducts((prev) => [newProduct, ...prev]);
    // Sync with Neon Database
    fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct),
    }).catch(() => {});
    return newProduct;
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    // Sync with Neon Database
    fetch('/api/products', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...updates }),
    }).catch(() => {});
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    // Also remove from cart/wishlist
    setWishlist((prev) => prev.filter((pId) => pId !== id));
    setCart((prev) => prev.filter((item) => item.product.id !== id));
    // Sync with Neon Database
    fetch(`/api/products?id=${id}`, {
      method: 'DELETE',
    }).catch(() => {});
  };

  // Site Content Updates (Admin)
  const updateSiteContent = (updates: Partial<SiteContent>) => {
    const updated = { ...siteContent, ...updates };
    setSiteContent(updated);
    // Sync with Neon Database
    fetch('/api/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    }).catch(() => {});
  };

  // Journal Articles CRUD (Admin)
  const addArticle = (articleData: Omit<JournalArticle, 'id'>): JournalArticle => {
    const newArticle: JournalArticle = {
      ...articleData,
      id: `art-${Date.now()}`,
    };
    setArticles((prev) => [newArticle, ...prev]);
    fetch('/api/articles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newArticle),
    }).catch(() => {});
    return newArticle;
  };

  const updateArticle = (id: string, updates: Partial<JournalArticle>) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
    fetch('/api/articles', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...updates }),
    }).catch(() => {});
  };

  const deleteArticle = (id: string) => {
    setArticles((prev) => prev.filter((a) => a.id !== id));
    fetch(`/api/articles?id=${id}`, { method: 'DELETE' }).catch(() => {});
  };

  // Reset to original seed data
  const resetToDefaultData = () => {
    setProducts(SEED_PRODUCTS);
    setSiteContent(DEFAULT_SITE_CONTENT);
    setArticles(SEED_ARTICLES);
    try {
      localStorage.removeItem('tkq_admin_products');
      localStorage.removeItem('tkq_admin_site_content');
      localStorage.removeItem('tkq_admin_articles');
    } catch {}
  };

  const addToCart = (
    product: Product,
    size?: string,
    colorName?: string,
    colorHex?: string,
    qty: number = 1
  ) => {
    const chosenSize = size || product.sizes[0] || 'M';
    const chosenColorName = colorName || product.colors[0]?.name || 'Standard';
    const chosenColorHex = colorHex || product.colors[0]?.hex || '#000000';
    const lineId = `${product.id}-${chosenSize}-${chosenColorName}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === lineId);
      if (existing) {
        return prev.map((item) =>
          item.id === lineId ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [
        ...prev,
        {
          id: lineId,
          product,
          quantity: qty,
          selectedSize: chosenSize,
          selectedColorName: chosenColorName,
          selectedColorHex: chosenColorHex,
        },
      ];
    });

    setIsCartDrawerOpen(true);
  };

  const removeFromCart = (lineId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== lineId));
  };

  const updateCartQuantity = (lineId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(lineId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === lineId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  // Delivery fee mapping per zone in GH₵
  const getDeliveryFee = () => {
    let fee = 35;
    if (selectedDeliveryZone === 'Accra Metro') fee = 35;
    if (selectedDeliveryZone === 'Tema / Spintex') fee = 45;
    if (selectedDeliveryZone === 'Kumasi') fee = 65;
    if (selectedDeliveryZone === 'Takoradi') fee = 65;
    if (selectedDeliveryZone === 'Nationwide Express') fee = 85;

    if (selectedDeliveryMethod === 'Express Same-Day Priority') {
      fee += 30;
    }
    return fee;
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotalGhc = cart.reduce(
    (sum, item) => sum + item.product.priceGhc * item.quantity,
    0
  );
  const deliveryFeeGhc = cart.length === 0 ? 0 : getDeliveryFee();

  const discountAmountGhc =
    promoDiscountPercent > 0
      ? Math.round((cartSubtotalGhc * promoDiscountPercent) / 100)
      : promoDiscountFixed;

  const cartTotalGhc = Math.max(
    0,
    cartSubtotalGhc - discountAmountGhc + deliveryFeeGhc
  );

  const addPromoCode = (promo: Omit<PromoCode, 'id'>) => {
    const newPromo: PromoCode = {
      ...promo,
      id: `promo-${Date.now()}`,
      code: promo.code.trim().toUpperCase(),
    };
    setPromoCodes((prev) => [newPromo, ...prev]);
    return newPromo;
  };

  const updatePromoCode = (id: string, updates: Partial<PromoCode>) => {
    setPromoCodes((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...updates,
              code: updates.code ? updates.code.trim().toUpperCase() : p.code,
            }
          : p
      )
    );
  };

  const deletePromoCode = (id: string) => {
    setPromoCodes((prev) => prev.filter((p) => p.id !== id));
  };

  const togglePromoCode = (id: string) => {
    setPromoCodes((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p))
    );
  };

  const applyPromoCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    const found = promoCodes.find(
      (p) => p.code.toUpperCase() === clean && p.isActive
    );
    if (!found) {
      return {
        success: false,
        message: 'Invalid or inactive promo code.',
      };
    }
    if (found.minSpendGhc && cartSubtotalGhc < found.minSpendGhc) {
      return {
        success: false,
        message: `Minimum order of GH₵ ${found.minSpendGhc.toLocaleString()} required for code ${found.code}.`,
      };
    }
    setAppliedPromoCode(found.code);
    if (found.type === 'percentage') {
      setPromoDiscountPercent(found.value);
      setPromoDiscountFixed(0);
      return {
        success: true,
        message: `${found.value}% discount applied successfully!`,
      };
    } else {
      setPromoDiscountPercent(0);
      setPromoDiscountFixed(found.value);
      return {
        success: true,
        message: `GH₵ ${found.value.toLocaleString()} voucher credit applied!`,
      };
    }
  };

  const removePromoCode = () => {
    setAppliedPromoCode(null);
    setPromoDiscountPercent(0);
    setPromoDiscountFixed(0);
  };

  const submitBespokeEnquiry = (
    data: Omit<BespokeEnquiry, 'id' | 'createdAt' | 'status'>
  ) => {
    const newEnquiry: BespokeEnquiry = {
      ...data,
      id: `enq-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      status: 'New',
    };
    setEnquiries((prev) => [newEnquiry, ...prev]);
  };

  const placeOrder = (orderData: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    deliveryAddress: string;
    city: string;
    mapCoordinates?: string;
    googleMapsUrl?: string;
    appleMapsUrl?: string;
    paymentMethod:
      | 'MTN Mobile Money'
      | 'Telecel Cash'
      | 'AirtelTigo Money'
      | 'Credit / Debit Card'
      | 'Cash on Delivery';
  }) => {
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `TKQ-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: orderData.customerName,
      customerEmail: orderData.customerEmail,
      customerPhone: orderData.customerPhone,
      deliveryAddress: orderData.deliveryAddress,
      city: orderData.city,
      deliveryZone: selectedDeliveryZone,
      mapCoordinates: orderData.mapCoordinates,
      googleMapsUrl: orderData.googleMapsUrl,
      appleMapsUrl: orderData.appleMapsUrl,
      deliveryFeeGhc,
      deliveryMethod: selectedDeliveryMethod,
      paymentMethod: orderData.paymentMethod,
      paymentStatus:
        orderData.paymentMethod === 'Cash on Delivery' ? 'Pending' : 'Paid',
      subtotalGhc: cartSubtotalGhc,
      discountGhc: discountAmountGhc,
      totalGhc: cartTotalGhc,
      status: 'Packed',
      date: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      estimatedDelivery:
        selectedDeliveryMethod === 'Express Same-Day Priority'
          ? 'Today by 6:00 PM'
          : '2-3 Business Days',
      items: cart.map((c) => ({
        id: c.id,
        productId: c.product.id,
        productName: c.product.name,
        productImage: c.product.images[0],
        size: c.selectedSize,
        colorName: c.selectedColorName,
        quantity: c.quantity,
        priceGhc: c.product.priceGhc,
      })),
      riderName: 'Kojo Mensah',
      riderPhone: '+233 24 999 1122',
      trackingTimeline: [
        {
          title: 'Order Received & Verified',
          time: 'Just now',
          completed: true,
        },
        {
          title: 'Garment Scenting & Packaging',
          time: 'In Progress',
          completed: true,
        },
        { title: 'Courier Pick-up', time: 'Pending', completed: false },
        { title: 'Delivered', time: 'Pending', completed: false },
      ],
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOrder),
    }).catch(() => {});

    return newOrder;
  };

  const updateOrderStatus = (
    orderId: string,
    status: 'Packed' | 'Shipped' | 'Delivered' | 'Returned'
  ) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const updatedTimeline = (o.trackingTimeline || []).map((step) => {
          if (status === 'Shipped' && step.title === 'Courier Pick-up') {
            return { ...step, completed: true, time: 'Picked up' };
          }
          if (status === 'Delivered') {
            return { ...step, completed: true, time: step.time === 'Pending' ? 'Delivered' : step.time };
          }
          return step;
        });
        return { ...o, status, trackingTimeline: updatedTimeline };
      })
    );
    fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: orderId, status }),
    }).catch(() => {});
  };

  const updateOrderTracking = (
    orderId: string,
    updates: {
      status?: 'Packed' | 'Shipped' | 'Delivered' | 'Returned';
      riderName?: string;
      riderPhone?: string;
      trackingTimeline?: { title: string; time: string; completed: boolean }[];
    }
  ) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, ...updates } : o))
    );
    fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: orderId, ...updates }),
    }).catch(() => {});
  };

  const loginUser = (
    email: string,
    name?: string,
    id?: string,
    options?: { isNewAccount?: boolean; avatarId?: string }
  ) => {
    if (options?.isNewAccount) {
      // Fresh display for newly created accounts: empty favourites, bag, orders, points, and addresses
      setCart([]);
      setWishlist([]);
      setOrders([]);
      try {
        localStorage.removeItem('tkq_guest_cart');
        localStorage.removeItem('tkq_guest_wishlist');
        localStorage.removeItem('tkq_user_orders');
      } catch {}

      const freshUser: UserAccount = {
        id: id || `usr-${Date.now()}`,
        name: name || 'Patron',
        email,
        phone: '',
        isLoggedIn: true,
        avatarId: options.avatarId || 'avi-atelier-crown',
        addresses: [],
        loyaltyPoints: 0,
        tier: 'Patron',
      };
      setUser(freshUser);
      try {
        localStorage.setItem('tkq_user_session', JSON.stringify(freshUser));
      } catch {}
      fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authUserId: freshUser.id,
          name: freshUser.name,
          email: freshUser.email,
          phone: freshUser.phone,
          avatarId: freshUser.avatarId,
          tier: freshUser.tier,
          loyaltyPoints: freshUser.loyaltyPoints,
          addresses: freshUser.addresses,
        }),
      }).catch(() => {});
      return;
    }

    setUser((prev) => {
      const updated: UserAccount = {
        ...prev,
        id: id || prev.id,
        email,
        name: name || prev.name,
        avatarId: options?.avatarId || prev.avatarId || 'avi-atelier-crown',
        tier: (prev.tier as string) === 'Connoisseur' ? 'Vanguard' : prev.tier,
        isLoggedIn: true,
      };
      try {
        localStorage.setItem('tkq_user_session', JSON.stringify(updated));
      } catch {}
      fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authUserId: updated.id,
          name: updated.name,
          email: updated.email,
          phone: updated.phone,
          avatarId: updated.avatarId,
          tier: updated.tier,
          loyaltyPoints: updated.loyaltyPoints,
          addresses: updated.addresses,
        }),
      }).catch(() => {});
      return updated;
    });
  };

  const updateUserAvatar = (avatarId: string) => {
    setUser((prev) => {
      const updated: UserAccount = { ...prev, avatarId };
      try {
        localStorage.setItem('tkq_user_session', JSON.stringify(updated));
      } catch {}
      if (updated.email) {
        fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: updated.email, avatarId }),
        }).catch(() => {});
      }
      return updated;
    });
  };

  const addAddress = (addr: Omit<UserAddress, 'id'>) => {
    const newAddr: UserAddress = {
      ...addr,
      id: `addr-${Date.now()}`,
    };
    setUser((prev) => {
      const existing = addr.isDefault
        ? prev.addresses.map((a) => ({ ...a, isDefault: false }))
        : prev.addresses;
      const nextAddresses = addr.isDefault || existing.length === 0
        ? [{ ...newAddr, isDefault: true }, ...existing]
        : [...existing, newAddr];
      const updated: UserAccount = { ...prev, addresses: nextAddresses };
      try {
        localStorage.setItem('tkq_user_session', JSON.stringify(updated));
      } catch {}
      if (updated.email) {
        fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: updated.email,
            name: updated.name,
            addresses: nextAddresses,
          }),
        }).catch(() => {});
      }
      return updated;
    });
  };

  const removeAddress = (addressId: string) => {
    setUser((prev) => {
      const filtered = prev.addresses.filter((a) => a.id !== addressId);
      if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
        filtered[0] = { ...filtered[0], isDefault: true };
      }
      const updated: UserAccount = { ...prev, addresses: filtered };
      try {
        localStorage.setItem('tkq_user_session', JSON.stringify(updated));
      } catch {}
      if (updated.email) {
        fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: updated.email, addresses: filtered }),
        }).catch(() => {});
      }
      return updated;
    });
  };

  const setDefaultAddress = (addressId: string) => {
    setUser((prev) => {
      const nextAddresses = prev.addresses.map((a) => ({
        ...a,
        isDefault: a.id === addressId,
      }));
      const updated: UserAccount = { ...prev, addresses: nextAddresses };
      try {
        localStorage.setItem('tkq_user_session', JSON.stringify(updated));
      } catch {}
      if (updated.email) {
        fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: updated.email, addresses: nextAddresses }),
        }).catch(() => {});
      }
      return updated;
    });
  };

  const logoutUser = () => {
    authClient.signOut().catch(() => {});
    setUser((prev) => ({
      ...prev,
      isLoggedIn: false,
    }));
    try {
      localStorage.removeItem('tkq_user_session');
    } catch {}
  };

  const getWhatsAppOrderUrl = (
    product: Product,
    size?: string,
    color?: string
  ) => {
    const s = size || product.sizes[0] || 'M';
    const c = color || product.colors[0]?.name || 'Standard';
    const message = encodeURIComponent(
      `Hello T.I.M.E fits Atelier! I would like to order: ${product.name} (GH₵ ${product.priceGhc.toLocaleString()}) in Size ${s}, Color ${c}. Please guide me on delivery to my address.`
    );
    return `https://wa.me/233208912340?text=${message}`;
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        articles,
        siteContent,
        cart,
        wishlist,
        orders,
        enquiries,
        user,
        activeView,
        selectedCategory,
        quickViewProduct,
        isBespokeModalOpen,
        isCartDrawerOpen,
        isSearchOpen,
        isBrandMenuOpen,
        isAuthModalOpen,
        isSizeGuideOpen,
        selectedDeliveryZone,
        selectedDeliveryMethod,
        appliedPromoCode,
        promoDiscountPercent,
        promoDiscountFixed,
        promoCodes,
        addPromoCode,
        updatePromoCode,
        deletePromoCode,
        togglePromoCode,
        setSelectedCategory,
        navigateToCategory,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleWishlist,
        isWishlisted,
        setActiveView,
        setQuickViewProduct,
        setIsBespokeModalOpen,
        setIsCartDrawerOpen,
        setIsSearchOpen,
        setIsBrandMenuOpen,
        setIsAuthModalOpen,
        authRedirectView,
        setAuthRedirectView,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        setIsSizeGuideOpen,
        setSelectedDeliveryZone,
        setSelectedDeliveryMethod,
        applyPromoCode,
        removePromoCode,
        submitBespokeEnquiry,
        placeOrder,
        updateOrderStatus,
        updateOrderTracking,
        loginUser,
        logoutUser,
        updateUserAvatar,
        addAddress,
        removeAddress,
        setDefaultAddress,
        addProduct,
        updateProduct,
        deleteProduct,
        updateSiteContent,
        addArticle,
        updateArticle,
        deleteArticle,
        resetToDefaultData,
        cartCount,
        cartSubtotalGhc,
        deliveryFeeGhc,
        discountAmountGhc,
        cartTotalGhc,
        getWhatsAppOrderUrl,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
