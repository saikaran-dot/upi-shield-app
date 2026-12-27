/**
 * Node.js NLP & Heuristic Scam Detection Engine for UPI SHIELD
 * Advisory analysis across 12 UPI fraud categories + URL inspection.
 * NOTE: Automated analysis is advisory only and never guarantees safety.
 */

const ADVISORY_DISCLAIMER =
  'Automated analysis is advisory only and does NOT guarantee that a message, payment request, or link is safe. No suspicious pattern found does not prove legitimacy—always verify directly through your official bank or UPI app before acting.';

const SCAM_RULES = [
  {
    id: 'fake_cashback',
    label: 'Fake Cashback',
    weight: 26,
    patterns: [
      /\bcash\s*back\b/i,
      /\breward\s*(points?|money|credited|pending)\b/i,
      /\bclaim\s*(your|rs\.?|₹|inr|cashback|reward|bonus)\b/i,
      /\bscratch\s*card\b/i,
      /\bbonus\s*offer\b/i,
      /\brefund\s*credited\s*soon\b/i,
    ],
    explanation: 'Promises of unexpected cashback, scratch cards, or bonus payouts are commonly used to trick users into approving collect requests or opening phishing pages.',
    action: 'Never click links or enter your UPI PIN to "receive" cashback. Legitimate cashback credits automatically inside your UPI app.',
  },
  {
    id: 'lottery_fraud',
    label: 'Lottery Fraud',
    weight: 30,
    patterns: [
      /\blottery\b/i,
      /\bjackpot\b/i,
      /\bcongratulations.*won\b/i,
      /\blucky\s*(draw|winner)\b/i,
      /\bkbc\b/i,
      /\bprize\s*(money|won|claim)\b/i,
      /\bwon\s*(rs\.?|₹|inr)?\s*\d[\d,\s]*(lakh|crore|000)\b/i,
    ],
    explanation: 'Claims that you won a lottery, KBC prize, or lucky draw without entering one are classic advance-fee and credential-harvesting scams.',
    action: 'Ignore and delete unsolicited prize messages. Do not pay any "processing fee" or share bank details.',
  },
  {
    id: 'fake_customer_care',
    label: 'Fake Customer Care',
    weight: 24,
    patterns: [
      /\bcustomer\s*(care|support|helpline)\b/i,
      /\bhelpline\s*(number|no\.?)\s*[:\-]?\s*(\+?91[\s\-]?)?[6-9]\d{9}\b/i,
      /\bcall\s*(this|our|urgent|immediately)?\s*(number|no\.?|agent|executive)\b/i,
      /\btoll[\s\-]?free\b/i,
      /\bsupport\s*executive\b/i,
      /\brefund\s*(department|desk|helpline)\b/i,
    ],
    explanation: 'Fraudsters often post fake mobile numbers pretending to be bank or UPI customer care. Real official helplines are listed inside the official app or bank website.',
    action: 'Never call phone numbers sent via SMS, WhatsApp, or search ads. Open your official UPI/bank app to reach verified support.',
  },
  {
    id: 'otp_theft',
    label: 'OTP Theft',
    weight: 36,
    patterns: [
      /\botp\b/i,
      /\bone[\s\-]?time[\s\-]?password\b/i,
      /\bshare\s*(the\s*)?(code|otp|verification)\b/i,
      /\bforward\s*(this\s*)?(sms|code|otp|message)\b/i,
      /\bread\s*(out\s*)?(the\s*)?(code|otp)\b/i,
      /\bverification\s*code\b/i,
    ],
    explanation: 'Requests to share, read out, or forward a One-Time Password (OTP) are a critical indicator of account takeover or unauthorized payment fraud.',
    action: 'NEVER share an OTP with anyone—not even someone claiming to be from your bank, RBI, NPCI, or police.',
  },
  {
    id: 'upi_pin_request',
    label: 'UPI PIN Request',
    weight: 38,
    patterns: [
      /\bupi\s*pin\b/i,
      /\benter\s*(your\s*)?(4|6)[\s\-]?digit\s*pin\b/i,
      /\bshare\s*(your\s*)?pin\b/i,
      /\bmpin\b/i,
      /\batm\s*pin\b/i,
      /\bpin\s*to\s*(receive|get|accept|verify)\b/i,
    ],
    explanation: 'You NEVER need to enter your UPI PIN, MPIN, or ATM PIN to receive money or verify your account. A PIN is only ever used to authorize money leaving your account.',
    action: 'Stop immediately. Do not enter your UPI PIN for any refund, prize, or incoming payment claim.',
  },
  {
    id: 'qr_code_scam',
    label: 'QR Code Scam',
    weight: 30,
    patterns: [
      /\bscan\s*(this|the)?\s*qr\b/i,
      /\bqr\s*(code)?\s*(to\s*)?(receive|get|refund|claim|accept)\b/i,
      /\bqr\s*scam\b/i,
      /\bsend\s*qr\b/i,
      /\bupi:\/\/pay\b/i,
    ],
    explanation: 'Scammers claim you must scan a QR code to "receive" money (e.g., on marketplace deals or refunds). Scanning a payment QR code initiates a debit, never a credit.',
    action: 'Never scan a QR code or enter your PIN to receive money. Share only your UPI ID or check bank statements directly.',
  },
  {
    id: 'phishing_links',
    label: 'Phishing Links',
    weight: 28,
    patterns: [
      /https?:\/\/\S+/i,
      /\b(bit\.ly|tinyurl\.com|cutt\.ly|rb\.gy|t\.co|is\.gd|shorturl\.at)\/\S*/i,
      /\b(click\s*here|tap\s*link|open\s*link|verify\s*link|login\s*now)\b/i,
      /\.(xyz|top|tk|ml|ga|cf|buzz|click|loan|icu|shop|info)\b/i,
    ],
    explanation: 'Unsolicited links—especially shortened URLs or unusual domain extensions—frequently lead to fake bank/UPI login pages designed to steal credentials.',
    action: 'Do not click links in unexpected messages. Type official bank URLs manually or use official mobile apps.',
  },
  {
    id: 'kyc_update_fraud',
    label: 'KYC Update Fraud',
    weight: 32,
    patterns: [
      /\bkyc\b/i,
      /\be[\s\-]?kyc\b/i,
      /\baccount\s*(will\s*be\s*)?(blocked|suspended|deactivated|frozen|closed)\b/i,
      /\bpan\s*(card)?\s*(update|link|expired|blocked)\b/i,
      /\baadhaar\s*(update|link|verify)\b/i,
      /\bsim\s*(block|deactivat|suspend)\b/i,
      /\bre[\s\-]?verify\s*(your\s*)?(account|bank|upi|wallet)\b/i,
    ],
    explanation: 'Urgent threats that your bank account, wallet, SIM, or PAN will be blocked unless you update KYC via a link or phone call are a top Indian UPI fraud tactic.',
    action: 'Banks do not threaten immediate blocking through random SMS/WhatsApp links. Check KYC status only inside your official app or branch.',
  },
  {
    id: 'screen_sharing_fraud',
    label: 'Screen-Sharing Fraud',
    weight: 40,
    patterns: [
      /\banydesk\b/i,
      /\bteamviewer\b/i,
      /\bquicksupport\b/i,
      /\brustdesk\b/i,
      /\bscreen\s*share\b/i,
      /\bremote\s*(access|control|app|support)\b/i,
      /\binstall\s*(this\s*)?apk\b/i,
      /\.apk\b/i,
    ],
    explanation: 'Apps like AnyDesk, TeamViewer, QuickSupport, or sideloaded APKs let scammers view your screen, capture OTPs, and control your UPI apps remotely.',
    action: 'Never install remote-access apps or `.apk` files sent by strangers or callers. Uninstall them immediately if already installed.',
  },
  {
    id: 'fake_payment_screenshot',
    label: 'Fake Payment Screenshot',
    weight: 22,
    patterns: [
      /\bscreenshot\b/i,
      /\bpayment\s*done\s*check\b/i,
      /\bsent\s*by\s*mistake\b/i,
      /\bwrongly\s*(sent|transferred|credited)\b/i,
      /\breturn\s*(the\s*)?(extra\s*)?money\b/i,
      /\bcheck\s*sms\s*later\b/i,
      /\bnetwork\s*issue.*confirm\b/i,
    ],
    explanation: 'Scammers fabricate fake payment screenshots or SMS alerts and claim they paid you by mistake, pressuring you to "return" real money.',
    action: 'Never rely on screenshots or SMS alone. Always verify the actual balance and transaction entry inside your official bank or UPI app.',
  },
  {
    id: 'collect_request_scam',
    label: 'Collect Request Scam',
    weight: 30,
    patterns: [
      /\bcollect\s*request\b/i,
      /\bapprove\s*(the\s*)?(request|payment|mandate)\b/i,
      /\baccept\s*(to\s*)?receive\b/i,
      /\bautopay\b/i,
      /\bmandate\b/i,
      /\brequest\s*(of|for)\s*(rs\.?|₹|inr)\b/i,
      /\bdecline\s*or\s*pay\b/i,
    ],
    explanation: 'Approving a UPI collect request or AutoPay mandate sends money OUT of your account—it is never required to receive a refund or buyer payment.',
    action: 'Decline unexpected collect requests and unknown AutoPay mandates immediately inside your UPI app.',
  },
  {
    id: 'impersonation_fraud',
    label: 'Impersonation Fraud',
    weight: 28,
    patterns: [
      /\b(rbi|npci|cyber\s*cell|police|income\s*tax|customs|cbi)\b/i,
      /\bdigital\s*arrest\b/i,
      /\belectricity\s*(bill|disconnect|power\s*cut)\b/i,
      /\barmy\s*(officer|man|jawan)\b/i,
      /\bpart[\s\-]?time\s*job\b/i,
      /\bwork\s*from\s*home.*earn\b/i,
      /\btask\s*(commission|prepaid|telegram)\b/i,
      /\bparcel\s*(seized|customs|held)\b/i,
    ],
    explanation: 'Fraudsters impersonate government agencies, police, army officers, utility boards, or recruiters to create fear or excitement and rush you into paying.',
    action: 'Pause and verify independently using official government portals or contact numbers. Never transfer money under threat or urgency.',
  },
];

