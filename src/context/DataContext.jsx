/**
 * Data Context - Global state management for user data
 */

import React, { createContext, useState, useEffect, useRef } from 'react';
import api from '../services/api';

export const DataContext = createContext();

// CoinGecko ID mapping for live prices
const COINGECKO_IDS = {
  BTC: 'bitcoin', ETH: 'ethereum', BNB: 'binancecoin', SOL: 'solana',
  XRP: 'ripple', ADA: 'cardano', DOGE: 'dogecoin', AVAX: 'avalanche-2',
  DOT: 'polkadot', LINK: 'chainlink', MATIC: 'matic-network', LTC: 'litecoin',
  USDT: 'tether', USDC: 'usd-coin', UNI: 'uniswap', ATOM: 'cosmos',
  TRX: 'tron', SHIB: 'shiba-inu', TON: 'the-open-network', BCH: 'bitcoin-cash',
};

// Default user settings
const DEFAULT_USER_SETTINGS = {
  name: '',
  email: '',
  currency: 'USD',
  timezone: typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'UTC',
  showCardBalance: true,
  onlineStatus: true,
  priceAlertEnabled: false,
  priceAlertAsset: null,
  priceAlertLastPrice: 0,
};

// Helper to get balance value
const getBalanceValue = (balances, asset) => {
  if (!balances || !asset) return 0;
  const candidates = [asset.id, asset.ticker, asset.ticker?.toLowerCase(), asset.asset, asset.asset?.toLowerCase()].filter(Boolean);
  for (const key of candidates) {
    if (Object.prototype.hasOwnProperty.call(balances, key)) {
      const value = Number(balances[key]);
      return Number.isFinite(value) ? value : 0;
    }
  }
  return 0;
};

