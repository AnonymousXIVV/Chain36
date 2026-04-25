/**
 * API Service - Mock data layer for frontend-only demo
 * 
 * This service provides mock data for the application.
 * Replace with real API calls when backend is available.
 */

import storage from './storage';

// Helper to create resolved promises (maintains async interface)
const ok = (value) => Promise.resolve(value);

// ============================================================================
// DEMO DATA
// ============================================================================

const DEMO_CRYPTO = [
  { id: 'btc', asset: 'Bitcoin', ticker: 'BTC', icon: 'https://raw.githubusercontent.com/atomiclabs/cryptocurrency-icons/master/128/color/btc.png', price: 67250.00, change: 2.30, balance: 0.7430, addresses_json: '[]' },
  { id: 'eth', asset: 'Ethereum', ticker: 'ETH', icon: 'https://raw.githubusercontent.com/atomiclabs/cryptocurrency-icons/master/128/color/eth.png', price: 3520.18, change: -1.10, balance: 4.2100, addresses_json: '[]' },
  { id: 'usdt', asset: 'Tether', ticker: 'USDT', icon: 'https://raw.githubusercontent.com/atomiclabs/cryptocurrency-icons/master/128/color/usdt.png', price: 1.00, change: 0.00, balance: 12500.00, addresses_json: '[]' },
  { id: 'bnb', asset: 'Binance Coin', ticker: 'BNB', icon: 'https://raw.githubusercontent.com/atomiclabs/cryptocurrency-icons/master/128/color/bnb.png', price: 612.40, change: 1.80, balance: 18.5000, addresses_json: '[]' },
  { id: 'sol', asset: 'Solana', ticker: 'SOL', icon: 'https://raw.githubusercontent.com/atomiclabs/cryptocurrency-icons/master/128/color/sol.png', price: 168.95, change: 4.20, balance: 92.0000, addresses_json: '[]' },
  { id: 'usdc', asset: 'USD Coin', ticker: 'USDC', icon: 'https://raw.githubusercontent.com/atomiclabs/cryptocurrency-icons/master/128/color/usdc.png', price: 1.00, change: 0.00, balance: 5400.00, addresses_json: '[]' },
];

const DEMO_BALANCES = {
  btc: 0.7430,
  eth: 4.2100,
  usdt: 12500.00,
  bnb: 18.5000,
  sol: 92.0000,
  usdc: 5400.00,
  usd: 3250.50,
};

const DEMO_NOTIFICATIONS = [
  { id: 'notif-1', userId: 'demo-user', message: 'Welcome to Chain-IQ. Your account has been initialized.', timestamp: new Date().toISOString(), read: false },
  { id: 'notif-2', userId: 'demo-user', message: 'Your latest deposit completed successfully.', timestamp: new Date().toISOString(), read: true },
];

const DEMO_PLATFORM_SETTINGS = {
  platformName: 'Chain-IQ',
  platformAbbreviation: 'CIQ',
  platformYear: '2025',
  heroHeader: 'The next-gen\ncrypto wallet.\nPowered by insights.',
  heroStatement: 'Real-time market analytics, DeFi tools, and seamless cross-chain swaps in one non-custodial wallet.',
  primaryColor: '#F0B90B',
  accentColor: '#F0B90B',
  buttonColor: '#F0B90B',
  backgroundColor: '#0a0a0f',
  textColor: '#F9FAFB',
  cardBrandName: 'Chain-IQ',
  cardTypes: {
    platinum: { name: 'Platinum' },
    gold: { name: 'Gold' },
    premium: { name: 'Premium' },
    virtual: { name: 'Virtual' },
    silver: { name: 'Silver' },
  },
};