const URGENCY_PATTERNS = [
  /\burgent(ly)?\b/i,
  /\bimmediately\b/i,
  /\bwithin\s*\d+\s*(min|minute|hour|hr|hrs)\b/i,
  /\btoday\s*only\b/i,
  /\blast\s*(warning|chance|notice)\b/i,
  /\bexpires?\s*(soon|today|tonight)\b/i,
  /\bdo\s*not\s*tell\s*anyone\b/i,
  /\bact\s*now\b/i,
];

const BRAND_SPOOF_KEYWORDS = ['sbi', 'hdfc', 'icici', 'axis', 'kotak', 'pnb', 'paytm', 'phonepe', 'gpay', 'googlepay', 'bhim', 'npci', 'rbi', 'upi', 'kyc', 'yono'];
const OFFICIAL_DOMAINS = [
  'cybercrime.gov.in',
  'npci.org.in',
  'rbi.org.in',
  'onlinesbi.sbi',
  'hdfcbank.com',
  'icicibank.com',
  'axisbank.com',
  'kotak.com',
  'paytm.com',
  'phonepe.com',
  'pay.google.com',
  'bhimupi.org.in',
];

const SHORTENER_HOSTS = ['bit.ly', 'tinyurl.com', 'cutt.ly', 'rb.gy', 't.co', 'is.gd', 'shorturl.at', 'ow.ly', 'rebrand.ly'];
const SUSPICIOUS_TLDS = ['.xyz', '.top', '.tk', '.ml', '.ga', '.cf', '.buzz', '.click', '.loan', '.icu', '.vip', '.work', '.monster'];

