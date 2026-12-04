export interface ExamCustomerItem {
  sku: string;
  barcode?: string;
  qty: number;
  label: string;
  unitPrice: number;
  noBarcode?: boolean;
}

export interface ExamCustomerTender {
  kind:
    | "CASH"
    | "GCASH"
    | "MAYA"
    | "CREDIT_CARD"
    | "GIFT_CARD"
    | "GC"
    | "COUPON"
    | "CREDIT_MEMO"
    | "SULIT_COINS";
  amount?: number;
  reference?: string;
  slipAuth?: string;
  slipInvoice?: string;
}

export interface ExamCustomerEvent {
  say?: string;
  hands?: ExamCustomerItem[];
  tender?: ExamCustomerTender;
  shows?: "LNC_CARD" | "LNQR_QR" | "PWD_ID" | "SENIOR_ID" | "RECEIPT" | "TIN_INFO";
  note?: string;
  triggerAfterAction?: string;
  triggerAfterCount?: number;
}

export interface ExamMilestone {
  id: string;
  action: string;
  expectedData?: string | number;
  label: string;
  points: number;
  critical?: boolean;
}

export interface PracticalExamCase {
  id: string;
  caseNumber?: number;
  title: string;
  customerName: string;
  customerAvatar?: string;
  customerQuote: string;
  difficulty: 1 | 2 | 3;
  targetSeconds: number;
  modulesCovered: string[];
  events: ExamCustomerEvent[];
  milestones: ExamMilestone[];
  finalChecks: {
    minLineItems?: number;
    tenderMethod?: string;
    expectedTenderAmount?: number;
    expectedChange?: number;
    loyaltyType?: "NONE" | "LNC" | "LNQR";
    voidPerformed?: boolean;
    discountType?: string;
    isZeroRated?: boolean;
  };
}

export interface PracticalExamSession {
  sessionId: string;
  totalTimeLimitSeconds: number;
  passingScore: number;
  cases: PracticalExamCase[];
}

