// Error messages that look like real server errors

export const serverErrors = [
  "Server thoda sa hang ho gaya 💀",
  "Dimag overload ho gaya, sorry yaar",
  "System ne thoda sa betray kar diya 😔",
  "Aaj backend ka mood kharab hai",
  "Oops! kuch gadbad ho gayi",
  "Server thoda sa chud gaya hai 💀 thoda ruk bhai, wapas aa raha hoon…",
  "Connection lost ho gaya temporarily 😔",
  "Kuch technical issue aa gaya yaar",
  "Server ne dhokha de diya 💀",
  "System crash ho gaya momentarily",
];

export const overloadErrors = [
  "Sorry yaar 😔 system overload ho gaya, dimag hang ho gaya hai thodi der baad try karna !!",
  "Sorry !! system overload 😵",
  "Too many requests, main bhi thak gaya",
  "Network ne dhokha de diya",
  "Aaj meri capacity full ho gayi",
  "Retry maar, shayad maan jaaye",
  "Server overloaded hai, thoda wait kar 😔",
  "Bahut zyada load hai, sorry yaar",
  "System temporarily down hai 💀",
  "Capacity exceed ho gayi, ruk ja thoda",
];

export const getRandomError = (): string => {
  const allErrors = [...serverErrors, ...overloadErrors];
  return allErrors[Math.floor(Math.random() * allErrors.length)];
};
