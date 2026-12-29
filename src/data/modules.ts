export interface VisualAsset {
  src: string;
  caption: string;
  alt: string;
  type?: "image" | "video";
}

export interface RecapQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  objective: string;
  deckSlideRef: string;
  instructions: string[];
  keyCallouts: string[];
  visualAsset?: VisualAsset;
  visualAssets?: VisualAsset[];
  recapQuestions?: RecapQuestion[];
}

export interface TrainingModule {
  id: string;
  number: number;
  title: string;
  shortDesc: string;
  deckPages: string;
  lessons: Lesson[];
}

export const TRAINING_MODULES: TrainingModule[] = [
  // =========================================================================
  // MODULE 1: POS Basics and Screen Layout
  // =========================================================================
  {
    id: "mod-1",
    number: 1,
    title: "POS Basics & Screen Layout",
    shortDesc: "Understand the 12 core sections of the Main POS screen and how pages and function keys navigate.",
    deckPages: "Slides 3-6",
    lessons: [
      {
        id: "les-1-1",
        title: "Introduction to Point of Sale & Terminal Layout",
        objective: "Identify the 12 key sections of the NBS POS screen including barcode entry, line items, and function keys.",
        deckSlideRef: "Slides 3-6",
        visualAssets: [
          {
            src: "/assets/modules/module-1-pos-basics/images/pos-screen-details.webp",
            caption: "POS Screen Anatomy: Key screen regions including Transaction Info, Barcode Scanner Box, Function Keys Panel, and Totals Display.",
            alt: "Diagram of National Book Store POS Screen Details labeling all 12 key screen regions"
          }
        ],
        instructions: [
          "Understand that POS combines hardware (terminal, barcode scanner, receipt printer) and software.",
          "Familiarize with the 12 screen regions: Transaction No, Cashier ID, Branch Code, Barcode input, Textfield area, POS Terminal, Function Keys panel, Line item table, Total Sales, Current Date, Total Quantity, and Time.",
          "Important - Function Keys Change on Every Page: When you move from Main -> 2nd -> 3rd -> 4th Page using F5 (Option / Next Option), F11 (Page Up), or F12 (Page Down), BOTH the right-side function keys and the bottom-row function keys change to match that page's actions.",
          "Notice how F2 on the bottom row changes per page: F2 is Lookup (Item Inquiry) on the Main Page, Reprint on the 2nd Page, Post Void on the 3rd Page, and Best Buy (Bonus Buy) on the 4th Page.",
          "Note on Inactive Keys: F10 (CSA ON/OFF) on the Main Page bottom row is currently not in use, and F1 (Help) on the 2nd, 3rd, and 4th Page bottom rows is currently disabled.",
          "Observe how scanning a test item updates the Line Item Table, the black/green real-time Subtotal & Price Display, and the bottom Total Qty / Total Sales footer."
        ],
        keyCallouts: ["F5: Option / Next Page", "F11: Page Up", "F12: Page Down", "F2 Changes Per Page: Lookup / Reprint / Post Void / Best Buy"]
      }
    ]
  },

  // =========================================================================
  // MODULE 2: Start of Day, Login, and Logout
  // =========================================================================
  {
    id: "mod-2",
    number: 2,
    title: "Start of Day, Login, and Logout",
    shortDesc: "Initial cashier routine: verifying date & time, opening terminal, and safe logout.",
    deckPages: "Slides 7-16",
    lessons: [
      {
        id: "les-2-1",
        title: "Start of Day Verification",
        objective: "Perform proper start-of-day sequence and confirm date/time accuracy upon booting terminal.",
        deckSlideRef: "Slides 7-9",
        visualAssets: [
          {
            src: "/assets/modules/module-2-start-of-day/images/start-of-day-verify-date.webp",
            caption: "Step 1: Check POS Date & Time, press TAB to highlight [Yes], then press ENTER to verify.",
            alt: "POS Start of Day date and time verification prompt"
          },
          {
            src: "/assets/modules/module-2-start-of-day/images/start-of-day-close-window.webp",
            caption: "Step 2: Start of Day setup complete prompt with instructions to close window.",
            alt: "Start of Day setup completed message"
          },
          {
            src: "/assets/modules/module-2-start-of-day/images/pos-reloader-screen.webp",
            caption: "Step 3: Press Ctrl+Alt+C to close the setup window. The terminal displays 'POS Reloader'. Press F5 to reload and enter the User Login page.",
            alt: "POS Reloader screen after closing setup window"
          }
        ],
        instructions: [
          "Upon terminal boot, verify that the POS Date & Time matches current store opening time.",
          "If the date/time is wrong, selecting 'NO' displays the 'Kindly contact the Service Desk' warning (press ESC or Enter to return once resolved). When accurate, press TAB to highlight 'YES' and press ENTER.",
          "Press CTRL + ALT + C to close the setup dialog. The browser terminal displays 'POS Reloader'.",
          "Press F5 to reload the page and proceed to the USER LOGIN screen."
        ],
        keyCallouts: ["TAB: Navigate Yes/No", "ENTER: Confirm", "CTRL+ALT+C: Close setup window", "F5: Reload to Login"]
      },
      {
        id: "les-2-2",
        title: "Cashier Login & Safe Logout",
        objective: "Follow the approved F5 -> F8 sequence to safely sign out of your terminal.",
        deckSlideRef: "Slides 10-15",
        visualAssets: [
          {
            src: "/assets/modules/module-2-start-of-day/images/pos-login-credentials.webp",
            caption: "Cashier Login: Enter employee username (e.g. 241209) and password to open POS register.",
            alt: "User Login window on POS terminal"
          },
          {
            src: "/assets/modules/module-2-start-of-day/images/pos-logout-step1-f5.webp",
            caption: "Logout Step 1: On the Main Screen, press F5 (Option) to open the 2nd Screen.",
            alt: "Main screen with F5 Option key highlighted"
          },
          {
            src: "/assets/modules/module-2-start-of-day/images/pos-logout-step2-f8.webp",
            caption: "Logout Step 2: On the 2nd Screen, press F8 (Logout).",
            alt: "2nd Screen with F8 Logout key highlighted"
          },
          {
            src: "/assets/modules/module-2-start-of-day/images/pos-logout-step3-confirm.webp",
            caption: "Logout Step 3: 'Are you sure you want to LOGOUT?' Press TAB to highlight [Yes], then press ENTER.",
            alt: "Logout confirmation screen"
          },
          {
            src: "/assets/modules/module-2-start-of-day/images/pos-logout-step4-user-login.webp",
            caption: "Logout Step 4: After logout, the terminal returns to the User Login prompt for the next shift.",
            alt: "Terminal returns to User Login prompt after successful logout"
          }
        ],
        instructions: [
          "Enter your assigned employee username and password to log in.",
          "To log out: Press F5 (Option) from the Main screen to view the 2nd screen.",
          "Press F8 (Logout).",
          "Press TAB key to move focus to the 'YES' button, then press ENTER to confirm.",
          "Verify the terminal displays the User Login window ready for the next shift."
        ],
        keyCallouts: ["F5: Option", "F8: Logout (on 2nd page)", "TAB -> ENTER: Confirm"]
      }
    ]
  },

  // =========================================================================
  // MODULE 3: Item Lookup & Customer Loyalty (LNQR)
  // =========================================================================
  {
    id: "mod-3",
    number: 3,
    title: "Item Lookup & Customer Loyalty (LNQR)",
    shortDesc: "Inquiring SRP and promo prices, searching by barcode or description, and recording Laking National cards.",
    deckPages: "Slides 17-25",
    lessons: [
      {
        id: "les-3-1",
        title: "Product Lookup (SRP & Promo)",
        objective: "Search items without scanning directly into an active sale to check prices or promotions.",
        deckSlideRef: "Slides 17-20",
        visualAssets: [
          {
            src: "/assets/modules/module-3-item-lookup-loyalty/images/f2-lookup-by-sku.webp",
            caption: "F2 SKU/BARCODE - Search an item by its GTIN barcode or SKU number. The table shows SKU, Description, Author, SRP, and any active PROMO price.",
            alt: "F2 Lookup by SKU / Barcode screen"
          },
          {
            src: "/assets/modules/module-3-item-lookup-loyalty/images/f2-lookup-by-description.webp",
            caption: "F3 DESCRIPTION - Type a keyword (e.g. 'harvard') to find matching titles. The highlighted row indicates the currently selected item (navigated via F11/F12), while the PROMO column on the right displays any active promotional price.",
            alt: "F2 Lookup by Description screen showing promo prices"
          }
        ],
        instructions: [
          "Press F2 (Lookup) on the bottom row of the Main POS screen (make sure you are on the Main Page, since F2 changes function on other pages) - the Lookup screen opens in F2 SKU / Barcode mode by default.",
          "In F2 (SKU / Barcode) mode: scan or type the GTIN/SKU (e.g. 'NBS-BK-001') in 'Look for:' and press ENTER.",
          "Press F3 inside Lookup to switch to Description search: type a title keyword (e.g. 'harvard') and press ENTER.",
          "Press F4 inside Lookup to switch to Author / Brand search: type an author or brand name (e.g. 'Casio') and press ENTER.",
          "Use F11 / F12 (or arrow keys) to move between result rows. The PROMO column on the right displays any active promotional price alongside the regular SRP. Press Alt+Enter (CONTINUE) or double-click a row to add the item to the sale, or press ALT+B (CANCEL) to exit without adding."
        ],
        keyCallouts: ["F2: Open Lookup / SKU Search", "F3 (inside Lookup): Description search", "F4 (inside Lookup): Author search", "Alt+Enter: Continue (Add Item)", "Alt+B: Cancel Lookup"]
      },
      {
        id: "les-3-2",
        title: "Bonus Buy & NBS Loyalty (LNC & LNQR)",
        objective: "Correctly prompt and tag customer loyalty membership and complete the LNQR flow during a transaction.",
        deckSlideRef: "Slides 21-24",
        visualAssets: [
          {
            src: "/assets/modules/module-3-item-lookup-loyalty/images/lnqr-choose-option-menu.webp",
            caption: "After the Bonus Buy List is closed, press F4 (Payment) again and the 'Choose Option' loyalty dialog appears. Press 1 for None, 2 for LNC Card, or 3 for LNQR / LNQR Plus.",
            alt: "Choose Option loyalty dialog with 1. None, 2. Laking National Card, 3. LNQR/LNQR Plus"
          },
          {
            src: "/assets/modules/module-3-item-lookup-loyalty/images/lnqr-select-option-3.webp",
            caption: "Press 3 to select LNQR / LNQR PLUS. The option is highlighted in the dialog.",
            alt: "Choose Option dialog with option 3 LNQR/LNQR PLUS highlighted"
          },
          {
            src: "/assets/modules/module-3-item-lookup-loyalty/images/lnqr-scan-input-screen.webp",
            caption: "The LNQR / LNQR PLUS input screen appears. Scan the customer's QR code or manually type the Customer LNQR Code. Press TAB to move to OK, then press ENTER.",
            alt: "LNQR input screen showing Scan Customer QR field with sample code 20221003LN000004"
          },
          {
            src: "/assets/modules/module-3-item-lookup-loyalty/images/lnqr-payment-cash-input.webp",
            caption: "After confirming LNQR, the Cash Payment Details screen appears. Enter the tendered amount in the 'Enter Amount' field and press ENTER to process.",
            alt: "Cash Payment Details screen with Enter Amount field"
          },
          {
            src: "/assets/modules/module-3-item-lookup-loyalty/images/lnqr-payment-change-display.webp",
            caption: "After processing, the 'Change' row turns red/blinking showing the change due to the customer. The message 'Dont press any key.. Please wait...' appears while the LNQR server is updating.",
            alt: "Payment screen showing Change row in red and Please wait message"
          },
          {
            src: "/assets/modules/module-3-item-lookup-loyalty/images/lnqr-updated-modal.webp",
            caption: "A confirmation popup appears: 'LNQR has been updated!' showing the customer's name, card number, previous balance, earned Sulit Coins, and current balance. Press ENTER or click OK to return to the active register.",
            alt: "LNQR has been updated confirmation popup showing customer details and Sulit Coins"
          },
          {
            src: "/assets/modules/module-3-item-lookup-loyalty/images/lnqr-updated-confirmation-popup.webp",
            caption: "The LNQR information is also printed on the receipt, including LNQR No. and Earned Sulit Coins - confirming the loyalty transaction is complete.",
            alt: "Receipt with LNQR information printed and LNQR updated popup"
          }
        ],
        instructions: [
          "Scan or enter the item(s) into the active register, then press F4 (Payment) to proceed to payment.",
          "The BONUS BUY LIST appears first (it can also be opened manually via F2 Best Buy on the 4th Page bottom row). If the customer wants a bonus paper bag, check the item and press Alt+Enter ([OK]); if no bag is selected, press Alt+B (or click [CANCEL]) and confirm [Yes] to return to the Main Screen.",
          "Press F4 (Payment) again. A 'Choose Option' loyalty dialog appears - ask the customer if they have an NBS Loyalty membership:",
          "  • Press 1 - if the customer has NO loyalty card or QR code.",
          "  • Press 2 - if the customer has a physical Laking National Card (LNC).",
          "  • Press 3 - if the customer has LNQR or LNQR Plus (mobile app QR code).",
          "For LNQR (option 3): The LNQR input screen opens. Scan the customer QR code OR manually type the LNQR code (Note: for non-Honeywell scanners, cashiers must manually enter the Customer LNQR Code). Press TAB to move focus to [Ok], then press ENTER.",
          "The Cash Payment Details screen appears. Enter the tendered cash amount and press ENTER to process the payment.",
          "The 'Change' field turns red and blinks - hand the change to the customer. The screen shows 'Dont press any key.. Please wait...' while contacting the LNQR server.",
          "A popup confirms: 'LNQR has been updated!' showing the customer name, card number, previous balance, earned Sulit Coins, and new balance. Press ENTER or click OK.",
          "The terminal returns to the active register home. The receipt automatically prints LNQR details including earned Sulit Coins."
        ],
        keyCallouts: ["F4: Payment", "Alt+B: Bonus Buy Cancel", "Alt+Enter: Bonus Buy OK (when checked)", "1: No Loyalty", "2: LNC Card", "3: LNQR / LNQR Plus", "TAB: Move to OK", "ENTER: Confirm"],
        recapQuestions: [
          {
            question: "What is the very first thing you must verify during Start of Day?",
            options: ["POS Date and Time", "Receipt paper roll color", "Branch email password", "Promo banner"],
            correctIndex: 0,
            explanation: "Always verify that the POS Date and Time are correct. If incorrect, press NO and contact Technical Support / Helpdesk."
          },
          {
            question: "Inside F2 Lookup, which key searches by Item Description (and shows promo price)?",
            options: ["F2", "F3", "F5", "F8"],
            correctIndex: 1,
            explanation: "Inside Lookup, F2 searches by SKU/Barcode and F3 searches by Item Description."
          },
          {
            question: "Which option do you press if the customer has the LNQR / LNQR Plus mobile app?",
            options: ["1. None", "2. Laking National Card", "3. LNQR / LNQR PLUS", "F6 Non Mdse"],
            correctIndex: 2,
            explanation: "Press 2 for the physical Laking National Card (LNC) and 3 for the LNQR / LNQR Plus mobile app QR code."
          },
          {
            question: "Which shortcut closes the setup window after pressing YES on Start of Day?",
            options: ["Alt + Enter", "Ctrl + Alt + C", "F12", "Shift + F5"],
            correctIndex: 1,
            explanation: "Press CTRL+ALT+C then F5 to load the Cashier Login screen after confirming the Start of Day date and time."
          }
        ]
      }
    ]
  },

  // =========================================================================
  // MODULE 4: Main-Page Keys & Transaction Basics
  // =========================================================================
  {
    id: "mod-4",
    number: 4,
    title: "Main-Page Keys & Transaction Basics",
    shortDesc: "Setting quantities, adding items, item voids, transaction voids, and non-merchandise variance.",
    deckPages: "Slides 27-47",
    lessons: [
      {
        id: "les-4-1",
        title: "Quantity Entry (F3) & Non-Merchandise (F6)",
        objective: "Set item multiplier before scanning to avoid repetitive single-item entries.",
        deckSlideRef: "Slides 27, 29-31",
        visualAssets: [
          {
            src: "/assets/modules/module-4-main-page-keys/images/function-keys-mainpage.webp",
            caption: "Function Keys - Main Page (Right Column): F3 Quantity, F4 Payment, F5 Option, F6 Non Mdse, F7 Item Void, F8 Trx Void, and F9 Suspend.",
            alt: "Main Page POS right-column function keys description slide"
          },
          {
            src: "/assets/modules/module-1-pos-basics/images/function-keys-mainpage-2.webp",
            caption: "Function Keys - Main Page (Bottom Row): F11 Page Up, F12 Page Down, F10 CSA ON/OFF (currently not in use), and F2 Lookup (Item Inquiry for SRP/Promo).",
            alt: "Main Page POS bottom-row function keys description slide"
          },
          {
            src: "/assets/modules/module-4-main-page-keys/images/pos-quantity-step1-f3.webp",
            caption: "Step 1: Press F3 (Quantity) to open the quantity multiplier prompt, enter the number of pieces (e.g. 5), then press ENTER.",
            alt: "Checkout screen displaying the F3 Quantity prompt with multiplier input"
          },
          {
            src: "/assets/modules/module-4-main-page-keys/images/pos-quantity-step2-f3.webp",
            caption: "Step 2: Scan or type the item GTIN barcode. The line item automatically records with the designated multiplier quantity.",
            alt: "Line item table showing scanned merchandise with multiplied quantity"
          },
          {
            src: "/assets/modules/module-4-main-page-keys/videos/pos-quantity-video-f3.mp4",
            caption: "Video Walkthrough: Demonstrating setting item quantity multiplier via F3 and scanning items.",
            alt: "Video demonstration of setting item quantity in POS"
          },
          {
            src: "/assets/modules/module-4-main-page-keys/images/pos-nonmdse-step1-f6.webp",
            caption: "Non-Merchandise Step 1: When a Sodexho GC or voucher exceeds the transaction total, return to the Main Screen and press F6 (Non Mdse).",
            alt: "Main POS screen highlighting F6 Non Mdse function key"
          },
          {
            src: "/assets/modules/module-4-main-page-keys/images/pos-nonmdse-step2-f6.webp",
            caption: "Non-Merchandise Step 2: Select the required variance (e.g. SODEXHO VARIANCE, RETURN/EXCHANGE VARIANCE, or COUPON VARIANCE), enter the price/variance amount, and press Ok.",
            alt: "Non-Merchandise dialog showing Select Charge dropdown and Enter Price field"
          }
        ],
        instructions: [
          "When a customer buys multiples of the same item, press F3 (Quantity).",
          "Type the number of pieces (e.g. 5) and press ENTER.",
          "Scan the barcode or enter the item SKU. The line item will immediately record with the entered quantity.",
          "When a customer does not fully consume a coupon or voucher, press F6 (Non Mdse) to record the unused coupon balance/variance and generate a new coupon as change for the used coupon, enter the quantity, and press Alt+Enter (or click OK) to add it and return to the Main Screen."
        ],
        keyCallouts: ["F3: Quantity Entry", "F6: Non Mdse", "ENTER / Alt+Enter: Confirm"]
      },
      {
        id: "les-4-2",
        title: "Item Void & Transaction Void (Manager Override)",
        objective: "Execute line-level and transaction-level cancellations with required supervisory approval.",
        deckSlideRef: "Slides 35-43",
        visualAssets: [
          {
            src: "/assets/modules/module-4-main-page-keys/images/pos-itemvoid-step1-f7.webp",
            caption: "Item Void Step 1: Press F7 (Item Void). Enter Manager Override username and password, then press ENTER.",
            alt: "Manager Override dialog for Item Void"
          },
          {
            src: "/assets/modules/module-4-main-page-keys/images/pos-itemvoid-step2-f7.webp",
            caption: "Item Void Step 2: Select a cancellation reason code from the menu and press Alt + Enter.",
            alt: "Item void reason code selection prompt"
          },
          {
            src: "/assets/modules/module-4-main-page-keys/images/pos-itemvoid-step3-f7.webp",
            caption: "Item Void Step 3: Highlight the line item to void and press Alt + Enter.",
            alt: "Selecting line item to cancel from the transaction list"
          },
          {
            src: "/assets/modules/module-4-main-page-keys/images/pos-itemvoid-step4-f7.webp",
            caption: "Item Void Step 4: Line item quantity turns negative with red strikethrough in the transaction log.",
            alt: "Audit log showing negative voided line item"
          },
          {
            src: "/assets/modules/module-4-main-page-keys/videos/pos-itemvoid-video-f7.mp4",
            caption: "Video Walkthrough: Demonstrating single line Item Void with supervisor override.",
            alt: "Video demonstration of Item Void procedure"
          },
          {
            src: "/assets/modules/module-4-main-page-keys/images/pos-trxvoid-step1-f8.webp",
            caption: "Trx Void Step 1: Press F8 (Trx Void) to cancel the entire sale. Enter Manager Override credentials and press ENTER.",
            alt: "Manager Override authorization prompt for Transaction Void"
          },
          {
            src: "/assets/modules/module-4-main-page-keys/images/pos-trxvoid-step2-f8.webp",
            caption: "Trx Void Step 2: Press Y to confirm total transaction void cancellation.",
            alt: "Transaction void confirmation prompt"
          },
          {
            src: "/assets/modules/module-4-main-page-keys/images/pos-trxvoid-step3-f8.webp",
            caption: "Trx Void Step 3: Select the reason code for transaction void and press Alt + Enter to finalize.",
            alt: "Transaction void reason code selection"
          },
          {
            src: "/assets/modules/module-4-main-page-keys/videos/pos-trxvoid-video-f8.mp4",
            caption: "Video Walkthrough: Demonstrating full Transaction Void cancellation.",
            alt: "Video demonstration of Transaction Void procedure"
          }
        ],
        instructions: [
          "When to Use Item Void (F7) - Real Store Examples: Only use F7 (Item Void) when you need to remove a specific line item during an active transaction - for example: (1) you accidentally scanned or punched the wrong item, (2) the customer changed his/her mind about buying one of the items on the counter, or (3) you scanned or punched an item too many times (excess quantity).",
          "Supervisor / Branch Manager Override Protocol: Because F7 (Item Void) and F8 (Trx Void) are restricted operations, you must call your Store Supervisor or Branch Manager to inspect the item/screen and enter their Manager Override credentials before the void can proceed.",
          "For single-line cancellation (F7 Item Void): Press F7 (Item Void), call your Supervisor or Branch Manager to authorize the Manager Override screen, select the exact cancellation reason code (e.g. 'Customer Cancel' or 'Wrong Punch') and press Alt + Enter, then highlight the line item to cancel and press Alt + Enter. Notice the quantity turns negative in the transaction log.",
          "When to Use Transaction Void (F8) - Real Store Examples: Use F8 (Trx Void) only when the entire transaction must be cancelled before payment - for example, the customer realized they forgot their wallet/cash and decides not to proceed with any items, or the entire sale was rung up by mistake. Call your Supervisor or Branch Manager for Manager Override, confirm with 'Y', and select the reason code."
        ],
        keyCallouts: ["F7: Item Void (Wrong Punch / Changed Mind / Excess Punch)", "F8: Trx Void (Cancel Entire Sale)", "Call Supervisor / Branch Manager for Override", "Alt+Enter: Select & Confirm"],
        recapQuestions: [
          {
            question: "On the Main Screen, which key do you press to enter item quantity BEFORE scanning?",
            options: ["F3 Quantity", "F4 Payment", "F5 Option", "F6 Non Mdse"],
            correctIndex: 0,
            explanation: "Press F3 (Quantity) BEFORE scanning the item barcode so multiple units appear on one line item."
          },
          {
            question: "On the Main Screen, which key proceeds to Payment (Cash, Card, GC, Coupon)?",
            options: ["F3", "F4 Payment", "F6 Non Mdse", "F9 Suspend"],
            correctIndex: 1,
            explanation: "F4 is Payment. F6 (Non Mdse) is only for variances like Sodexo Pass or Return-Exchange variance."
          },
          {
            question: "Which Main Screen key moves you to the 2nd Screen (Option menu)?",
            options: ["F4", "F5 Option", "F6 Non Mdse", "F10"],
            correctIndex: 1,
            explanation: "Press F5 (Option) to move forward to the next POS page (Main -> 2nd -> 3rd -> 4th)."
          },
          {
            question: "Which Main Screen functions require Manager Override?",
            options: ["F3 Quantity and F4 Payment", "F7 Item Void and F8 Trx Void", "F2 Lookup and F9 Suspend", "F11 and F12"],
            correctIndex: 1,
            explanation: "Both F7 (Item Void) and F8 (Trx Void) require Manager Override authorization before voiding."
          }
        ]
      }
    ]
  },

  // =========================================================================
  // MODULE 5: Second-Page Functions & Discounts
  // =========================================================================
  {
    id: "mod-5",
    number: 5,
    title: "Second-Page Functions & Discounts",
    shortDesc: "Transaction discounts (Senior, PWD, Employee), reprint receipt, and suspend & recall.",
    deckPages: "Slides 48-67",
    lessons: [
      {
        id: "les-5-1",
        title: "Transaction Discounts (F6) & LNQR Family Discount",
        objective: "Apply mandated statutory or company discounts with supervisor authorization.",
        deckSlideRef: "Slides 48, 50-53, 63-66",
        visualAssets: [
          {
            src: "/assets/modules/module-5-second-page-functions/images/functionkeys-2ndpage.webp",
            caption: "Function Keys - 2nd Page (Right Column): Press F5 (Option) from the Main Page to access Price Change, Trx Disc, Recall, Logout, and No Sale.",
            alt: "2nd Page POS right-column function keys description slide"
          },
          {
            src: "/assets/modules/module-1-pos-basics/images/function-keys-2ndpage-2.webp",
            caption: "Function Keys - 2nd Page (Bottom Row): F11 Page Up, F12 Page Down, F1 Help (currently disabled), and F2 Reprint (reprint POS receipt).",
            alt: "2nd Page POS bottom-row function keys description slide"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-trxdisc-step1-f6.webp",
            caption: "Step 1: Navigate to the 2nd Screen of the POS register.",
            alt: "2nd Screen of POS register"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-trxdisc-step2-f6.webp",
            caption: "Step 2: Press F6 (TRX Disc) to open the discount category list.",
            alt: "Discount category list showing Senior, PWD, and Employee options"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-trxdisc-step3-f6.webp",
            caption: "Step 3: Select the appropriate statutory discount type (e.g. Senior 20%) and press Alt + Enter.",
            alt: "Selecting discount code and pressing Alt Enter"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-trxdisc-step4-f6.webp",
            caption: "Step 4: Input Manager Override credentials when prompted to apply the discount.",
            alt: "Manager Override authorization prompt for Transaction Discount"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-famdisc-step1-f6.webp",
            caption: "LNQR Family Discount: Navigate to the 2nd Screen and press F6 (TRX Disc).",
            alt: "2nd Screen with F6 TRX Disc highlighted for family discount"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-famdisc-step2-f6.webp",
            caption: "Select the ZQFD LNQR Family Discount option and press Alt + Enter.",
            alt: "Selecting ZQFD LNQR family discount option"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-famdisc-step3-f6.webp",
            caption: "Enter Manager Override credentials, press TAB to YES, and press ENTER to confirm.",
            alt: "Manager Override confirmation for LNQR Family Discount"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-famdisc-step4-f6.webp",
            caption: "Scan or manually enter customer's mobile QR code, press TAB to OK, and press ENTER.",
            alt: "Customer QR code entry screen for Family Discount"
          }
        ],
        instructions: [
          "For Transaction Discounts (Senior Citizen, PWD, Employee, LNQR Family): Apply the discount FIRST before scanning or entering the customer's items (or before completing the transaction). Press F5 (Option) from the Main Screen to enter the 2nd Page.",
          "Press F6 (TRX Disc) on the 2nd Page to open the discount category list.",
          "Call Your Supervisor / Branch Manager for Discount Override: Applying a statutory/company discount requires a Manager Override. In the actual store, verify the customer's physical Senior Citizen / PWD / Employee ID and booklet, then call your Store Supervisor or Branch Manager to verify and enter their Manager Override credentials.",
          "Select the appropriate discount (e.g., ZPWD for PWD 20%, ZSEN for Senior Citizen 20%, Employee 15%, or ZQFD for LNQR Family Discount), input the customer ID details and have your Supervisor/Branch Manager authorize the override, then press Alt + Enter (returns automatically to the Main Screen so you can scan items and proceed to payment).",
          "How Discounts Display on the POS: While on the Main Screen, SubTotal, the green LED display, and Total Sales continue showing the gross regular item prices without displaying the discount deduction. Once you press F4 (Payment) and proceed to the Payment Screen, the Sales box displays the discounted amount to be paid, and the Electronic Journal / Official Receipt prints the full discount breakdown (SubTotal, Less: Discount Name (-%), and discounted Amount Due).",
          "Discount Reset on Trx Void or Suspend: If you cancel a sale via F8 (Trx Void) or hold a transaction via F9 (Suspend), any active discount is automatically cleared so it never carries over to the next customer."
        ],
        keyCallouts: ["F5: Option", "F6: TRX Disc (Call Manager & Show in Payment/Receipt)", "Alt+Enter: Apply"]
      },
      {
        id: "les-5-2",
        title: "Suspend, Recall & Reprint",
        objective: "Safely hold transactions when a customer needs to grab an extra item, and reprint past receipts.",
        deckSlideRef: "Slides 44, 48, 55-61",
        visualAssets: [
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-suspend-f9.webp",
            caption: "Suspend Step: On Main Screen, press F9 (Suspend) to temporarily place the active sale in the holding buffer.",
            alt: "Main screen with F9 Suspend highlighted"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-recall-step1-f7.webp",
            caption: "Recall Step 1: Navigate to 2nd Screen (F5) and press F7 (Recall) to access held transactions.",
            alt: "2nd Screen with F7 Recall highlighted"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-recall-step2-f7.webp",
            caption: "Recall Step 2: The system requests manager override. Enter manager credentials, then press ENTER.",
            alt: "Manager Override dialog for Recall Transaction"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-recall-step3-f7.webp",
            caption: "Recall Step 3: Select the suspended transaction from the queue and press Alt + Enter to restore.",
            alt: "Selecting suspended transaction from buffer list"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/videos/pos-recall-video.mp4",
            caption: "Video Walkthrough: Demonstrating transaction suspension on Main Screen and recall on 2nd Screen.",
            alt: "Video demonstration of Suspend and Recall procedure"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-reprint-step1-f2.webp",
            caption: "Reprint Step 1: On the 2nd Screen, press F2 (Reprint) to initiate Official Receipt reprinting.",
            alt: "2nd Screen with F2 Reprint button highlighted"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-reprint-step2-f2.webp",
            caption: "Reprint Step 2: Enter Manager Override credentials when prompted, press TAB to YES, and press ENTER.",
            alt: "Manager Override authorization for Reprint Receipt"
          },
          {
            src: "/assets/modules/module-5-second-page-functions/images/pos-reprint-step3-f2.webp",
            caption: "Reprint Step 3: Select the desired Official Receipt (OR) Number and press ENTER to print duplicate.",
            alt: "Selecting Official Receipt number for reprint"
          }
        ],
        instructions: [
          "When to Use Suspend (F9) & Recall (F7) - Real Store Example: Use F9 (Suspend) on the Main Page when a customer is at the counter and realizes they need to run back to an aisle to grab an extra item or check their wallet, so you can hold their transaction and serve the next customer in line. Note: Suspending (or voiding via F8 Trx Void) automatically clears any applied Transaction Discount from the active register so the next customer starts with a clean transaction.",
          "To recall a held sale: When the customer returns, go to the 2nd Page via F5, press F7 (Recall), call your Store Supervisor or Branch Manager to authorize the Manager Override screen, and pick the suspended transaction (returns automatically to Main Screen).",
          "When to Use Reprint (F2 on 2nd Page bottom row) - Real Store Example: Only use F2 (Reprint) if the receipt printer paper jammed or ran out of thermal paper during printing. Navigate to the 2nd Page via F5 (notice F2 on the bottom row changes from Lookup to Reprint), call your Supervisor or Branch Manager for Manager Override, select the Official Receipt (OR) number, and confirm."
        ],
        keyCallouts: ["F9 (Main): Suspend", "F7 (2nd): Recall", "F2 (2nd): Reprint"],
        recapQuestions: [
          {
            question: "On the 2nd Screen, which key applies Transaction Discounts (Senior, PWD, Employee)?",
            options: ["F2 Reprint", "F6 Trx Disc", "F7 Recall", "F9 No Sale"],
            correctIndex: 1,
            explanation: "Press F6 (Trx Disc) on the 2nd Screen BEFORE scanning items to apply a transaction discount."
          },
          {
            question: "Which key recalls a suspended transaction on the 2nd Screen?",
            options: ["F9 Suspend", "F7 Recall", "F8 Logout", "F2 Reprint"],
            correctIndex: 1,
            explanation: "F9 (Suspend) holds the sale on the Main Screen; F7 (Recall) retrieves it on the 2nd Screen with Manager Override."
          },
          {
            question: "What is the function of F2 on the bottom row of the 2nd Screen?",
            options: ["Lookup", "Reprint", "Post Void", "Best Buy"],
            correctIndex: 1,
            explanation: "F2 changes on every screen: Lookup (Main), Reprint (2nd), Post Void (3rd), and Best Buy (4th)."
          },
          {
            question: "What happens to an applied Transaction Discount when you press F9 (Suspend) or F8 (Trx Void)?",
            options: ["It stays permanently", "It resets automatically", "It doubles the discount", "It prints a credit memo"],
            correctIndex: 1,
            explanation: "Suspending (F9) or voiding (F8) a transaction automatically resets any applied discount."
          }
        ]
      }
    ]
  },

  // =========================================================================
  // MODULE 6: Third-Page Functions & Store Readings
  // =========================================================================
  {
    id: "mod-6",
    number: 6,
    title: "Third-Page Functions & Store Readings",
    shortDesc: "Post Void (F2), Sales Data Verification (SDV), Cashier (Y) Reading, and Terminal (Z) Reading.",
    deckPages: "Slides 68-82",
    lessons: [
      {
        id: "les-6-1",
        title: "SDV Check (F10), Cashier (Y) & Terminal (Z) Readings",
        objective: "Verify sales data integrity with SDV first, then execute formal shift (Y) and end-of-day (Z) reconciliation readings.",
        deckSlideRef: "Slides 66-76",
        visualAssets: [
          {
            src: "/assets/modules/module-6-third-page-functions/images/function-keys-3rdpage.webp",
            caption: "Function Keys - 3rd Page (Right Column): Trx Journal, Sales Journal, Cashier Reading, Terminal Reading, and SDV.",
            alt: "3rd Page POS right-column function keys description slide"
          },
          {
            src: "/assets/modules/module-6-third-page-functions/images/function-keys-3rdpage-2.webp",
            caption: "Function Keys - 3rd Page (Bottom Row): F11 Page Up, F12 Page Down, F1 Help (currently disabled), and F2 Post Void.",
            alt: "3rd Page POS bottom-row function keys description slide"
          },
          {
            src: "/assets/modules/module-6-third-page-functions/images/pos-sdv-step1-f10.webp",
            caption: "SDV Step 1 (Run FIRST): Press F5 twice to reach the 3rd Screen, then press F10 (SDV) at the bottom of the right column.",
            alt: "3rd Screen with F10 SDV button highlighted"
          },
          {
            src: "/assets/modules/module-6-third-page-functions/images/pos-sdv-step2-f10.webp",
            caption: "SDV Step 2: Confirm Saleshdr, Salesdtl, and Paydtl all show 'Tally'. If not tally, report to Service Desk before printing readings.",
            alt: "Sales Data Verification audit screen confirming all counts tally"
          },
          {
            src: "/assets/modules/module-6-third-page-functions/images/pos-cashierread-step1-f8.webp",
            caption: "Cashier Y-Reading Step 1 (Run SECOND): Press F8 (Cashier Rdg) on the 3rd Screen for end-of-shift reconciliation.",
            alt: "3rd Screen with F8 Cashier Rdg button highlighted"
          },
          {
            src: "/assets/modules/module-6-third-page-functions/images/pos-cashierread-step2-f8.webp",
            caption: "Cashier Y-Reading Step 2: Press ENTER to generate and print the shift Y-Reading financial summary.",
            alt: "Generating Y-Reading summary printout"
          },
          {
            src: "/assets/modules/module-6-third-page-functions/images/pos-terminalread-step1-f9.webp",
            caption: "Terminal Z-Reading Step 1 (Run LAST): Press F9 (Terminal Rdg) on the 3rd Screen for end-of-day store closing.",
            alt: "3rd Screen with F9 Terminal Rdg button highlighted"
          },
          {
            src: "/assets/modules/module-6-third-page-functions/images/pos-terminalread-step2-f9.webp",
            caption: "Terminal Z-Reading Step 2: A confirmation prompt appears. Press TAB to highlight [Yes], then press ENTER.",
            alt: "Terminal Reading confirmation prompt"
          },
          {
            src: "/assets/modules/module-6-third-page-functions/images/pos-terminalread-step3-f9.webp",
            caption: "Terminal Z-Reading Step 3: Press ENTER to generate and print the final Z-Reading report.",
            alt: "Final Z-Reading accounting report generation"
          }
        ],
        instructions: [
          "Press F5 twice to navigate from Main -> 2nd -> 3rd Page.",
          "Step 1 - Run SDV FIRST (F10): Press F10 (SDV / Sales Data Verification) on the 3rd Page and verify Saleshdr, Salesdtl, and Paydtl all show 'Tally'. If any row is 'Not Tally', contact your Supervisor and the Service Desk immediately before closing.",
          "Step 2 - Cashier Y-Reading (F8): Press F8 (Cashier Reading) to print the Y-Reading financial summary for shift reconciliation.",
          "Step 3 - Terminal Z-Reading (F9): For end-of-day closing, press F9 (Terminal Reading), press TAB to [Yes], and press ENTER to print the final Z-Reading.",
          "Important: Once the Z-Reading finishes printing, the POS displays 'This terminal has been cleared. It can be used again on the next day.' and locks for the rest of the day. Do NOT run F8 Logout after a Z-Reading (F8 Logout is only for mid-day cashier shift handovers)."
        ],
        keyCallouts: ["1st: F10 SDV Check (Verify Tally)", "2nd: F8 Cashier Y-Reading", "3rd: F9 Terminal Z-Reading"]
      },
      {
        id: "les-6-2",
        title: "Post Void (F2) & Sales Data Verification (SDV)",
        objective: "Ensure sales header, item detail, and payment tallies align across the POS database.",
        deckSlideRef: "Slides 70-71",
        visualAssets: [
          {
            src: "/assets/modules/module-6-third-page-functions/images/pos-postvoid-step1-f2.webp",
            caption: "Post Void Step 1: Press F5 twice to go to the 3rd Page, then press F2 (Post Void) on the bottom row.",
            alt: "3rd Screen with F2 Post Void highlighted"
          },
          {
            src: "/assets/modules/module-6-third-page-functions/images/pos-postvoid-step2-f2.webp",
            caption: "Post Void Step 2: Manager Override prompt appears. Call your Supervisor/Branch Manager to enter credentials and select Yes.",
            alt: "Manager Override prompt for F2 Post Void"
          },
          {
            src: "/assets/modules/module-6-third-page-functions/images/pos-postvoid-step3-f2.webp",
            caption: "Post Void Step 3: On the POST VOID screen, select the completed Official Receipt (OR) from the list and press Alt + Enter.",
            alt: "Post Void select transaction screen with highlighted OR row"
          },
          {
            src: "/assets/modules/module-6-third-page-functions/images/pos-postvoid-step4-f2.webp",
            caption: "Post Void Step 4: Select a Reason (e.g. Wrong price, Wrong product, Changed Mind), verify the receipt preview on the right, and confirm Yes.",
            alt: "Post Void reason selection and receipt confirmation screen"
          },
          {
            src: "/assets/modules/module-6-third-page-functions/images/pos-sdv-step1-f10.webp",
            caption: "SDV Step 1: On the 3rd Screen, press F10 (SDV) at the bottom of the function key column.",
            alt: "3rd Screen with F10 SDV button highlighted"
          },
          {
            src: "/assets/modules/module-6-third-page-functions/images/pos-sdv-step2-f10.webp",
            caption: "SDV Step 2: Inspect the SDV audit table and ensure Header, Detail, and PayDetail counts indicate 'Tally'.",
            alt: "Sales Data Verification audit screen confirming all counts tally"
          }
        ],
        instructions: [
          "When to Use Post Void (F2 on 3rd Page bottom row) - Real Store Example: Unlike Trx Void (which cancels an unpaid transaction), use F2 (Post Void) only when a transaction was ALREADY paid and the Official Receipt was already printed earlier in the same shift - for example, the wrong payment tender was used or the completed receipt must be cancelled and re-rung.",
          "Post Void Steps (F2): Press F5 twice to reach the 3rd Page and press F2 (Post Void) -> call your Store Supervisor or Branch Manager for Manager Override -> select the completed OR from the POST VOID transaction list and press Alt + Enter -> select a Reason, verify the receipt preview on the right, and confirm Yes.",
          "On the 3rd Page, press F10 (SDV) to verify Sales Data before printing your end-of-shift readings.",
          "Check whether the Header, Detail, and PayDetail counts are listed as 'Tally'.",
          "If any row indicates 'Not Tally', take note of the discrepancy and immediately contact your Supervisor and the Service Desk."
        ],
        keyCallouts: ["F2 (3rd): Post Void", "F10 (3rd): SDV Check"],
        recapQuestions: [
          {
            question: "What is the correct End-of-Day closing order on the 3rd Screen?",
            options: [
              "Z-Reading -> Y-Reading -> SDV",
              "SDV (F10) -> Y-Reading (F8) -> Z-Reading (F9)",
              "Y-Reading -> Logout -> SDV",
              "Post Void -> Z-Reading -> SDV"
            ],
            correctIndex: 1,
            explanation: "Always check SDV (F10) FIRST to confirm all tables Tally, then run Cashier Y-Reading (F8), then Terminal Z-Reading (F9)."
          },
          {
            question: "What does the abbreviation SDV stand for?",
            options: ["Sales Discount Verification", "Sales Data Verification", "System Daily Void", "Store Date Value"],
            correctIndex: 1,
            explanation: "SDV stands for Sales Data Verification, checking that Saleshdr, Salesdtl, and Paydtl are Tally."
          },
          {
            question: "Which reading is generated by pressing F8 (Cashier Reading) on the 3rd Screen?",
            options: ["X-Reading", "Y-Reading", "Z-Reading", "SDV Report"],
            correctIndex: 1,
            explanation: "F8 (Cashier Reading) generates the Y-Reading; F9 (Terminal Reading) generates the final Z-Reading."
          },
          {
            question: "Which key on the bottom row of the 3rd Screen opens Post Void?",
            options: ["F2 Post Void", "F6 Non Mdse", "F8 Trx Void", "F10 SDV"],
            correctIndex: 0,
            explanation: "On the 3rd Screen, F2 (bottom row) is Post Void, used to cancel an already-paid same-day receipt."
          }
        ]
      }
    ]
  },

  // =========================================================================
  // MODULE 7: Fourth-Page Functions & Exceptions
  // =========================================================================
  {
    id: "mod-7",
    number: 7,
    title: "Fourth-Page Functions & Exceptions",
    shortDesc: "Customer transaction comments (TIN/Invoice details), eGC reloading (Non Sales), zero-rated sales, returns, and refunds.",
    deckPages: "Slides 83-101",
    lessons: [
      {
        id: "les-7-1",
        title: "Transaction Comments (F3)",
        objective: "Enter BIR-compliant customer details for corporate or tax-exempt transactions.",
        deckSlideRef: "Slides 83, 86-88",
        visualAssets: [
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/functionkeys-4thpage.webp",
            caption: "Function Keys - 4th Page (Right Column): Trx Comment, Non Sales, Zero Rated, Return, and Refund.",
            alt: "4th Page POS right-column function keys description slide"
          },
          {
            src: "/assets/modules/module-1-pos-basics/images/function-keys-4thpage-2.webp",
            caption: "Function Keys - 4th Page (Bottom Row): F11 Page Up, F12 Page Down, F1 Help (currently disabled), and F2 Best Buy (Bonus Buy items).",
            alt: "4th Page POS bottom-row function keys description slide"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-trxcomment-step1-f3.webp",
            caption: "Step 1: Press F3 (TRX Comment) on the 4th Screen to open corporate billing details.",
            alt: "4th Screen with F3 TRX Comment button highlighted"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-trxcomment-step2-f3.webp",
            caption: "Step 2: Enter customer company name, registered business address, and TIN, then press OK.",
            alt: "Transaction Comment entry dialog for corporate customer details"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-trxcomment-step3-f3.webp",
            caption: "Step 3: The transaction comments are recorded and will automatically print on the official sales invoice receipt.",
            alt: "Receipt preview with corporate TIN and buyer address printed"
          }
        ],
        instructions: [
          "Press F5 three times to advance to the 4th Page (or press F11 Page Up from Main Screen to wrap directly to the 4th Page; use F12 to return to Main).",
          "Press F3 (TRX Comment). A 'Customer TIN / Billing Slip' card appears beside the POS register (similar to the BDO, Maya, and GCash slips) showing the customer's registered Company Name ('PRIME HOLDINGS INC.'), TIN ('123-456-789-000'), and Business Address ('150 PIONEER ST. MANDALUYONG CITY').",
          "Type the customer's Company Name, TIN, and Address from the card into the Transaction Comment fields (or click [Use Details] on the card / [Auto-fill from Customer Card] inside the form), then press OK (returns automatically to Main Screen).",
          "These comments will automatically print on the official sales invoice receipt."
        ],
        keyCallouts: ["F3 (4th): TRX Comment", "Customer TIN / Billing Slip Card", "F11: Page Up", "F12: Page Down"]
      },
      {
        id: "les-7-2",
        title: "Returns, Refunds, and Zero-Rated Transactions",
        objective: "Execute returns and refunds with supervisory approval and original receipt references.",
        deckSlideRef: "Slides 90-99",
        visualAssets: [
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-return-step1-f8.webp",
            caption: "Return Step 1: Press F8 (Return) on the 4th Screen and enter Manager Override credentials when prompted.",
            alt: "Manager Override prompt for Item Return"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-return-step2-f8.webp",
            caption: "Return Step 2: Select the return reason code, input the customer's Sales Invoice (SI) number, and press Alt + Enter.",
            alt: "Return reason code and Sales Invoice entry screen"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-return-step3-f8.webp",
            caption: "Return Step 3: Enter the GTIN barcode of the returned item; credit calculations reflect automatically upon pressing ENTER.",
            alt: "Scanning returned item GTIN barcode"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/videos/pos-return-video.mp4",
            caption: "Video Walkthrough: Demonstrating customer item Return/Exchange workflow.",
            alt: "Video demonstration of Item Return procedure"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-refund-step1-f10.webp",
            caption: "Refund Step 1: Press F10 (Refund) on the 4th Screen and enter Manager Override credentials when prompted.",
            alt: "Manager Override prompt for Cash Refund"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-refund-step2-f10.webp",
            caption: "Refund Step 2: Enter the original Official Receipt (OR) Number for the refund, then press Alt + Enter to proceed.",
            alt: "Entering original OR number for cash refund"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-zerorated-step1-f7.webp",
            caption: "Zero-Rated Step 1: Press F7 (Zero Rated) on the 4th Screen before scanning items.",
            alt: "4th Screen with F7 Zero Rated button highlighted"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-zerorated-step2-f7.webp",
            caption: "Zero-Rated Step 2: Enter Manager Override credentials to authorize VAT-exempt status.",
            alt: "Manager Override authorization for Zero-Rated Sale"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-zerorated-step3-f7.webp",
            caption: "Zero-Rated Step 3: Scan tax-exempt items with VAT automatically removed from the total.",
            alt: "Scanning items under Zero-Rated VAT exemption"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/videos/pos-zerorated-video.mp4",
            caption: "Video Walkthrough: Demonstrating Zero-Rated sale authorization and scanning.",
            alt: "Video demonstration of Zero-Rated transaction"
          }
        ],
        instructions: [
          "Always Call Your Supervisor or Branch Manager for Returns, Refunds & Zero-Rated Sales: All three 4th-Page exception workflows require physical inspection and Manager Override authorization by your Store Supervisor or Branch Manager.",
          "For Item Returns / Exchange (F8 on 4th Page) - Real Store Example: Use F8 (Return) when a customer brings back a regular item (e.g., defective or wrong size/variant within the 7-day return policy) along with their original Sales Invoice (SI) to exchange it. Press F8 (Return), call your Supervisor or Branch Manager for Manager Override, input the original SI number and reason, and scan the returned item's GTIN barcode.",
          "For Cash Refunds (F10 on 4th Page) - Real Store Example: Use F10 (Refund) when an approved return requires refunding the customer's payment from an original Official Receipt (ORNO). Press F10 (Refund), call your Supervisor or Branch Manager to authorize the Manager Override, and enter the original ORNO.",
          "For Zero-Rated Sales (F7 on 4th Page) - Real Store Example: In the store, F7 (Zero Rated) is used when a foreigner / foreign tourist is on vacation here in the Philippines (or a diplomatic/PEZA-exempt buyer) so they are entitled to Zero VAT (0% VAT). Press F7 (Zero Rated) BEFORE scanning vatable items and call your Store Supervisor or Branch Manager to authorize the VAT exemption."
        ],
        keyCallouts: ["F8 (4th): Return", "F10 (4th): Refund", "F7 (4th): Zero Rated"]
      },
      {
        id: "les-7-3",
        title: "eGC Reloading (F4 Non Sales)",
        objective: "Process LNQR eGC reloading using the 4th-Screen F4 Non Sales function and complete the Acknowledgement Receipt payment.",
        deckSlideRef: "Slides 84-85, eGC Reloading SOP",
        visualAssets: [
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-egc-reload-step1.webp",
            caption: "Step 1: Go to the fourth page of POS then press F4 Non Sales.",
            alt: "4th Screen of POS showing F4 Non Sales button"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-egc-reload-step2.webp",
            caption: "Step 2: On the NON SALES screen, select 'LNQR EGC' under Select Charge.",
            alt: "NON SALES screen with LNQR EGC selected under Select Charge"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-egc-reload-step3.webp",
            caption: "Step 3: Enter the amount (e.g. 500) in Enter Price. Press Tab key to Ok then press Enter key.",
            alt: "NON SALES screen with 500 entered in Enter Price"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-egc-reload-step4.webp",
            caption: "Step 4: Once the pop-up ('The amount to be loaded is P500. Are you sure you want to proceed?') appears, press Tab key to Ok then press Enter key.",
            alt: "Unnamed confirmation pop-up asking if you are sure you want to proceed with loading P500"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-egc-reload-step5.webp",
            caption: "Step 5: The LNQR EGC line item (UPC S400000001352, Type VE) is posted on the Main Screen. Press F4 Payment to proceed to payment.",
            alt: "Main Screen showing LNQR EGC line item S400000001352 for 500.00 VE"
          },
          {
            src: "/assets/modules/module-7-fourth-page-functions/images/pos-egc-reload-step6.webp",
            caption: "Step 6: On the Payment Screen (Acknowledgement Receipt), enter the cash amount (500) and press Enter or click [Ok].",
            alt: "Payment Screen showing Acknowledgement Receipt for LNQR EGC 500.00 VE and Cash Payment Details"
          }
        ],
        instructions: [
          "Go to the 4th Page of the POS (press F5 three times or F11 Page Up from the Main Screen) then press F4 (Non Sales).",
          "On the NON SALES screen, select 'LNQR EGC' under Select Charge.",
          "Enter the reload amount (e.g. 500) in the Enter Price field, press the TAB key to highlight [Ok], then press the ENTER key.",
          "When the confirmation pop-up ('The amount to be loaded is P500. Are you sure you want to proceed?') appears, press the TAB key to [Ok] then press the ENTER key.",
          "The POS returns to the Main Screen and posts the line item (UPC: S400000001352, Description: LNQR EGC, Type: VE). Press F4 (Payment) and tender the payment to print the Acknowledgement Receipt."
        ],
        keyCallouts: ["F4 (4th): Non Sales", "Charge: LNQR EGC", "TAB -> Ok -> ENTER", "F4: Payment"],
        recapQuestions: [
          {
            question: "On the 4th Screen, which key enables Zero-Rated VAT exemption (before scanning items)?",
            options: ["F3 Trx Comment", "F7 Zero Rated", "F8 Return", "F10 Refund"],
            correctIndex: 1,
            explanation: "Press F7 (Zero Rated) on the 4th Screen with Manager Override BEFORE scanning items."
          },
          {
            question: "Which 4th Screen key records a customer's Name, TIN, and Company Address?",
            options: ["F2 Best Buy", "F3 Trx Comment", "F4 Non Sales", "F8 Return"],
            correctIndex: 1,
            explanation: "Use F3 (Trx Comment) on the 4th Screen to print BIR customer billing/TIN details on the receipt."
          },
          {
            question: "Which key on the 4th Screen is used for Return/Exchange vs. Refund?",
            options: ["F7 Return / F8 Refund", "F8 Return / F10 Refund", "F4 Return / F6 Refund", "F2 Return / F3 Refund"],
            correctIndex: 1,
            explanation: "F8 is Return/Exchange and F10 is Refund; both require Manager Override and the original ORNO/SI."
          },
          {
            question: "Where do you select LNQR EGC reloading?",
            options: ["F4 Non Sales (4th Screen)", "F6 Non Mdse (Main Screen)", "F3 Bank Card (Payment)", "F5 Gift Cert"],
            correctIndex: 0,
            explanation: "Go to the 4th Screen, press F4 (Non Sales), and select LNQR EGC."
          }
        ]
      }
    ]
  },

  // =========================================================================
  // MODULE 8: Payment Screen & Tender Methods
  // =========================================================================
  {
    id: "mod-8",
    number: 8,
    title: "Payment Screen & Tender Methods",
    shortDesc: "Processing Cash with change calculation, Bank Cards, GCash, NBS Gift Cards, Coupons, and Sulit Coins.",
    deckPages: "Slides 102-118",
    lessons: [
      {
        id: "les-8-1",
        title: "Cash Tender & Change Computation",
        objective: "Navigate to the payment screen, enter tender amount, and confirm change balance.",
        deckSlideRef: "Slides 102-103",
        visualAssets: [
          {
            src: "/assets/modules/module-8-payment-screens/images/functionkeys-paymentscreen.webp",
            caption: "Function Keys - Payment Screen: F1 Cancel, F2 Cash, F3 Bank Card, F5 Gift Cert, F6 Coupon, F8 Credit Memo, and F9 Sulit Coins.",
            alt: "Payment Screen POS function keys description slide"
          },
          {
            src: "/assets/modules/module-8-payment-screens/images/pos-cashpayment-step1-f2.webp",
            caption: "Cash Tender: Cash is selected by default upon opening the Payment Screen. Directly enter the amount handed by the customer.",
            alt: "Payment screen with F2 Cash tender button highlighted"
          },
          {
            src: "/assets/modules/module-3-item-lookup-loyalty/images/lnqr-payment-change-display.webp",
            caption: "Change Computation: After confirming the cash tender, the Change row highlights the exact change due to the customer before receipt generation.",
            alt: "Payment screen displaying calculated Change due to customer"
          }
        ],
        instructions: [
          "When all items are entered on the Main screen, press F4 (Payment).",
          "The BONUS BUY LIST appears first (it can also be opened manually via F2 Best Buy on the 4th Page bottom row). If the customer wants a bonus paper bag, check the item and press Alt+Enter ([OK]); if no bag is selected, press Alt+B (or click [CANCEL]) and confirm [Yes] to return to the Main Screen.",
          "Press F4 (Payment) again. In the Choose Option dialog, select option 1 (None) if the customer has no loyalty card (or 2 for LNC / 3 for LNQR).",
          "Note on Applied Discounts: Any Transaction Discount (such as Senior Citizen or PWD 20%) is hidden on the Main Screen but automatically takes effect here on the Payment Screen (Sales shows the discounted total due) and prints on the Electronic Journal receipt.",
          "On the Payment Screen, Cash is already selected by default - no need to press F2 again. Directly type the amount handed by the customer (e.g. 250.00 or 500.00).",
          "Partial Payment / Split Tender Accommodation: If the customer tenders an amount less than the total due, a 'Partial Payment / Split Tender Required' modal appears so you can accommodate another payment method (e.g., pay the remaining balance with Cash (F2) or Card / E-Wallet (F3)).",
          "Press Enter or click [Ok] to confirm tender, observe the calculated Change due to the customer, and wait for the simulated receipt to generate."
        ],
        keyCallouts: ["F4: Payment Flow", "Alt+B: Bonus Buy Cancel", "1: None (or 2/3 for Loyalty)", "Split Tender: Partial Payment Prompt", "Enter: Confirm Cash Tender"]
      },
      {
        id: "les-8-2",
        title: "Credit Card Terminal & E-Wallets (GCash / Maya)",
        objective: "Process credit/debit card terminal swipes and mobile wallet (GCash/Maya) reference numbers via F3 Bank Card.",
        deckSlideRef: "Slides 104-109",
        visualAssets: [
          {
            src: "/assets/modules/module-8-payment-screens/images/pos-cardpayment-step1-f3.webp",
            caption: "Card Payment Step 1: Press F3 (Bank Card), select CREDIT CARD, and on 'Please Swipe Credit Card' enter 16 zeros (0000000000000000) per store procedure.",
            alt: "Credit Card tender entry screen"
          },
          {
            src: "/assets/modules/module-8-payment-screens/images/pos-cardpayment-step2-f3.webp",
            caption: "Card Payment Step 2: Press 'H' then 'X' so only 'X' appears in Card Holder, select Card Terminal/Hypercom (BDO for Credit/Sale, BDO EPS for Debit, or METROBANK), verify Valid Until (today's transaction date), copy the 6-character Auth Code and 6-digit Sales Slip # from the terminal slip, and press Ok.",
            alt: "Card authorization details prompt"
          },
          {
            src: "/assets/modules/module-8-payment-screens/images/pos-gcash-step1-f3.webp",
            caption: "GCash / Maya & Split Tender: Press F3 (Bank Card), select GCASH or MAYA, and enter the Amount and Reference No. If the payment is less than the balance due, use the Partial Payment modal to settle the remaining balance with Cash (F2) or Card/E-Wallet (F3).",
            alt: "GCash mobile wallet payment entry screen"
          }
        ],
        instructions: [
          "On the Payment Screen, press F3 (Bank Card) to open the card and electronic wallet selector.",
          "Swipe Card Store Procedure (16 Zeros): For Credit/Debit Card, select 'CREDIT CARD' and press [Ok]. On the 'Please Swipe Credit Card' field, the actual store procedure is to enter 16 zeros ('0000000000000000' - or click [Fill 16 Zeros]) and press Enter or [Ok].",
          "Card Holder Shortcut ('H' then 'X'): On the Card Payment Details page, press 'H' then 'X' on your keyboard (or tap [H→X]). Pressing 'H' activates the Card Holder field without typing 'H', and pressing 'X' places only 'X' in the Card Holder field.",
          "Card Terminal / Hypercom Selection (BDO, BDO EPS, METROBANK): In the Card Terminal/Hypercom dropdown, select from 'BDO', 'BDO EPS', or 'METROBANK'. Take note that the Hypercom terminal prints a different receipt depending on what the customer used: for a Debit card, select 'BDO EPS' (prints BDO EPS DEBIT SALE); for a Credit card / regular Sale, select 'BDO' (prints CARD SALE); or select 'METROBANK' for Metrobank terminals.",
          "Valid Until & Slip Details: Verify that 'Valid Until' is set to the date of the transaction (YYYY-MM-DD), copy the 6-character Authorization Code and 6-digit Sales Slip / Invoice No. from the Hypercom terminal slip on the right, and click [Ok].",
          "For GCash or Maya: Press F3 (Bank Card), select 'GCASH' (or 'MAYA') and press [Ok]. Enter the Amount paid, copy the Reference No. from the terminal preview, and click [Ok].",
          "Partial Payment / Split Tender Prompt: If the customer's GCash, E-Wallet, or Card payment is not enough to cover the full amount due (e.g., customer paid ₱200 in GCash on a ₱420 total), a 'Partial Payment / Split Tender Required' modal automatically appears so you can accommodate another payment method (such as paying the remaining balance with Cash (F2) or another Card/E-Wallet (F3))."
        ],
        keyCallouts: ["Swipe Card: 16 Zeros (0000000000000000)", "Card Holder: Press 'H' then 'X' -> X", "Hypercom: BDO (Credit/Sale) | BDO EPS (Debit) | METROBANK", "Valid Until: Transaction Date", "Partial Payment Modal: Split Tender Balance"]
      },
      {
        id: "les-8-3",
        title: "LNQR Sulit Coins Redemption & NBS Gift Card",
        objective: "Redeem customer LNQR Sulit Coins with split cash balance and process NBS Gift Card / Sodexho Pass tenders.",
        deckSlideRef: "Slides 110-114",
        visualAssets: [
          {
            src: "/assets/modules/module-8-payment-screens/images/pos-sulitcoins-step1.webp",
            caption: "Sulit Coins Step 1: Press F3 (Bank Card), select LNQR Sulit Coins, press TAB to highlight [Ok], and press ENTER.",
            alt: "Selecting LNQR Sulit Coins option on Payment screen"
          },
          {
            src: "/assets/modules/module-8-payment-screens/images/pos-sulitcoins-step2.webp",
            caption: "Sulit Coins Step 2: Enter the Sulit Coins amount to redeem, scan the customer's LNQR barcode, and confirm before tendering the remaining cash balance.",
            alt: "Sulit Coins amount and customer QR code entry screen"
          },
          {
            src: "/assets/modules/module-8-payment-screens/images/pos-sulitcoins-step3.webp",
            caption: "Sulit Coins Step 3: Confirmation popup displays completed LNQR processing; press ENTER to finalize receipt.",
            alt: "Confirmation popup for completed Sulit Coins redemption"
          },
          {
            src: "/assets/modules/module-8-payment-screens/videos/pos-sulitcoins-video.mp4",
            caption: "Video Walkthrough: Demonstrating full LNQR Sulit Coins loyalty redemption and payment.",
            alt: "Video demonstration of Sulit Coins payment flow"
          },
          {
            src: "/assets/modules/module-8-payment-screens/images/pos-giftcard-step1-f3.webp",
            caption: "NBS Gift Card: Press F3 (Bank Card), select NBS GIFTCARD, and input the Voucher Amount and Voucher Code.",
            alt: "NBS Gift Card redemption screen"
          }
        ],
        instructions: [
          "For LNQR Sulit Coins: Because the customer is redeeming LNQR Sulit Coins, choose option '3. LNQR / LNQR PLUS' on the Choose Option prompt and scan/verify their LNQR code.",
          "On the Payment Screen, press F3 (Bank Card), select 'LNQR Sulit Coins', and click [Ok].",
          "Enter or verify the Sulit Coins amount to redeem (e.g. 29.00) and the customer's LNQR code, then click [Ok].",
          "The register automatically returns to Cash Payment Details for the remaining balance. Enter the cash tendered and press Enter, then confirm the 'LNQR has been updated!' dialog.",
          "For NBS Gift Card: Choose option '1. None', press F3 (Bank Card), select 'NBS GIFTCARD', click [Ok], verify the Voucher Amount and Voucher Code, and click [Ok]."
        ],
        keyCallouts: ["Option 3: LNQR / LNQR PLUS", "F3 -> LNQR Sulit Coins", "Split Tender: Coins + Cash Balance", "F3 -> NBS GIFTCARD"]
      },
      {
        id: "les-8-4",
        title: "Gift Certificates (F5), Promo Coupons (F6) & Credit Memo (F8)",
        objective: "Accept paper Gift Certificates, Promotional Coupons (With/Without Series), and store Credit Memos.",
        deckSlideRef: "Slides 115-118",
        visualAssets: [
          {
            src: "/assets/modules/module-8-payment-screens/images/pos-giftcert-step1-f5.webp",
            caption: "Gift Certificate Step 1: Press F5 (Gift Cert), select certificate series type, and scan or type GC number.",
            alt: "Gift Certificate category selection"
          },
          {
            src: "/assets/modules/module-8-payment-screens/images/pos-giftcert-step2-f5.webp",
            caption: "Gift Certificate Step 2: Fill in the required verification details of the gift certificate.",
            alt: "Gift Certificate details entry prompt"
          },
          {
            src: "/assets/modules/module-8-payment-screens/images/pos-coupon-step1-f6.webp",
            caption: "Coupon Step 1: Press F6 (Coupon), choose series category (With Series / Without Series), and select the promotional coupon type.",
            alt: "Coupon category selection screen"
          },
          {
            src: "/assets/modules/module-8-payment-screens/images/pos-coupon-step2-f6.webp",
            caption: "Coupon Step 2: Fill in the required details of the promotional coupon and press Process Payment / Ok.",
            alt: "Coupon details entry prompt"
          },
          {
            src: "/assets/modules/module-8-payment-screens/images/pos-creditmemo-step1-f8.webp",
            caption: "Credit Memo (F8): Press F8 (Credit Memo) on the Payment Screen, enter the Credit Memo number and amount, and press Ok.",
            alt: "Payment screen showing F8 Credit Memo tender entry"
          }
        ],
        instructions: [
          "For Gift Certificates: On the Payment Screen, press F5 (Gift Cert.), choose Without Series, With Series, or Specialty Store GC, then scan the GC barcode or enter the GC number and required details, and press Enter or click [Ok].",
          "For Promotional Coupons: Press F6 (Coupon), select 'Without Series' or 'With Series' in the Coupon Type dropdown, choose the promo campaign (e.g. NBS), fill out the required details, and press Enter or click [Ok].",
          "For Store Credit Memo: Press F8 (Credit Memo), select between Refund Credit Memo and GC Credit Memo, fill out the code and credit memo amount, and press Enter or click [Ok]."
        ],
        keyCallouts: ["F5: Gift Cert.", "F6: Promo Coupon (With/Without Series)", "F8: Credit Memo"],
        recapQuestions: [
          {
            question: "Which Payment Screen key handles Credit Cards, GCash, NBS Gift Card, and LNQR Sulit Coins?",
            options: ["F2 Cash", "F3 Bank Card", "F5 Gift Cert.", "F6 Coupon"],
            correctIndex: 1,
            explanation: "Press F3 (Bank Card) on the Payment Screen to access Credit/Debit Cards, GCash/Maya, NBS Gift Card, and LNQR Sulit Coins."
          },
          {
            question: "Which Payment Screen key accepts paper Gift Certificates?",
            options: ["F2 Cash", "F3 Bank Card", "F5 Gift Cert.", "F8 Credit Memo"],
            correctIndex: 2,
            explanation: "F5 (Gift Cert.) processes Without Series, With Series, and Specialty Store Gift Certificates."
          },
          {
            question: "Which Payment Screen key accepts promo vouchers such as With Series / Without Series coupons?",
            options: ["F5 Gift Cert.", "F6 Coupon", "F7 E-Purse", "F8 Credit Memo"],
            correctIndex: 1,
            explanation: "Press F6 (Coupon) for promotional coupons and vouchers."
          },
          {
            question: "Which Payment Screen key is used for Refund Credit Memo or GC Credit Memo?",
            options: ["F3 Bank Card", "F5 Gift Cert.", "F6 Coupon", "F8 Credit Memo"],
            correctIndex: 3,
            explanation: "Press F8 (Credit Memo) to redeem Refund or GC Credit Memos."
          }
        ]
      }
    ]
  },

  // =========================================================================
  // MODULE 9: Knowledge Check & Practical Certification
  // =========================================================================
  {
    id: "mod-9",
    number: 9,
    title: "Knowledge Check & Practical Certification",
    shortDesc: "Recap evaluation and preparation for hands-on cashier simulator assessment.",
    deckPages: "Slides 119-120",
    lessons: [
      {
        id: "les-9-1",
        title: "Final Review & Assessment Readiness",
        objective: "Verify comprehension of function key mappings and prepare for practical simulation.",
        deckSlideRef: "Slides 119-120",
        visualAssets: [
          {
            src: "/assets/modules/module-9-finalreview/images/practical-exam-guide.svg",
            caption: "Practical Certification Exam Guide: Overview of the 7 customer cases, 70%+ / 5-of-7 passing criteria, and SDV -> Y-Reading -> Z-Reading closing sequence.",
            alt: "Practical Certification Exam Guide showing exam format, passing requirements, closing sequence, and reminders"
          }
        ],
        instructions: [
          "Review function key actions across all 5 POS screens (Main, 2nd, 3rd, 4th, Payment).",
          "Remember the Store Supervisor / Branch Manager Override Rule: In the store, whenever an operation requires a Manager Override - such as Item Void (F7, when you punched a wrong item, punched too many, or the customer changed their mind), Transaction Void (F8), Transaction Discounts (F6), Price Change (F3), Recall (F7), Reprint (F2), No Sale (F9), Post Void (F2), Zero-Rated (F7), Return (F8), or Refund (F10) - you must call your Supervisor or Branch Manager to verify and enter their override credentials.",
          "Remember the End-of-Day Closing Sequence: Run SDV Check (F10) -> Y-Reading (F8) -> Z-Reading (F9). Once Z-Reading finishes printing, the POS displays 'This terminal has been cleared. It can be used again on the next day.' and ends the shift automatically (no Logout step after Z-Reading).",
          "Practical Exam Pass Mark: Accommodate at least 5 of 7 customer cases with an overall score of 70% or higher within 20 minutes to earn your Official NBS Cashier Certificate."
        ],
        keyCallouts: ["Start Practical Assessment: Test your skills"]
      }
    ]
  }
];