export const DataProvider = ({ children }) => {
  const [cryptoData, setCryptoData] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [cards, setCards] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [userSettings, setUserSettings] = useState({});
  const [platformSettings, setPlatformSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('chainiq_platform_settings');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [simulatedUsers, setSimulatedUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [authError, setAuthError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [topCardId, setTopCardId] = useState(null);
  const [shuffleMode, setShuffleMode] = useState(null);
  const cryptoLoadedRef = useRef(false);

  // Load saved users from localStorage
  useEffect(() => {
    const storedUsers = localStorage.getItem('chainiq_users');
    if (storedUsers) {
      try {
        setSimulatedUsers(JSON.parse(storedUsers));
      } catch {
        localStorage.removeItem('chainiq_users');
      }
    }

    const storedCurrentUser = localStorage.getItem('chainiq_current_user');
    if (storedCurrentUser) {
      try {
        setCurrentUser(JSON.parse(storedCurrentUser));
      } catch {
        localStorage.removeItem('chainiq_current_user');
      }
    }
  }, []);

  // Persist simulated users
  useEffect(() => {
    if (simulatedUsers.length === 0) return;
    try {
      localStorage.setItem('chainiq_users', JSON.stringify(simulatedUsers));
    } catch (err) {
      // Quota exceeded - trim heavy fields
      const trimmed = simulatedUsers.map(u => {
        const { balanceHistory, notes, activityLog, ...rest } = u || {};
        return rest;
      });
      try {
        localStorage.setItem('chainiq_users', JSON.stringify(trimmed));
      } catch {
        localStorage.removeItem('chainiq_users');
      }
    }
  }, [simulatedUsers]);

  // Persist current user
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('chainiq_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('chainiq_current_user');
    }
  }, [currentUser]);

  // Sync user settings with current user
  useEffect(() => {
    if (currentUser) {
      setUserSettings(prev => ({
        ...prev,
        name: currentUser.name,
        email: currentUser.email,
      }));
    }
  }, [currentUser]);

  // Update crypto balances when user changes
  useEffect(() => {
    if (!currentUser?.balances) return;
    setCryptoData(prev => prev.map(asset => ({
      ...asset,
      balance: getBalanceValue(currentUser.balances, asset),
    })));
  }, [currentUser?.id, currentUser?.balances]);

  // Refresh user account data
  useEffect(() => {
    if (!currentUser?.id) return;
    let cancelled = false;

    // Users with lead- prefix don't have cards by default
    if (currentUser.id.startsWith('lead-')) {
      setCards([]);
    }

    const refreshAccount = async () => {
      try {
        if (currentUser.id.startsWith('lead-')) {
          const [user, txns, cardData] = await Promise.all([
            api.getUserById(currentUser.id),
            api.getTransactionData(currentUser.id),
            api.getCardData(currentUser.id),
          ]);
          if (cancelled) return;

          if (!user) {
            setTransactions([]);
            setCards([]);
            return;
          }

          setCurrentUser(prev => prev?.id === user.id ? { ...prev, ...user } : prev);
          setTransactions(Array.isArray(txns) ? txns : []);
          setCards(Array.isArray(cardData) ? cardData : []);
        }
      } catch (error) {
        console.error('Failed to refresh account:', error);
      }
    };

    refreshAccount();
    const intervalId = window.setInterval(refreshAccount, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [currentUser?.id]);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const skipUserData = currentUser?.id && currentUser.id.startsWith('lead-');
        const [crypto, txns, cardData, notifs, platform] = await Promise.all([
          api.getCryptoData(),
          skipUserData ? Promise.resolve([]) : api.getTransactionData(),
          skipUserData ? Promise.resolve([]) : api.getCardData(),
          api.getNotifications(),
          api.getPlatformSettings(),
        ]);

        const savedSettings = loadSavedPlatformSettings();
        setCryptoData(crypto);
        setTransactions(txns);
        setCards(cardData);
        setNotifications(notifs);
        setPlatformSettings({ ...platform, ...savedSettings });
        setUserSettings(DEFAULT_USER_SETTINGS);
      } catch (error) {
        console.error('Failed to fetch data:', error);
        const savedSettings = loadSavedPlatformSettings();
        setCryptoData([]);
        setTransactions([]);
        setCards([]);
        setNotifications([]);
        setPlatformSettings(savedSettings);
        setUserSettings(DEFAULT_USER_SETTINGS);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Load user-specific settings
  useEffect(() => {
    if (!currentUser) return;
    const loadUserSettings = async () => {
      try {
        const settings = await api.getUserSettings(currentUser.id);
        setUserSettings(prev => ({
          ...prev,
          ...settings,
          name: currentUser.name,
          email: currentUser.email,
          showCardBalance: Boolean(settings.showCardBalance),
          onlineStatus: Boolean(settings.onlineStatus),
        }));
      } catch (error) {
        console.error('Failed to load user settings:', error);
      }
    };
    loadUserSettings();
  }, [currentUser]);

  // Load simulated users
  useEffect(() => {
    const loadUsers = async () => {
      if (simulatedUsers.length === 0) {
        try {
          const users = await api.getSimulatedUsers();
          setSimulatedUsers(users);
        } catch (error) {
          console.error('Failed to load users:', error);
        }
      }
    };
    loadUsers();
  }, [simulatedUsers.length]);

  // Persist platform settings
  useEffect(() => {
    if (Object.keys(platformSettings).length > 0) {
      localStorage.setItem('chainiq_platform_settings', JSON.stringify(platformSettings));
    }
  }, [platformSettings]);

  // Listen for storage changes
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'chainiq_platform_settings' && e.newValue) {
        try {
          setPlatformSettings(JSON.parse(e.newValue));
        } catch (error) {
          console.error('Failed to parse platform settings:', error);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Live crypto price updates
  useEffect(() => {
    let cancelled = false;
    const updatePrices = async () => {
      try {
        const currentCrypto = cryptoData;
        if (currentCrypto.length === 0) return;
        const coinIds = [...new Set(currentCrypto.map(a => COINGECKO_IDS[a.ticker]).filter(Boolean))];
        if (coinIds.length === 0) return;
        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${coinIds.join(',')}&order=market_cap_desc&per_page=50&page=1&sparkline=false`
        );
        if (!res.ok || cancelled) return;
        const markets = await res.json();
        const priceMap = {};
        markets.forEach(m => { priceMap[m.id] = m; });
        setCryptoData(prev => prev.map(asset => {
          const coinId = COINGECKO_IDS[asset.ticker];
          const live = coinId ? priceMap[coinId] : null;
          if (!live) return asset;
          return { ...asset, price: live.current_price, change: live.price_change_percentage_24h };
        }));
        cryptoLoadedRef.current = true;
      } catch (e) {}
    };
    if (cryptoData.length > 0) {
      updatePrices();
      const interval = setInterval(updatePrices, 20000);
      return () => { cancelled = true; clearInterval(interval); };
    }
  }, [cryptoData.length]);

  // Card operations
  const shuffleCards = () => {
    setCards(prev => {
      const shuffled = [...prev];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    });
  };

  const reorderCardToTop = (cardId) => {
    setCards(prev => {
      const idx = prev.findIndex(c => c.id === cardId);
      if (idx === -1) return prev;
      if (idx === 0) {
        setShuffleMode('shuffle');
        const shuffled = [...prev];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        window.setTimeout(() => setShuffleMode(null), 600);
        return shuffled;
      }
      setShuffleMode('reorder');
      const clicked = prev[idx];
      const reordered = [clicked, ...prev.filter(c => c.id !== cardId)];
      window.setTimeout(() => setShuffleMode(null), 600);
      return reordered;
    });
  };

  const updateCardState = (updatedCard) => {
    setCards(prev => prev.map(c => c.id === updatedCard.id ? updatedCard : c));
  };

  // Auth
  const login = async (email, password) => {
    setAuthError(null);
    try {
      const user = await api.authLogin(email, password);
      setCurrentUser(user);
      setSimulatedUsers(prev => prev.some(u => u.id === user.id) ? prev : [...prev, { ...user }]);
      return user;
    } catch (apiError) {
      const storedRaw = localStorage.getItem('chainiq_users');
      const localUsers = storedRaw ? JSON.parse(storedRaw) : simulatedUsers;
      const localMatch = localUsers.find(u => u.email?.toLowerCase() === email.toLowerCase() && u.password === password);
      if (localMatch) {
        setCurrentUser(localMatch);
        return localMatch;
      }
      const errMsg = 'Invalid email or password.';
      setAuthError(errMsg);
      throw new Error(errMsg);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setUserSettings(prev => ({ ...prev, email: '' }));
  };

  const register = async ({ name, email, password }) => {
    setAuthError(null);
    try {
      const newUser = await api.authRegister(name, email, password);
      setSimulatedUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      return newUser;
    } catch (apiError) {
      const storedRaw = localStorage.getItem('chainiq_users');
      const localUsers = storedRaw ? JSON.parse(storedRaw) : simulatedUsers;
      if (localUsers.some(u => u.email?.toLowerCase() === email.toLowerCase())) {
        const errMsg = 'An account with that email already exists.';
        setAuthError(errMsg);
        throw new Error(errMsg);
      }
      const newUser = {
        id: `local-${Date.now()}`,
        name, email, password,
        status: 'active',
        kycStatus: 'Not Submitted',
        lastLogin: new Date().toISOString(),
        balances: { btc: 0, eth: 0, usd: 0 },
        registeredDate: new Date().toISOString().split('T')[0],
      };
      setSimulatedUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      return newUser;
    }
  };

  const changePassword = async (currentPwd, newPwd) => {
    if (!currentUser) throw new Error('Not logged in.');
    const storedRaw = localStorage.getItem('chainiq_users');
    const localUsers = storedRaw ? JSON.parse(storedRaw) : simulatedUsers;
    const localUser = localUsers.find(u => u.id === currentUser.id);
    const storedPwd = localUser?.password ?? currentUser.password;
    if (storedPwd && storedPwd !== currentPwd) {
      throw new Error('Current password is incorrect.');
    }
    const updated = { ...currentUser, password: newPwd, passwordLastChanged: new Date().toISOString() };
    await api.changeAccountPassword();
    setCurrentUser(updated);
    setSimulatedUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, password: newPwd } : u));
  };

  const updateCurrentUser = (updates) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setSimulatedUsers(prev => prev.map(u => u.id === currentUser.id ? { ...u, ...updates } : u));
    setUserSettings(prev => ({
      ...prev,
      ...(updates.name ? { name: updates.name } : {}),
      ...(updates.email ? { email: updates.email } : {}),
    }));
  };

  const submitKycDocuments = async (newDocs, nextStatus = 'Pending') => {
    if (!currentUser?.id) throw new Error('Not logged in.');
    const existing = Array.isArray(currentUser.kycDocuments) ? currentUser.kycDocuments : [];
    const merged = [...existing, ...newDocs];
    const updated = { ...currentUser, kycDocuments: merged, kycStatus: nextStatus };
    setCurrentUser(updated);
    try {
      localStorage.setItem(`chainiq_kyc_${currentUser.id}`, JSON.stringify({ kycDocuments: merged, kycStatus: nextStatus, updatedAt: new Date().toISOString() }));
    } catch (e) {
      console.warn('Could not persist KYC locally:', e);
    }
    try {
      const apiModule = await import('../services/api');
      if (apiModule.updateUser) {
        apiModule.updateUser(currentUser.id, { kycDocuments: merged, kycStatus: nextStatus }).catch(() => {});
      }
    } catch (_) {}
    return updated;
  };

  const value = {
    // State
    cryptoData,
    transactions,
    cards,
    notifications,
    userSettings,
    platformSettings,
    simulatedUsers,
    currentUser,
    authError,
    isLoading,
    topCardId,
    shuffleMode,
    // Setters
    setTopCardId,
    setShuffleMode,
    // Card operations
    shuffleCards,
    reorderCardToTop,
    updateCardState,
    // Auth
    login,
    logout,
    register,
    changePassword,
    updateCurrentUser,
    submitKycDocuments,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export default DataContext;