export const PRACTICAL_CASE_POOL: PracticalExamCase[] = [
  // 1. Shift Opening (Fixed opening case)
  {
    id: "case-open-shift",
    title: "Morning Shift Opening & Cashier Sign-In",
    customerName: "Store Supervisor",
    customerQuote: "Good morning! First, verify the terminal date and time on the Start of Day screen.",
    difficulty: 1,
    targetSeconds: 60,
    modulesCovered: ["mod-2"],
    events: [
      {
        say: "Good morning! First, verify the terminal date and time on the Start of Day screen.",
        note: "Check the User icon in the top-right header if you need your assigned POS UserName and Password.",
      },
      {
        triggerAfterAction: "VERIFY_DATE_YES",
        say: "Date and time verified. Now close the Start of Day window and reload into User Login.",
      },
      {
        triggerAfterAction: "RELOAD_POS_LOGIN",
        say: "Sign in with your POS UserName and Password to open your register (check the User icon in the top-right header if you need your POS credentials).",
      },
    ],
    milestones: [
      { id: "m-sod-yes", action: "VERIFY_DATE_YES", label: "Verify Date & Time [Yes]", points: 10 },
      { id: "m-sod-close", action: "CLOSE_SOD_WINDOW", label: "Close SOD Setup Window", points: 10 },
      { id: "m-pos-reload", action: "RELOAD_POS_LOGIN", label: "Reload POS Reloader", points: 10 },
      { id: "m-login", action: "LOGIN_SUBMIT", label: "Cashier Sign-In", points: 30, critical: true },
    ],
    finalChecks: {},
  },

  // 2. Simple Cash Sale with ₱500 bill
  {
    id: "case-simple-cash",
    title: "Quick Cash Sale: NBS Classic Spiral Notebook",
    customerName: "Maria Santos",
    customerQuote: "Hi! I'd like to buy this NBS Classic spiral notebook, please.",
    difficulty: 1,
    targetSeconds: 45,
    modulesCovered: ["mod-4", "mod-8"],
    events: [
      {
        say: "Hi! I'd like to buy this NBS Classic spiral notebook, please.",
        hands: [
          { sku: "NBS-BK-001", barcode: "NBS-BK-001", qty: 1, label: "NBS Classic Notebook Spiral 80L", unitPrice: 35.0 },
        ],
      },
      {
        triggerAfterAction: "ADD_ITEM",
        say: "That's all for me - no loyalty card. Here's ₱500 cash.",
        tender: { kind: "CASH", amount: 500 },
      },
    ],
    milestones: [
      { id: "m-scan", action: "ADD_ITEM", expectedData: "NBS-BK-001", label: "Scan NBS-BK-001", points: 15, critical: true },
      { id: "m-f4-1", action: "GO_PAYMENT", label: "Press F4 Payment", points: 5 },
      { id: "m-bb-cancel", action: "CONFIRM_BEST_BUY", label: "Dismiss Bonus Buy (Alt+B)", points: 10 },
      { id: "m-f4-2", action: "GO_PAYMENT", label: "Open Choose Option", points: 5 },
      { id: "m-opt-none", action: "CHOOSE_LNQR_OPTION", expectedData: 1, label: "Select 1. None", points: 10 },
      { id: "m-tender", action: "SUBMIT_CASH_TENDER", label: "Tender ₱500 Cash", points: 15, critical: true },
    ],
    finalChecks: {
      minLineItems: 1,
      tenderMethod: "CASH",
      expectedTenderAmount: 500,
      expectedChange: 465.0,
      loyaltyType: "NONE",
    },
  },

  // 3. Multi-Quantity Sale (F3 Quantity)
  {
    id: "case-qty-pens",
    title: "Multi-Pack Sale: 3x Pilot G-Tec Gel Pens",
    customerName: "Carlo Reyes",
    customerQuote: "Hello! Our group needs 3 pieces of this Pilot G-Tec gel pen.",
    difficulty: 1,
    targetSeconds: 50,
    modulesCovered: ["mod-4", "mod-8"],
    events: [
      {
        say: "Hello! Our group needs 3 pieces of this Pilot G-Tec gel pen.",
        hands: [
          { sku: "NBS-PEN-002", barcode: "NBS-PEN-002", qty: 3, label: "Pilot G-Tech 0.3 Black Gel Pen", unitPrice: 85.0 },
        ],
      },
      {
        triggerAfterAction: "ADD_ITEM",
        say: "Great, that's all! No loyalty card. Here's a ₱500 bill.",
        tender: { kind: "CASH", amount: 500 },
      },
    ],
    milestones: [
      { id: "m-qty-mode", action: "SET_QTY_MODE", label: "Press F3 Quantity", points: 10 },
      { id: "m-qty-val", action: "CONFIRM_QTY", expectedData: 3, label: "Set Quantity to 3", points: 10, critical: true },
      { id: "m-scan-pen", action: "ADD_ITEM", expectedData: "NBS-PEN-002", label: "Scan NBS-PEN-002", points: 10, critical: true },
      { id: "m-f4-1", action: "GO_PAYMENT", label: "Press F4 Payment", points: 5 },
      { id: "m-bb-cancel", action: "CONFIRM_BEST_BUY", label: "Dismiss Bonus Buy", points: 5 },
      { id: "m-f4-2", action: "GO_PAYMENT", label: "Open Choose Option", points: 5 },
      { id: "m-opt-none", action: "CHOOSE_LNQR_OPTION", expectedData: 1, label: "Choose 1. None", points: 5 },
      { id: "m-cash", action: "SUBMIT_CASH_TENDER", label: "Tender ₱500 Cash", points: 10, critical: true },
    ],
    finalChecks: {
      minLineItems: 1,
      tenderMethod: "CASH",
      expectedTenderAmount: 500,
      expectedChange: 245.0,
    },
  },

  // 4. Missing Barcode: F2 Product Lookup
  {
    id: "case-lookup-calc",
    title: "Missing Barcode Lookup: Casio Calculator",
    customerName: "Elena Cruz",
    customerQuote: "Excuse me, the barcode sticker on this Casio Scientific Calculator was scratched off. Can you look it up and ring it in?",
    difficulty: 2,
    targetSeconds: 65,
    modulesCovered: ["mod-3", "mod-8"],
    events: [
      {
        say: "Excuse me, the barcode sticker on this Casio Scientific Calculator was scratched off. Can you look it up and ring it in?",
        hands: [
          { sku: "NBS-CAL-005", qty: 1, label: "Casio Scientific Calculator", unitPrice: 420.0, noBarcode: true },
        ],
      },
      {
        triggerAfterAction: "ADD_ITEM",
        say: "Thanks for finding it! No loyalty card - here's ₱500 cash.",
        tender: { kind: "CASH", amount: 500 },
      },
    ],
    milestones: [
      { id: "m-f2-lookup", action: "LOOKUP", label: "Press F2 Lookup", points: 15, critical: true },
      { id: "m-query", action: "LOOKUP_QUERY", label: "Search for 'casio' / 'calculator'", points: 15, critical: true },
      { id: "m-add-item", action: "ADD_ITEM", expectedData: "NBS-CAL-005", label: "Add Casio Calculator", points: 15, critical: true },
      { id: "m-f4-1", action: "GO_PAYMENT", label: "Press F4 Payment", points: 5 },
      { id: "m-bb-cancel", action: "CONFIRM_BEST_BUY", label: "Dismiss Bonus Buy", points: 5 },
      { id: "m-f4-2", action: "GO_PAYMENT", label: "Open Choose Option", points: 5 },
      { id: "m-opt-none", action: "CHOOSE_LNQR_OPTION", expectedData: 1, label: "Select 1. None", points: 5 },
      { id: "m-cash", action: "SUBMIT_CASH_TENDER", label: "Tender ₱500", points: 10 },
    ],
    finalChecks: {
      minLineItems: 1,
      tenderMethod: "CASH",
      expectedChange: 80.0,
    },
  },

  // 5. Physical Laking National Card (Option 2)
  {
    id: "case-loyalty-lnc",
    title: "Laking National Card (LNC) Loyalty Member",
    customerName: "Patricia Lim",
    customerQuote: "Good day! I'd like to buy this Faber-Castell color pencil set.",
    difficulty: 2,
    targetSeconds: 60,
    modulesCovered: ["mod-3", "mod-8"],
    events: [
      {
        say: "Good day! I'd like to buy this Faber-Castell color pencil set.",
        hands: [
          { sku: "NBS-ART-004", barcode: "NBS-ART-004", qty: 1, label: "Faber-Castell Classic Color Pencils 12s", unitPrice: 180.0 },
        ],
      },
      {
        triggerAfterAction: "ADD_ITEM",
        say: "I have my physical Laking National Card to earn points, and I'll pay with ₱500 cash.",
        shows: "LNC_CARD",
        tender: { kind: "CASH", amount: 500 },
      },
    ],
    milestones: [
      { id: "m-scan", action: "ADD_ITEM", expectedData: "NBS-ART-004", label: "Scan NBS-ART-004", points: 10, critical: true },
      { id: "m-f4-1", action: "GO_PAYMENT", label: "Press F4 Payment", points: 5 },
      { id: "m-bb-cancel", action: "CONFIRM_BEST_BUY", label: "Dismiss Bonus Buy", points: 5 },
      { id: "m-f4-2", action: "GO_PAYMENT", label: "Open Choose Option", points: 5 },
      { id: "m-opt-lnc", action: "CHOOSE_LNQR_OPTION", expectedData: 2, label: "Choose 2. Laking National Card", points: 15, critical: true },
      { id: "m-submit-lnc", action: "SUBMIT_LNC", label: "Enter / Confirm LNC Number", points: 15, critical: true },
      { id: "m-cash", action: "SUBMIT_CASH_TENDER", label: "Tender ₱500 Cash", points: 10 },
    ],
    finalChecks: {
      loyaltyType: "LNC",
      tenderMethod: "CASH",
      expectedChange: 320.0,
    },
  },

  // 6. Mobile LNQR Member (Option 3)
  {
    id: "case-loyalty-lnqr",
    title: "Digital LNQR App Member Checkout",
    customerName: "Miguel Tan",
    customerQuote: "Hi! Please ring up this ream of A4 copy paper.",
    difficulty: 2,
    targetSeconds: 60,
    modulesCovered: ["mod-3", "mod-8"],
    events: [
      {
        say: "Hi! Please ring up this ream of A4 copy paper.",
        hands: [
          { sku: "NBS-PAP-003", barcode: "NBS-PAP-003", qty: 1, label: "A4 Copy Paper 80gsm", unitPrice: 240.0 },
        ],
      },
      {
        triggerAfterAction: "ADD_ITEM",
        say: "Here's my NBS Mobile LNQR barcode (20221003LN000004) to earn points, and ₱500 cash.",
        shows: "LNQR_QR",
        tender: { kind: "CASH", amount: 500 },
      },
    ],
    milestones: [
      { id: "m-scan", action: "ADD_ITEM", expectedData: "NBS-PAP-003", label: "Scan NBS-PAP-003", points: 10, critical: true },
      { id: "m-f4-1", action: "GO_PAYMENT", label: "Press F4 Payment", points: 5 },
      { id: "m-bb-cancel", action: "CONFIRM_BEST_BUY", label: "Dismiss Bonus Buy", points: 5 },
      { id: "m-f4-2", action: "GO_PAYMENT", label: "Open Choose Option", points: 5 },
      { id: "m-opt-lnqr", action: "CHOOSE_LNQR_OPTION", expectedData: 3, label: "Choose 3. LNQR / LNQR PLUS", points: 15, critical: true },
      { id: "m-submit-lnqr", action: "SUBMIT_LNQR", expectedData: "20221003LN000004", label: "Scan LNQR Barcode", points: 15, critical: true },
      { id: "m-cash", action: "SUBMIT_CASH_TENDER", label: "Tender ₱500 Cash", points: 10 },
      { id: "m-confirm-lnqr", action: "CONFIRM_LNQR_UPDATED", label: "Confirm 'LNQR Updated' Dialog", points: 10, critical: true },
    ],
    finalChecks: {
      loyaltyType: "LNQR",
      tenderMethod: "CASH",
    },
  },

  // 7. LNQR Sulit Coins Redemption + Cash Balance
  {
    id: "case-sulit-coins",
    title: "LNQR Sulit Coins Redemption & Cash Balance",
    customerName: "Jan Angela",
    customerQuote: "Hi! Please ring up this Casio Scientific Calculator.",
    difficulty: 3,
    targetSeconds: 80,
    modulesCovered: ["mod-8"],
    events: [
      {
        say: "Hi! Please ring up this Casio Scientific Calculator.",
        hands: [
          { sku: "NBS-CAL-005", barcode: "NBS-CAL-005", qty: 1, label: "Casio Scientific Calculator", unitPrice: 420.0 },
        ],
      },
      {
        triggerAfterAction: "ADD_ITEM",
        say: "I have LNQR! I want to redeem ₱29.00 in Sulit Coins first, then pay the remaining ₱391.00 with a ₱500 bill.",
        shows: "LNQR_QR",
        tender: { kind: "CASH", amount: 500 },
      },
    ],
    milestones: [
      { id: "m-scan", action: "ADD_ITEM", expectedData: "NBS-CAL-005", label: "Scan NBS-CAL-005", points: 10, critical: true },
      { id: "m-f4-1", action: "GO_PAYMENT", label: "Press F4 Payment", points: 5 },
      { id: "m-bb-cancel", action: "CONFIRM_BEST_BUY", label: "Dismiss Bonus Buy", points: 5 },
      { id: "m-f4-2", action: "GO_PAYMENT", label: "Open Choose Option", points: 5 },
      { id: "m-opt-3", action: "CHOOSE_LNQR_OPTION", expectedData: 3, label: "Select Option 3 LNQR", points: 10, critical: true },
      { id: "m-submit-qr", action: "SUBMIT_LNQR", label: "Scan LNQR Code", points: 10 },
      { id: "m-pay-card", action: "PAY_CARD", label: "Press F3 Bank Card", points: 10, critical: true },
      { id: "m-sel-sulit", action: "SELECT_CARD_TYPE", expectedData: "LNQR Sulit Coins", label: "Select 'LNQR Sulit Coins'", points: 15, critical: true },
      { id: "m-redeem", action: "REDEEM_SULIT_COINS", expectedData: 29, label: "Redeem ₱29.00 Coins", points: 15, critical: true },
      { id: "m-cash", action: "SUBMIT_CASH_TENDER", label: "Tender Remaining Balance (₱500)", points: 10, critical: true },
      { id: "m-confirm-update", action: "CONFIRM_LNQR_UPDATED", label: "Confirm LNQR Updated", points: 10 },
    ],
    finalChecks: {
      loyaltyType: "LNQR",
      tenderMethod: "CASH",
      expectedChange: 109.0,
    },
  },

  // 8. E-Wallet Payment: GCash
  {
    id: "case-pay-gcash",
    title: "E-Wallet Payment via GCash QR",
    customerName: "Ramon Valdez",
    customerQuote: "Hi! Just this NBS spiral notebook, please.",
    difficulty: 2,
    targetSeconds: 60,
    modulesCovered: ["mod-8"],
    events: [
      {
        say: "Hi! Just this NBS spiral notebook, please.",
        hands: [
          { sku: "NBS-BK-001", barcode: "NBS-BK-001", qty: 1, label: "NBS Classic Notebook Spiral 80L", unitPrice: 35.0 },
        ],
      },
      {
        triggerAfterAction: "ADD_ITEM",
        say: "I'll pay via GCash - here's my payment confirmation for ₱35.00 (Ref: GC88492019). No loyalty card.",
        tender: { kind: "GCASH", amount: 35.0, reference: "GC88492019" },
      },
    ],
    milestones: [
      { id: "m-scan", action: "ADD_ITEM", expectedData: "NBS-BK-001", label: "Scan NBS-BK-001", points: 10, critical: true },
      { id: "m-f4-1", action: "GO_PAYMENT", label: "Press F4 Payment", points: 5 },
      { id: "m-bb-cancel", action: "CONFIRM_BEST_BUY", label: "Dismiss Bonus Buy", points: 5 },
      { id: "m-f4-2", action: "GO_PAYMENT", label: "Open Choose Option", points: 5 },
      { id: "m-opt-none", action: "CHOOSE_LNQR_OPTION", expectedData: 1, label: "Select 1. None", points: 5 },
      { id: "m-f3-card", action: "PAY_CARD", label: "Press F3 Bank Card", points: 10, critical: true },
      { id: "m-sel-gcash", action: "SELECT_CARD_TYPE", expectedData: "GCASH", label: "Select GCASH", points: 15, critical: true },
      { id: "m-tender", action: "CONFIRM_TENDER", label: "Confirm GCash Payment", points: 15, critical: true },
    ],
    finalChecks: {
      tenderMethod: "BANK_CARD",
    },
  },

  // 9. Credit Card Sale with BDO Terminal Slip
  {
    id: "case-pay-credit-card",
    title: "Credit Card Payment with BDO Hypercom Slip",
    customerName: "Atty. Fernando Gomez",
    customerQuote: "Good day! I'd like to purchase this Parker Sonnet Rollerball Pen.",
    difficulty: 2,
    targetSeconds: 70,
    modulesCovered: ["mod-8"],
    events: [
      {
        say: "Good day! I'd like to purchase this Parker Sonnet Rollerball Pen.",
        hands: [
          { sku: "505", barcode: "505", qty: 1, label: "Parker Sonnet Rollerball Pen", unitPrice: 2990.0 },
        ],
      },
      {
        triggerAfterAction: "ADD_ITEM",
        say: "I'll charge this to my BDO Visa Credit Card, please. No loyalty card.",
        tender: { kind: "CREDIT_CARD", amount: 2990.0, slipAuth: "AP8812", slipInvoice: "004921" },
      },
    ],
    milestones: [
      { id: "m-scan", action: "ADD_ITEM", expectedData: "505", label: "Scan Parker Pen (505)", points: 10, critical: true },
      { id: "m-f4-1", action: "GO_PAYMENT", label: "Press F4 Payment", points: 5 },
      { id: "m-bb-cancel", action: "CONFIRM_BEST_BUY", label: "Dismiss Bonus Buy", points: 5 },
      { id: "m-f4-2", action: "GO_PAYMENT", label: "Open Choose Option", points: 5 },
      { id: "m-opt-none", action: "CHOOSE_LNQR_OPTION", expectedData: 1, label: "Select 1. None", points: 5 },
      { id: "m-f3-card", action: "PAY_CARD", label: "Press F3 Bank Card", points: 10, critical: true },
      { id: "m-sel-cc", action: "SELECT_CARD_TYPE", expectedData: "CREDIT CARD", label: "Select CREDIT CARD", points: 10, critical: true },
      { id: "m-swipe-cc", action: "SWIPE_CARD", label: "Enter 16 Zeros (0000000000000000) on Swipe Card", points: 5 },
      { id: "m-confirm-cc", action: "CONFIRM_TENDER", label: "Press H->X for Card Holder, Select BDO Terminal, Input Slip Details & Confirm [Ok]", points: 20, critical: true },
    ],
    finalChecks: {
      tenderMethod: "BANK_CARD",
    },
  },

  // 10. Mid-Sale Correction: Item Void with Manager Override
  {
    id: "case-item-void",
    title: "Mid-Sale Item Cancellation (Item Void - Customer Changed Mind)",
    customerName: "Jessica Lee",
    customerQuote: "Hi! I'd like to buy this spiral notebook and A4 copy paper, please.",
    difficulty: 2,
    targetSeconds: 75,
    modulesCovered: ["mod-4", "mod-8"],
    events: [
      {
        say: "Hi! I'd like to buy this spiral notebook and A4 copy paper, please.",
        hands: [
          { sku: "NBS-BK-001", barcode: "NBS-BK-001", qty: 1, label: "NBS Classic Notebook Spiral 80L", unitPrice: 35.0 },
          { sku: "NBS-PAP-003", barcode: "NBS-PAP-003", qty: 1, label: "A4 Copy Paper 80gsm", unitPrice: 240.0 },
        ],
      },
      {
        triggerAfterAction: "ADD_ITEM",
        triggerAfterCount: 2,
        say: "Wait! Actually, I changed my mind about the A4 Copy Paper - please void it from my bill. I'll just take the notebook.",
      },
      {
        triggerAfterAction: "SCAN_VOID_SKU",
        say: "Thank you for removing the copy paper! No loyalty card - here's ₱100 cash for the notebook.",
        tender: { kind: "CASH", amount: 100 },
      },
    ],
    milestones: [
      { id: "m-scan-1", action: "ADD_ITEM", label: "Scan First Item", points: 5 },
      { id: "m-scan-2", action: "ADD_ITEM", label: "Scan Second Item", points: 5 },
      { id: "m-req-void", action: "ITEM_VOID", label: "Press F7 Item Void", points: 10, critical: true },
      { id: "m-override", action: "CONFIRM_OVERRIDE", label: "Supervisor / Manager Override Sign-Off", points: 15, critical: true },
      { id: "m-sel-void-sku", action: "SCAN_VOID_SKU", expectedData: "NBS-PAP-003", label: "Select NBS-PAP-003 to Void", points: 15, critical: true },
      { id: "m-f4-1", action: "GO_PAYMENT", label: "Press F4 Payment", points: 5 },
      { id: "m-bb-cancel", action: "CONFIRM_BEST_BUY", label: "Dismiss Bonus Buy", points: 5 },
      { id: "m-f4-2", action: "GO_PAYMENT", label: "Open Choose Option", points: 5 },
      { id: "m-opt-none", action: "CHOOSE_LNQR_OPTION", expectedData: 1, label: "Select 1. None", points: 5 },
      { id: "m-cash", action: "SUBMIT_CASH_TENDER", label: "Tender ₱100 Cash", points: 10 },
    ],
    finalChecks: {
      voidPerformed: true,
      tenderMethod: "CASH",
      expectedChange: 65.0,
    },
  },

  // 11. Customer Leaves: Transaction Void
  {
    id: "case-trx-void",
    title: "Customer Abandons Sale: Transaction Void (Supervisor Override)",
    customerName: "Dante Alcantara",
    customerQuote: "Hello! Please ring up this spiral notebook and scientific calculator.",
    difficulty: 2,
    targetSeconds: 50,
    modulesCovered: ["mod-4"],
    events: [
      {
        say: "Hello! Please ring up this spiral notebook and scientific calculator.",
        hands: [
          { sku: "NBS-BK-001", barcode: "NBS-BK-001", qty: 1, label: "NBS Classic Notebook Spiral 80L", unitPrice: 35.0 },
          { sku: "NBS-CAL-005", barcode: "NBS-CAL-005", qty: 1, label: "Casio Scientific Calculator", unitPrice: 420.0 },
        ],
      },
      {
        triggerAfterAction: "ADD_ITEM",
        triggerAfterCount: 2,
        say: "Oh no! I left my wallet at the coffee shop! Please cancel the whole transaction - I'm so sorry!",
      },
    ],
    milestones: [
      { id: "m-scan-1", action: "ADD_ITEM", label: "Scan Item 1", points: 5 },
      { id: "m-scan-2", action: "ADD_ITEM", label: "Scan Item 2", points: 5 },
      { id: "m-trx-void", action: "TRX_VOID", label: "Press F8 Transaction Void", points: 15, critical: true },
      { id: "m-override", action: "CONFIRM_OVERRIDE", label: "Supervisor / Manager Override Sign-Off", points: 15, critical: true },
      { id: "m-reason", action: "CONFIRM_TRX_VOID", label: "Confirm Trx Void Reason", points: 10, critical: true },
    ],
    finalChecks: {},
  },

  // 12. PWD / Senior Citizen Statutory Discount
  {
    id: "case-discount-pwd",
    title: "Statutory 20% PWD Discount Application (Supervisor Override)",
    customerName: "Corazon Aquino",
    customerQuote: "Good morning, dear. Here is my PWD booklet and ID (#PWD-2024-0091) - please apply my 20% PWD discount first before scanning my item.",
    difficulty: 2,
    targetSeconds: 70,
    modulesCovered: ["mod-5", "mod-8"],
    events: [
      {
        say: "Good morning, dear. Here is my PWD booklet and ID (#PWD-2024-0091) - please apply my 20% PWD discount first before scanning my item.",
        shows: "PWD_ID",
      },
      {
        triggerAfterAction: "APPLY_DISCOUNT",
        say: "Thank you! Here is the NBS Classic spiral notebook I'm buying.",
        hands: [
          { sku: "NBS-BK-001", barcode: "NBS-BK-001", qty: 1, label: "NBS Classic Notebook Spiral 80L", unitPrice: 35.0 },
        ],
      },
      {
        triggerAfterAction: "ADD_ITEM",
        say: "No loyalty card - here's ₱100 cash for my discounted total.",
        tender: { kind: "CASH", amount: 100 },
      },
    ],
    milestones: [
      { id: "m-trx-disc", action: "TRX_DISC", label: "Press F6 Trx Discount (2nd Screen)", points: 15, critical: true },
      { id: "m-apply-pwd", action: "APPLY_DISCOUNT", expectedData: "ZPWD", label: "Select PWD Discount (ZPWD)", points: 15, critical: true },
      { id: "m-scan", action: "ADD_ITEM", expectedData: "NBS-BK-001", label: "Scan NBS-BK-001", points: 10, critical: true },
      { id: "m-f4-1", action: "GO_PAYMENT", label: "Press F4 Payment", points: 5 },
      { id: "m-bb-cancel", action: "CONFIRM_BEST_BUY", label: "Dismiss Bonus Buy", points: 5 },
      { id: "m-f4-2", action: "GO_PAYMENT", label: "Open Choose Option", points: 5 },
      { id: "m-opt-none", action: "CHOOSE_LNQR_OPTION", expectedData: 1, label: "Select 1. None", points: 5 },
      { id: "m-cash", action: "SUBMIT_CASH_TENDER", label: "Tender ₱100 Cash", points: 10 },
    ],
    finalChecks: {
      discountType: "ZPWD",
      tenderMethod: "CASH",
    },
  },

  // 13. Suspend Sale & Recall
  {
    id: "case-suspend-recall",
    title: "Suspend Sale (Customer Forgot Item) & Recall (Supervisor Override)",
    customerName: "Eduardo Manalo",
    customerQuote: "Hi! Please ring up my spiral notebook first.",
    difficulty: 2,
    targetSeconds: 70,
    modulesCovered: ["mod-5"],
    events: [
      {
        say: "Hi! Please ring up my spiral notebook first.",
        hands: [
          { sku: "NBS-BK-001", barcode: "NBS-BK-001", qty: 1, label: "NBS Classic Notebook Spiral 80L", unitPrice: 35.0 },
        ],
      },
      {
        triggerAfterAction: "ADD_ITEM",
        say: "Wait, I forgot an eraser in aisle 3! Please hold/suspend my transaction so you can serve the next customer.",
      },
      {
        triggerAfterAction: "CONFIRM_SUSPEND",
        say: "I'm back with the eraser! Please recall my suspended transaction so we can continue.",
      },
    ],
    milestones: [
      { id: "m-scan", action: "ADD_ITEM", expectedData: "NBS-BK-001", label: "Scan NBS-BK-001", points: 10 },
      { id: "m-suspend", action: "SUSPEND", label: "Press F9 Suspend", points: 20, critical: true },
      { id: "m-recall", action: "RECALL", label: "Press F7 Recall (2nd Screen)", points: 15, critical: true },
      { id: "m-confirm-recall", action: "CONFIRM_RECALL", label: "Select & Confirm Recalled Trx", points: 15, critical: true },
    ],
    finalChecks: {},
  },

  // 14. Corporate Invoice: Transaction Comments (TIN & Company Details)
  {
    id: "case-trx-comment-tin",
    title: "Corporate Purchase: Add Buyer TIN & Company Info from Customer Card",
    customerName: "Ms. Cynthia Villar (Purchaser)",
    customerQuote: "Good day! Our office is purchasing this ream of A4 copy paper. Please ring it up first.",
    difficulty: 3,
    targetSeconds: 85,
    modulesCovered: ["mod-7", "mod-8"],
    events: [
      {
        say: "Good day! Our office is purchasing this ream of A4 copy paper. Please ring it up first.",
        hands: [
          { sku: "NBS-PAP-003", barcode: "NBS-PAP-003", qty: 1, label: "A4 Copy Paper 80gsm", unitPrice: 240.0 },
        ],
      },
      {
        triggerAfterAction: "ADD_ITEM",
        say: "Please add our company billing details to the receipt: Prime Holdings Inc., TIN 123-456-789-000, 150 Pioneer St. Mandaluyong City.",
        shows: "TIN_INFO",
      },
      {
        triggerAfterAction: "SAVE_TRX_COMMENT",
        say: "Thank you! No loyalty card - here's ₱500 cash.",
        tender: { kind: "CASH", amount: 500 },
      },
    ],
    milestones: [
      { id: "m-scan", action: "ADD_ITEM", expectedData: "NBS-PAP-003", label: "Scan Item", points: 10 },
      { id: "m-comment", action: "TRX_COMMENT", label: "Press F3 Trx Comment (4th Screen)", points: 20, critical: true },
      { id: "m-save-comm", action: "SAVE_TRX_COMMENT", label: "Fill & Save Buyer Name, Address, TIN", points: 20, critical: true },
      { id: "m-f4-1", action: "GO_PAYMENT", label: "Press F4 Payment", points: 5 },
      { id: "m-bb-cancel", action: "CONFIRM_BEST_BUY", label: "Dismiss Bonus Buy", points: 5 },
      { id: "m-f4-2", action: "GO_PAYMENT", label: "Open Choose Option", points: 5 },
      { id: "m-opt-none", action: "CHOOSE_LNQR_OPTION", expectedData: 1, label: "Select 1. None", points: 5 },
      { id: "m-cash", action: "SUBMIT_CASH_TENDER", label: "Tender ₱500", points: 10 },
    ],
    finalChecks: {
      tenderMethod: "CASH",
    },
  },

  // 15. Shift Closing (Fixed closing case)
  {
    id: "case-close-shift",
    title: "End-of-Day Shift Close: SDV, Y Reading & Z Reading",
    customerName: "Supervisor (Shift End)",
    customerQuote: "Great work today! Let's close your shift. First, run the SDV Check.",
    difficulty: 2,
    targetSeconds: 75,
    modulesCovered: ["mod-9"],
    events: [
      {
        say: "Great work today! Let's close your shift. First, run the SDV Check.",
      },
      {
        triggerAfterAction: "SDV_CHECK",
        say: "SDV Check complete. Next, generate the Y Reading.",
      },
      {
        triggerAfterAction: "READING_Y",
        say: "Y Reading done. Now print the Z Reading to clear the terminal for the day.",
      },
    ],
    milestones: [
      { id: "m-sdv", action: "SDV_CHECK", label: "Run SDV Check (F10)", points: 20, critical: true },
      { id: "m-reading-y", action: "READING_Y", label: "Generate Y Reading (F8)", points: 20, critical: true },
      { id: "m-reading-z", action: "READING_Z", label: "Print Z Reading (F9)", points: 20, critical: true },
    ],
    finalChecks: {},
  },
];

