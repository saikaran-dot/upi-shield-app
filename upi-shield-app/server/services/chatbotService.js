/**
 * Interactive UPI Safety Assistant Chatbot Service
 * Provides accurate, safety-first guidance grounded in official Indian digital payment practices.
 */

const INTENTS = [
  {
    keys: ['shared otp', 'gave otp', 'told otp', 'otp leak', 'otp scam', 'share otp'],
    reply: `**If you shared your OTP, act immediately:**

1. **Freeze/Block your account & cards right away** using your bank's official app or official customer care number.
2. **Call the National Cyber Crime Helpline: 1930** (available 24×7 in India) within the golden hour to help freeze fraudulent fund movement.
3. **Report online** at https://cybercrime.gov.in/ with transaction reference numbers (UTR), timestamps, and screenshots.
4. **Reset your UPI PIN, net-banking password, and app lock**, and check for any unauthorized AutoPay mandates.
5. Remember: Never share any follow-up OTP with someone claiming they can "reverse" the transaction.`,
    quickActions: ['Emergency Help Center', 'Document Incident Report'],
  },
  {
    keys: ['unauthorized', 'money deducted', 'lost money', 'fraud happened', 'stolen', 'scammed', 'debited'],
    reply: `**Immediate steps after an unauthorized UPI transaction:**

1. **Notify your bank & UPI app immediately** (GPay, PhonePe, Paytm, BHIM) via in-app "Report a problem / Dispute".
2. **Call 1930** immediately and keep your 12-digit UTR/RRN, bank account number, date, time, and debited amount handy.
3. **File an official complaint** at https://cybercrime.gov.in/.
4. **Preserve evidence**: save transaction receipts, SMS alerts, call logs, and chat screenshots—do not delete the conversation yet.
5. **Secure your device**: change UPI PINs, uninstall unknown apps (especially AnyDesk/TeamViewer), and check SMS forwarding settings.`,
    quickActions: ['Emergency Help Center', 'Document Incident Report'],
  },
  {
    keys: ['qr', 'scan', 'receive money qr', 'qr code'],
    reply: `**Can someone steal money using a QR code?**

- **Yes, if you scan THEIR QR code thinking you will receive money.** Scanning a UPI payment QR code and entering your UPI PIN *always sends money OUT* of your account—it is never required to receive funds.
- **Sharing your own receive QR** only exposes your UPI ID/name so others can send money to you.
- **Safety rule:** Verify the recipient name shown on your UPI app screen before authorizing, inspect unexpected QR codes with our **QR Code Safety Inspector**, and NEVER enter your UPI PIN to accept money or refunds.`,
    quickActions: ['Open QR Safety Module', 'Try Simulation Lab'],
  },
  {
    keys: ['cashback', 'scratch card', 'reward', 'bonus', 'lottery', 'prize', 'kbc'],
    reply: `**How to identify fake cashback & lottery messages:**

- **Too-good-to-be-true amounts** (e.g., "Won ₹25,00,000" or "Claim ₹4,999 cashback now").
- **External links or QR codes** asking you to tap, log in, or scan to receive money.
- **UPI PIN or processing fee requests**—legitimate cashback credits automatically inside your UPI app with zero PIN entry.
- **Urgency threats** ("Expires in 10 minutes!").

Paste the suspicious message into the **AI Scam Detector** for an instant advisory breakdown.`,
    quickActions: ['Open Scam Detector'],
  },
  {
    keys: ['upi pin', 'pin', 'mpin', 'entered pin'],
    reply: `**Golden Rule of UPI PIN Protection:**

- Your **UPI PIN is strictly for debiting (sending) money** or checking balance inside your official UPI app.
- **NEVER enter your UPI PIN** to receive a refund, accept a buyer's payment, claim cashback, or complete KYC.
- Avoid obvious PINs (birth year, 1234, 0000, repeating digits).
- Change your PIN immediately if anyone glimpsed it or if you installed a screen-sharing app.`,
    quickActions: ['Learning Hub: UPI PIN Protection'],
  },
  {
    keys: ['kyc', 'account block', 'pan card', 'aadhaar', 'suspended', 'deactivated'],
    reply: `**How Fake KYC Update Scams Work:**

Fraudsters send alarming SMS/WhatsApp messages claiming your bank account, SIM, PAN, or UPI ID will be blocked today unless you tap a link or call a number.

**What to do instead:**
- Do **NOT** tap links or call phone numbers in the message.
- Open your official bank app or visit your branch directly to check your real KYC status.
- Never install .apk files or remote-access apps sent by "KYC executives."`,
    quickActions: ['Open Scam Detector', 'Alerts Feed'],
  },
  {
    keys: ['anydesk', 'teamviewer', 'quicksupport', 'screen share', 'remote', 'apk'],
    reply: `**Screen-Sharing & Malicious APK Scams:**

Apps like **AnyDesk, TeamViewer, QuickSupport**, or unsolicited .apk files give scammers live view/control of your phone—allowing them to read OTPs, capture your UPI PIN, and trigger transfers.

**If already installed:**
1. Turn off mobile data / Wi-Fi immediately.
2. Uninstall the remote-access app or suspicious APK.
3. Reconnect only on a trusted network, change your UPI PIN & banking passwords, and check recent bank statements.
4. Report any unauthorized transaction to your bank and call **1930**.`,
    quickActions: ['Emergency Help Center'],
  },
  {
    keys: ['collect request', 'autopay', 'mandate', 'approve request'],
    reply: `**Understanding Collect Requests & AutoPay Mandates:**

A UPI **collect request** or **AutoPay mandate** asks *you* to pay someone. Accepting one and entering your UPI PIN debits your bank account.

- Always check **who** sent the request and **why** inside your app.
- Decline unsolicited requests immediately.
- Periodically review **AutoPay / Mandates** in your UPI app settings and revoke any subscription you don't recognize.`,
    quickActions: ['Open Simulation Lab'],
  },
  {
    keys: ['screenshot', 'wrongly sent', 'mistake', 'refund'],
    reply: `**Fake Payment Screenshot Scam:**

Fraudsters show an edited payment screenshot or spoofed SMS claiming they paid you (or paid extra by mistake), then pressure you to "return" the money immediately.

- **Never trust screenshots or SMS alone.**
- Open your official bank/UPI app and confirm the **actual credited entry and updated balance**.
- If money genuinely arrived by mistake from an unknown person, ask them to raise a formal reversal request through their bank rather than transferring to a different UPI ID.`,
    quickActions: ['Open Learning Hub'],
  },
  {
    keys: ['1930', 'cybercrime', 'helpline', 'report', 'police', 'complaint'],
    reply: `**Official Emergency & Reporting Contacts (India):**

- **National Cyber Crime Helpline:** **1930** (24×7, call immediately for financial fraud)
- **Official Portal:** https://cybercrime.gov.in/
- **Bank & UPI App Support:** Always use the help center inside your official bank/UPI app.

You can also use our **Fraud Reporting Module** to organize incident details and export a clean PDF summary before filing your official complaint. (Note: documenting inside UPI SHIELD does not automatically submit a police complaint.)`,
    quickActions: ['Emergency Help Center', 'Document Incident Report'],
  },
  {
    keys: ['sim swap', 'no signal', 'network gone', 'sim'],
    reply: `**SIM Swapping Awareness:**

If your phone suddenly loses mobile network for an unusual duration without a known outage, scammers may have fraudulently reissued your SIM to intercept OTPs.

- Contact your telecom operator immediately from another phone.
- Alert your bank to temporarily freeze UPI / net banking.
- Use strong app locks and avoid sharing personal identity documents on unverified links.`,
    quickActions: ['Open Learning Hub'],
  },
  {
    keys: ['safe', 'protect', 'tips', 'best practice', 'prevent', 'how can i stay safe', 'secure'],
    reply: `**Top 7 Ways to Keep Your UPI Payments Safe:**

1. Remember: **UPI PIN = sending money, NEVER receiving money.**
2. Never share **OTP, PIN, CVV, or banking passwords** with anyone.
3. Ignore unexpected **cashback, lottery, KYC-block, or job-task** messages.
4. Never scan a QR code or approve a collect request to receive payments.
5. Never install **AnyDesk / TeamViewer / unknown APK** files.
6. Verify recipient name on screen and check real bank app balance—not screenshots.
7. Enable phone biometrics + UPI app lock, and keep **1930** saved for emergencies.`,
    quickActions: ['Take Cybersecurity Quiz', 'Open Learning Hub'],
  },
];