function extractUrls(text) {
  const matches = text.match(/https?:\/\/[^\s<>"{}|\\^`\[\]]+/gi) || [];
  const upiMatches = text.match(/upi:\/\/[^\s<>"{}|\\^`\[\]]+/gi) || [];
  return [...new Set([...matches, ...upiMatches])];
}

function analyzeUrl(rawUrl) {
  const flags = [];
  let riskDelta = 0;

  if (/^upi:\/\//i.test(rawUrl)) {
    const isPay = /^upi:\/\/pay/i.test(rawUrl);
    const hasAm = /[?&]am=([^&]+)/i.exec(rawUrl);
    const hasPn = /[?&]pn=([^&]+)/i.exec(rawUrl);
    const hasPa = /[?&]pa=([^&]+)/i.exec(rawUrl);
    flags.push('Contains a UPI deep-link intent URI (initiates a payment app flow).');
    if (isPay && hasAm) {
      flags.push(`Pre-filled debit amount detected: ₹${decodeURIComponent(hasAm[1])}`);
      riskDelta += 14;
    }
    if (hasPa) flags.push(`Payee VPA: ${decodeURIComponent(hasPa[1])}`);
    if (hasPn) flags.push(`Payee label: ${decodeURIComponent(hasPn[1])}`);
    riskDelta += 18;
    return { url: rawUrl, host: 'upi://intent', flags, riskDelta, isOfficialKnown: false };
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { url: rawUrl, host: 'invalid', flags: ['Malformed URL format.'], riskDelta: 20, isOfficialKnown: false };
  }

  const host = parsed.hostname.toLowerCase();
  const isOfficialKnown = OFFICIAL_DOMAINS.some((d) => host === d || host.endsWith('.' + d));

  if (isOfficialKnown) {
    flags.push('Matches a commonly known official domain (still verify spelling and page certificate in your browser).');
    return { url: rawUrl, host, flags, riskDelta: -8, isOfficialKnown: true };
  }

  if (parsed.protocol === 'http:') {
    flags.push('Uses insecure HTTP (no TLS encryption).');
    riskDelta += 12;
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    flags.push('Uses a raw IP address instead of a legitimate domain name.');
    riskDelta += 28;
  }
  if (rawUrl.includes('@')) {
    flags.push('Contains "@" symbol in URL, which can disguise the true destination host.');
    riskDelta += 22;
  }
  if (SHORTENER_HOSTS.some((s) => host === s || host.endsWith('.' + s))) {
    flags.push('Uses a URL shortener that hides the actual destination website.');
    riskDelta += 22;
  }
  if (SUSPICIOUS_TLDS.some((tld) => host.endsWith(tld))) {
    flags.push('Uses a top-level domain frequently abused in phishing campaigns.');
    riskDelta += 20;
  }
  if (host.split('.').length >= 4) {
    flags.push('Has unusually many subdomains (possible impersonation tactic).');
    riskDelta += 14;
  }
  if (BRAND_SPOOF_KEYWORDS.some((kw) => host.includes(kw))) {
    flags.push('Domain references a banking/UPI brand but is not on the known official domain list (possible lookalike/typosquatting).');
    riskDelta += 28;
  }
  if (/kyc|verify|refund|reward|cashback|login|update|secure|blocked|claim/i.test(host + parsed.pathname)) {
    flags.push('URL contains high-risk action keywords (e.g., kyc, verify, refund, claim).');
    riskDelta += 18;
  }

  return { url: rawUrl, host, flags, riskDelta, isOfficialKnown: false };
}

function analyzeMessage(inputText, sourceType = 'sms') {
  const text = String(inputText || '').trim();
  if (!text) {
    return {
      riskLevel: 'LOW RISK',
      riskScore: 0,
      sourceType,
      detectedCategories: [],
      suspiciousKeywords: [],
      explanations: ['No message text was provided to inspect.'],
      recommendedSteps: ['Paste the complete SMS, WhatsApp text, payment request, or URL to run an advisory scan.'],
      urlAnalysis: [],
      advisoryDisclaimer: ADVISORY_DISCLAIMER,
    };
  }

  let score = 0;
  const detectedCategories = [];
  const suspiciousKeywordsSet = new Set();
  const explanations = [];
  const recommendedStepsSet = new Set();

  for (const rule of SCAM_RULES) {
    const matchedKeywords = [];
    for (const pattern of rule.patterns) {
      const m = text.match(pattern);
      if (m) {
        matchedKeywords.push(m[0].trim());
      }
    }
    if (matchedKeywords.length > 0) {
      detectedCategories.push(rule.label);
      matchedKeywords.forEach((kw) => suspiciousKeywordsSet.add(kw));
      // Diminishing bonus for multiple matches in same category
      const categoryContribution = rule.weight + Math.min(matchedKeywords.length - 1, 2) * 5;
      score += categoryContribution;
      explanations.push(`${rule.label}: ${rule.explanation}`);
      recommendedStepsSet.add(rule.action);
    }
  }

  // Urgency / pressure language amplifier
  const urgencyMatches = [];
  for (const up of URGENCY_PATTERNS) {
    const m = text.match(up);
    if (m) {
      urgencyMatches.push(m[0].trim());
      suspiciousKeywordsSet.add(m[0].trim());
    }
  }
  if (urgencyMatches.length > 0) {
    score += 10 + Math.min(urgencyMatches.length - 1, 2) * 4;
    explanations.push('Urgency / Pressure Tactics: Scammers create artificial deadlines or fear to stop you from pausing and verifying.');
    recommendedStepsSet.add('Pause before acting. Genuine banks and agencies do not force split-second decisions via text messages.');
  }

  // URL analysis
  const extractedUrls = extractUrls(text);
  const urlAnalysis = [];
  if (sourceType === 'url' && extractedUrls.length === 0) {
    const candidate = /^https?:\/\//i.test(text) ? text : `https://${text}`;
    extractedUrls.push(candidate);
  }
  for (const u of extractedUrls.slice(0, 5)) {
    const res = analyzeUrl(u);
    urlAnalysis.push(res);
    score += res.riskDelta;
    if (res.riskDelta >= 18 && !detectedCategories.includes('Phishing Links')) {
      detectedCategories.push('Phishing Links');
    }
    res.flags.forEach((f) => {
      if (!res.isOfficialKnown) {
        explanations.push(`URL Check (${res.host}): ${f}`);
      }
    });
  }

  // Bonus combination penalty: e.g. link + OTP/PIN or urgency + KYC/customer care
  if (detectedCategories.length >= 2) {
    score += 10;
  }
  if (detectedCategories.length >= 3) {
    score += 10;
  }

  // Clamp 0..99 (never 100% absolute certainty claim, and avoid misleading 0% "safe" claims)
  const riskScore = Math.max(0, Math.min(99, Math.round(score)));

  let riskLevel = 'LOW RISK';
  if (riskScore >= 60) {
    riskLevel = 'HIGH RISK';
    recommendedStepsSet.add('Do NOT click links, share OTP/PIN, or approve any payment request.');
    recommendedStepsSet.add('If you already lost money, immediately call 1930 and file at https://cybercrime.gov.in/.');
    recommendedStepsSet.add('Block the sender and notify your bank using official in-app customer support.');
  } else if (riskScore >= 25) {
    riskLevel = 'MEDIUM RISK';
    recommendedStepsSet.add('Independently verify the claim through your official bank or UPI app before responding.');
    recommendedStepsSet.add('Avoid tapping embedded links or calling phone numbers contained in the message.');
  } else {
    recommendedStepsSet.add('Even though no strong indicators matched, treat unsolicited requests cautiously.');
    recommendedStepsSet.add('Confirm sender identity through an independent official channel before sharing details or paying.');
    if (explanations.length === 0) {
      explanations.push('No obvious scam keywords or high-risk URL patterns were matched by automated rules. Automated checks cannot detect every new or sophisticated scam.');
    }
  }

  return {
    riskLevel,
    riskScore,
    sourceType,
    detectedCategories,
    suspiciousKeywords: [...suspiciousKeywordsSet].slice(0, 18),
    explanations,
    recommendedSteps: [...recommendedStepsSet],
    urlAnalysis,
    advisoryDisclaimer: ADVISORY_DISCLAIMER,
  };
}

module.exports = { analyzeMessage, ADVISORY_DISCLAIMER };