const DEMO_USERS = [
  {
    id: 'lead-1',
    name: 'Demo Client',
    firstName: 'Demo',
    lastName: 'Client',
    email: 'demo@example.com',
    phone: '+1 555 010 0001',
    role: 'user',
    accountStatus: 'active',
    kycStatus: 'Verified',
    balances: DEMO_BALANCES,
    balanceHistory: [],
    password: 'password123',
    registeredDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
];

// ============================================================================
// DATA BUILDERS
// ============================================================================

const buildDemoCards = (userId) => [
  {
    id: `${userId}-card-1`,
    userId,
    cardholderName: 'Card Holder',
    cardNumber: '4539112233447856',
    expiry: '08/29',
    expiryDate: '08/29',
    cvv: '321',
    type: 'platinum',
    balance: 8420.55,
    status: 'active',
    isBlocked: false,
    isFrozen: false,
    physicalCardStatus: 'visa',
    limits: { daily: 5000, monthly: 25000, contactless: 200 },
  },
  {
    id: `${userId}-card-2`,
    userId,
    cardholderName: 'Card Holder',
    cardNumber: '5325009988771122',
    expiry: '03/28',
    expiryDate: '03/28',
    cvv: '914',
    type: 'gold',
    balance: 2150.00,
    status: 'active',
    isBlocked: false,
    isFrozen: false,
    physicalCardStatus: 'mastercard',
    limits: { daily: 2500, monthly: 12000, contactless: 150 },
  },
  {
    id: `${userId}-card-3`,
    userId,
    cardholderName: 'Card Holder',
    cardNumber: '4716334455667788',
    expiry: '11/27',
    expiryDate: '11/27',
    cvv: '602',
    type: 'premium',
    balance: 480.20,
    status: 'active',
    isBlocked: false,
    isFrozen: false,
    physicalCardStatus: 'requested',
    limits: { daily: 1000, monthly: 5000, contactless: 100 },
  },
];

const buildDemoTransactions = (userId) => {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  return [
    { id: `${userId}-tx-1`, userId, asset: 'Bitcoin', icon: DEMO_CRYPTO[0].icon, type: 'Deposit', amount: '+0.0500 BTC', fee: '0.0001 BTC', status: 'Completed', date: new Date(now - 0 * day) },
    { id: `${userId}-tx-2`, userId, asset: 'Ethereum', icon: DEMO_CRYPTO[1].icon, type: 'Withdrawal', amount: '-0.7500 ETH', fee: '0.0030 ETH', status: 'Pending', date: new Date(now - 1 * day) },
    { id: `${userId}-tx-3`, userId, asset: 'Tether', icon: DEMO_CRYPTO[2].icon, type: 'Deposit', amount: '+1,500 USDT', fee: '0.00 USDT', status: 'Completed', date: new Date(now - 2 * day) },
    { id: `${userId}-tx-4`, userId, asset: 'Solana', icon: DEMO_CRYPTO[4].icon, type: 'Trade', amount: '+12.0 SOL', fee: '0.05 SOL', status: 'Completed', date: new Date(now - 3 * day) },
    { id: `${userId}-tx-5`, userId, asset: 'USD Coin', icon: DEMO_CRYPTO[5].icon, type: 'Withdrawal', amount: '-250 USDC', fee: '1.00 USDC', status: 'Completed', date: new Date(now - 5 * day) },
    { id: `${userId}-tx-6`, userId, asset: 'Binance Coin', icon: DEMO_CRYPTO[3].icon, type: 'Deposit', amount: '+3.2 BNB', fee: '0.001 BNB', status: 'Completed', date: new Date(now - 7 * day) },
    { id: `${userId}-tx-7`, userId, asset: 'Bitcoin', icon: DEMO_CRYPTO[0].icon, type: 'Trade', amount: '-0.0150 BTC', fee: '0.0001 BTC', status: 'Completed', date: new Date(now - 9 * day) },
    { id: `${userId}-tx-8`, userId, asset: 'Ethereum', icon: DEMO_CRYPTO[1].icon, type: 'Deposit', amount: '+1.250 ETH', fee: '0.0020 ETH', status: 'Completed', date: new Date(now - 12 * day) },
  ];
};

const getDefaultUserSettings = (userId) => ({
  userId,
  name: '',
  email: '',
  currency: 'USD',
  timezone: typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'UTC',
  showCardBalance: true,
  onlineStatus: true,
  priceAlertEnabled: false,
  priceAlertAsset: null,
  priceAlertLastPrice: 0,
});

// ============================================================================
// PRIVATE HELPERS
// ============================================================================

const readUsers = () => {
  const data = storage.get('chainiq_users');
  if (data && Array.isArray(data)) return data;
  return DEMO_USERS.map(u => ({ ...u }));
};

// ============================================================================
// PUBLIC API
// ============================================================================

// Crypto
export const getCryptoData = () => ok(DEMO_CRYPTO.map(c => ({ ...c })));

// Transactions
export const getTransactionData = (userId = '') => {
  const stored = storage.get('chainiq_transactions');
  if (Array.isArray(stored) && stored.length > 0) {
    if (!userId) return ok(stored);
    const filtered = stored.filter(t => t && t.userId === userId);
    if (filtered.length > 0) return ok(filtered);
  }
  return ok(buildDemoTransactions(userId || 'demo-user'));
};

// Cards
export const getCardData = (userId = '') => {
  const stored = storage.get('chainiq_cards');
  if (Array.isArray(stored) && stored.length > 0) {
    if (!userId) return ok(stored);
    const filtered = stored.filter(c => c && c.userId === userId);
    if (filtered.length > 0) return ok(filtered);
  }
  return ok(buildDemoCards(userId || 'demo-user'));
};

// Notifications
export const getNotifications = () => ok(DEMO_NOTIFICATIONS.map(n => ({ ...n })));

// Platform settings
export const getPlatformSettings = () => {
  const overrides = storage.get('chainiq_platform_settings') || {};
  return ok({ ...DEMO_PLATFORM_SETTINGS, ...overrides });
};

// User settings
export const getUserSettings = (userId) => {
  if (!userId) return Promise.reject(new Error('User ID is required'));
  return ok(getDefaultUserSettings(userId));
};

// Users
export const getSimulatedUsers = () => ok(readUsers());

export const getUserById = (userId) => {
  if (!userId) return Promise.reject(new Error('User ID is required'));
  const users = readUsers();
  const found = users.find(u => u && u.id === userId);
  if (!found) {
    return ok({ id: userId, name: 'User Account', email: '', balances: DEMO_BALANCES });
  }
  const balances = found.balances && Object.keys(found.balances).length > 0 ? found.balances : DEMO_BALANCES;
  return ok({ ...found, balances });
};

export const getUserByEmail = (email) => {
  if (!email) return Promise.reject(new Error('Email is required'));
  const users = readUsers();
  const found = users.find(u => (u.email || '').toLowerCase() === email.toLowerCase());
  return ok(found || null);
};

// Auth
export const authLogin = (email, password) => {
  const stored = storage.get('chainiq_users');
  const localUsers = Array.isArray(stored) ? stored : [];
  const localMatch = localUsers.find(u => (u.email || '').toLowerCase() === (email || '').toLowerCase() && u.password === password);
  if (localMatch) return ok(localMatch);

  const demoUser = readUsers().find(u => (u.email || '').toLowerCase() === (email || '').toLowerCase() && (u.password || 'password123') === password);
  if (demoUser) {
    return ok({
      id: demoUser.id,
      name: demoUser.name,
      email: demoUser.email,
      status: demoUser.accountStatus || 'active',
      kycStatus: demoUser.kycStatus || 'Verified',
      balances: demoUser.balances || DEMO_BALANCES,
    });
  }

  // Demo fallback - accept any login
  return ok({
    id: 'demo-user',
    name: email ? email.split('@')[0] : 'Demo User',
    email: email || 'demo@example.com',
    status: 'active',
    kycStatus: 'Verified',
    balances: DEMO_BALANCES,
  });
};

export const authRegister = (name, email, password) => ok({
  id: `local-${Date.now()}`,
  name,
  email,
  password,
  status: 'active',
  kycStatus: 'Not Submitted',
  lastLogin: new Date().toISOString(),
  balances: { btc: 0, eth: 0, usd: 0 },
  registeredDate: new Date().toISOString().split('T')[0],
});

export const changeAccountPassword = () => ok({ success: true });

// Mutations (stubs)
export const createCard = (cardData) => ok({ ...cardData, id: `card-${Date.now()}` });
export const updateCard = (cardId, updates) => ok({ id: cardId, ...updates });
export const deleteCard = () => ok({ success: true });
export const updateTransaction = (txnId, updates) => ok({ id: txnId, ...updates });
export const updateUser = (userId, updates) => ok({ id: userId, ...updates });
export const requestCard = (userId, cardDetails) => ok({ id: `req-${Date.now()}`, userId, cardDetails, status: 'pending' });
export const deposit = (userId, asset, amount, fee = '0') => ok({ id: `dep-${Date.now()}`, userId, asset, amount, fee, status: 'Completed' });
export const withdraw = (userId, asset, amount, address, fee = '0') => ok({ id: `wd-${Date.now()}`, userId, asset, amount, address, fee, status: 'Pending' });
export const updateUserSettings = (userId, settings) => ok({ userId, ...settings });

export default {
  getCryptoData,
  getTransactionData,
  getCardData,
  getNotifications,
  getPlatformSettings,
  getUserSettings,
  getSimulatedUsers,
  getUserById,
  getUserByEmail,
  authLogin,
  authRegister,
  changeAccountPassword,
  createCard,
  updateCard,
  deleteCard,
  updateTransaction,
  updateUser,
  requestCard,
  deposit,
  withdraw,
  updateUserSettings,
};