function getChatbotReply(message) {
  const q = String(message || '').trim().toLowerCase();
  if (!q) {
    return {
      reply: 'Hi! I am the **UPI SHIELD Safety Assistant**. Ask me anything about OTP scams, QR code safety, fake cashback messages, screen-sharing fraud, or what to do after an unauthorized transaction.',
      quickActions: ['What if I shared my OTP?', 'Can someone steal money via QR?', 'How to spot fake cashback?'],
      disclaimer: 'Educational guidance only. For emergencies in India, call 1930 or visit https://cybercrime.gov.in/.',
    };
  }

  let best = null;
  let bestScore = 0;

  for (const intent of INTENTS) {
    let score = 0;
    for (const kw of intent.keys) {
      if (q.includes(kw)) score += kw.split(' ').length + 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = intent;
    }
  }

  if (best && bestScore > 0) {
    return {
      reply: best.reply,
      quickActions: best.quickActions || [],
      disclaimer: 'Educational guidance only—always verify urgent issues directly with your bank, 1930, or https://cybercrime.gov.in/.',
    };
  }

  return {
    reply: `I didn't find an exact match for that question, but here are key safety reminders:

- Never enter your **UPI PIN** or share an **OTP** to receive money, cashback, or refunds.
- Don't click links in unexpected SMS/WhatsApp messages—use the **AI Scam Detector** to inspect them.
- For unauthorized transactions in India, immediately notify your bank, call **1930**, and file at https://cybercrime.gov.in/.

Try asking: *"What should I do if I shared my OTP?"*, *"Can someone steal money using my QR code?"*, or *"How do I identify fake KYC messages?"*`,
    quickActions: ['Open Scam Detector', 'Emergency Help Center'],
    disclaimer: 'Educational guidance only. Never share OTPs, UPI PINs, or banking passwords in this chat.',
  };
}

module.exports = { getChatbotReply };