// Practical Exam Session Generator
export function generatePracticalExamSession(seed?: string): PracticalExamSession {
  const openingCase = PRACTICAL_CASE_POOL.find((c) => c.id === "case-open-shift")!;
  const closingCase = PRACTICAL_CASE_POOL.find((c) => c.id === "case-close-shift")!;

  // Middle Case Pool
  const middlePool = PRACTICAL_CASE_POOL.filter(
    (c) => c.id !== "case-open-shift" && c.id !== "case-close-shift"
  );

  // Case Categories
  const cashCases = middlePool.filter((c) => ["case-simple-cash", "case-qty-pens", "case-lookup-calc"].includes(c.id));
  const loyaltyCases = middlePool.filter((c) => ["case-loyalty-lnc", "case-loyalty-lnqr", "case-sulit-coins"].includes(c.id));
  const cardCases = middlePool.filter((c) => ["case-pay-gcash", "case-pay-credit-card"].includes(c.id));
  const overrideCases = middlePool.filter((c) => ["case-item-void", "case-trx-void", "case-discount-pwd", "case-trx-comment-tin"].includes(c.id));

  // Random Case Picker
  const pickRandom = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

  const selectedMiddle: PracticalExamCase[] = [
    pickRandom(cashCases),
    pickRandom(loyaltyCases),
    pickRandom(cardCases),
    pickRandom(overrideCases),
  ];

  // Additional Random Case
  const alreadyChosenIds = new Set(selectedMiddle.map((c) => c.id));
  const remaining = middlePool.filter((c) => !alreadyChosenIds.has(c.id));
  if (remaining.length > 0) {
    selectedMiddle.push(pickRandom(remaining));
  }

  const allCases = [openingCase, ...selectedMiddle, closingCase].map((c, idx) => ({
    ...c,
    caseNumber: idx + 1,
  }));

  return {
    sessionId: `exam-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
    totalTimeLimitSeconds: 15 * 60, // 15-Minute Time Limit
    passingScore: 70,
    cases: allCases,
  };
}
