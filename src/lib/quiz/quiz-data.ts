export type QuizOptionKey = "A" | "B" | "C" | "D";

export interface KnowledgeQuizQuestion {
  id: string;
  number: number;
  question: string;
  options: Record<QuizOptionKey, string>;
  correctOption: QuizOptionKey;
  explanation: string;
}

export type BugChallengeId = "food-delivery" | "ecommerce-checkout" | "analytics-dashboard";
export type BugDifficulty = "Easy" | "Medium" | "Hard";

export interface UxBugIssue {
  number: number;
  title: string;
  location: string;
  explanation: string;
  /** Pin coordinates as percentage (0..100) relative to the flawed UI mockup frame */
  x: number;
  y: number;
}

export interface BugChallengeRound {
  id: BugChallengeId;
  roundNumber: number;
  title: string;
  productName: string;
  difficulty: BugDifficulty;
  defaultTimerSeconds: number;
  brief: string;
  issues: UxBugIssue[];
}

export interface BugScoringRules {
  exactPoints: number;
  within1Points: number;
  within2Points: number;
  within3Points: number;
}

export const QUIZ_DEFAULT_TIMER_SECONDS = 20;

export const DEFAULT_BUG_SCORING_RULES: BugScoringRules = {
  exactPoints: 5,
  within1Points: 3,
  within2Points: 2,
  within3Points: 1,
};

export const UX_QUIZ_QUESTIONS: KnowledgeQuizQuestion[] = [
  {
    id: "q1",
    number: 1,
    question: "Which metric best indicates whether users can successfully complete a task?",
    options: {
      A: "Number of page views",
      B: "Task success rate",
      C: "Number of colours used",
      D: "Time spent on the homepage",
    },
    correctOption: "B",
    explanation:
      "Task success rate measures the percentage of users who successfully complete a specific task.",
  },
  {
    id: "q2",
    number: 2,
    question: "In UX design, what does an affordance describe?",
    options: {
      A: "The visual appearance of an interface",
      B: "The possible actions an object allows",
      C: "The colour contrast of a button",
      D: "The loading speed of a website",
    },
    correctOption: "B",
    explanation: "Affordances communicate what actions are possible with an interface element.",
  },
  {
    id: "q3",
    number: 3,
    question: "What is the primary purpose of usability testing?",
    options: {
      A: "To check the visual appeal of a design",
      B: "To identify problems users face while interacting with a product",
      C: "To increase the number of features",
      D: "To test the developer's coding skills",
    },
    correctOption: "B",
    explanation:
      "Usability testing helps identify usability issues by observing real users completing tasks.",
  },
  {
    id: "q4",
    number: 4,
    question: "What is progressive disclosure?",
    options: {
      A: "Showing all features at once",
      B: "Hiding important information permanently",
      C: "Revealing information and options when they are needed",
      D: "Reducing the number of pages in an app",
    },
    correctOption: "C",
    explanation:
      "Progressive disclosure reduces cognitive load by presenting relevant information at the right time.",
  },
  {
    id: "q5",
    number: 5,
    question:
      "A large number of users abandon a form halfway through. What should you investigate first?",
    options: {
      A: "The website's logo",
      B: "The form's length, complexity and validation experience",
      C: "The footer design",
      D: "The number of animations",
    },
    correctOption: "B",
    explanation:
      "Long forms, unclear fields and poor validation can create friction and cause abandonment.",
  },
  {
    id: "q6",
    number: 6,
    question: "What is the main difference between usability testing and A/B testing?",
    options: {
      A: "They are exactly the same",
      B: "Usability testing observes user behaviour, while A/B testing compares variations using measurable outcomes",
      C: "A/B testing is only for mobile apps",
      D: "Usability testing only measures page speed",
    },
    correctOption: "B",
    explanation:
      "Usability testing helps understand why users struggle, while A/B testing compares which variation performs better.",
  },
  {
    id: "q7",
    number: 7,
    question: "Which design approach reduces the need for users to remember information?",
    options: {
      A: "Recognition rather than recall",
      B: "More animations",
      C: "Hidden navigation",
      D: "Complex menus",
    },
    correctOption: "A",
    explanation:
      "Recognition makes options visible so users can identify them instead of remembering information from memory.",
  },
  {
    id: "q8",
    number: 8,
    question:
      "Which of the following is the strongest indicator of a successful checkout experience?",
    options: {
      A: "More promotional banners",
      B: "Higher checkout task completion rate",
      C: "More colours on the page",
      D: "Longer time spent on checkout",
    },
    correctOption: "B",
    explanation:
      "A higher task completion rate indicates that more users are successfully completing the checkout process.",
  },
  {
    id: "q9",
    number: 9,
    question:
      "You are designing a dashboard for both beginners and expert users. What is a good approach?",
    options: {
      A: "Show every advanced feature to everyone",
      B: "Remove all advanced features",
      C: "Provide a simple default experience with access to advanced controls when needed",
      D: "Create a completely different product for every user",
    },
    correctOption: "C",
    explanation: "A layered interface can support beginners without limiting experienced users.",
  },
  {
    id: "q10",
    number: 10,
    question: "What is the primary purpose of a prototype?",
    options: {
      A: "To replace the final product",
      B: "To test and communicate design ideas before development",
      C: "To improve server performance",
      D: "To write production code",
    },
    correctOption: "B",
    explanation:
      "Prototypes help validate interactions, flows and design concepts before investing in development.",
  },
  {
    id: "q11",
    number: 11,
    question: "Which of these is an example of a dark pattern?",
    options: {
      A: "Clear cancellation instructions",
      B: "Transparent pricing",
      C: "Making it deliberately difficult to unsubscribe from a service",
      D: "Providing accessible form labels",
    },
    correctOption: "C",
    explanation: "Dark patterns manipulate users into actions they may not want to take.",
  },
  {
    id: "q12",
    number: 12,
    question:
      "A user clicks a button but receives no feedback. Which UX principle is being violated?",
    options: {
      A: "Consistency and standards",
      B: "Visibility of system status",
      C: "Aesthetic and minimalist design",
      D: "Flexibility and efficiency of use",
    },
    correctOption: "B",
    explanation:
      "Users should receive clear feedback about what is happening after they interact with an interface.",
  },
];

export const SPOT_THE_BUG_ROUNDS: BugChallengeRound[] = [
  {
    id: "food-delivery",
    roundNumber: 1,
    title: "Food Delivery App",
    productName: "TiffinDash Mobile",
    difficulty: "Easy",
    defaultTimerSeconds: 35,
    brief:
      "Inspect this mobile food ordering screen carefully. Spot usability, hierarchy, contrast, copy, and touch-target issues.",
    issues: [
      {
        number: 1,
        title: "Low-contrast delivery address",
        location: "Top-left location header",
        explanation:
          "Pale grey address text on a white background fails WCAG AA readability, making it hard to confirm the active delivery address.",
        x: 24,
        y: 8,
      },
      {
        number: 2,
        title: "Cramped header icon touch targets",
        location: "Top-right notification & profile icons",
        explanation:
          "Tiny 18px icon buttons placed 4px apart fall well below the 44px minimum mobile touch target and invite accidental taps.",
        x: 84,
        y: 8,
      },
      {
        number: 3,
        title: "Ambiguous search placeholder & icon mismatch",
        location: "Search input bar",
        explanation:
          "The placeholder 'Type here...' gives no clue whether users can search dishes, restaurants, or cuisines, and pairs an off-style heavy icon.",
        x: 45,
        y: 17,
      },
      {
        number: 4,
        title: "Misaligned category chips & truncated label",
        location: "Horizontal cuisine filter row",
        explanation:
          "Category pills sit on uneven vertical baselines with inconsistent gaps and cut off 'Birya...' mid-word.",
        x: 72,
        y: 25,
      },
      {
        number: 5,
        title: "Inverted promo banner hierarchy",
        location: "Featured offer banner",
        explanation:
          "A loud 'LIMITED' label overshadows the actual '20% OFF' discount while hiding eligibility terms in unreadable 8px type.",
        x: 44,
        y: 36,
      },
      {
        number: 6,
        title: "Unclear CTA button label ('Do it')",
        location: "First dish card action button",
        explanation:
          "Action labels must clearly state the outcome ('Add' or 'Add to Cart'); 'Do it' forces users to guess what clicking triggers.",
        x: 80,
        y: 54,
      },
      {
        number: 7,
        title: "Poor price & rating grouping",
        location: "First dish card metadata",
        explanation:
          "The dish price floats far right away from the title while the rating sits separated near the ETA, breaking Gestalt proximity.",
        x: 34,
        y: 54,
      },
      {
        number: 8,
        title: "Inconsistent card typography",
        location: "Second dish card title & price",
        explanation:
          "Card 2 switches to an italic serif heading and mismatched font weight compared to Card 1, breaking visual consistency.",
        x: 42,
        y: 67,
      },
      {
        number: 9,
        title: "Cryptic technical error banner",
        location: "Inline warning strip above checkout bar",
        explanation:
          "'Error 409: Invalid state' exposes raw developer jargon without explaining what failed or how the user can fix it.",
        x: 50,
        y: 78,
      },
      {
        number: 10,
        title: "Low-contrast checkout CTA & missing cart summary",
        location: "Sticky checkout bar ('Submit')",
        explanation:
          "White text on bright yellow fails contrast, the label 'Submit' is generic for checkout, and item count/total is missing.",
        x: 74,
        y: 86,
      },
      {
        number: 11,
        title: "Unlabeled bottom nav with no active state",
        location: "Bottom navigation bar",
        explanation:
          "Icon-only navigation mixes filled and outlined styles with no labels or active highlight, leaving users unsure which tab is open.",
        x: 46,
        y: 95,
      },
    ],
  },
  {
    id: "ecommerce-checkout",
    roundNumber: 2,
    title: "E-commerce Checkout",
    productName: "CraftKart Checkout",
    difficulty: "Medium",
    defaultTimerSeconds: 40,
    brief:
      "Examine this desktop e-commerce checkout page. Look for form usability, hierarchy, pricing clarity, navigation, and feedback flaws.",
    issues: [
      {
        number: 1,
        title: "Distracting marketing navigation in checkout",
        location: "Top navigation header",
        explanation:
          "Exposing 'Blog', 'Careers', and 'Offers' links during checkout creates exit paths that increase cart abandonment.",
        x: 52,
        y: 6,
      },
      {
        number: 2,
        title: "Ambiguous multi-step progress indicator",
        location: "Checkout stepper bar",
        explanation:
          "Both Step 2 ('Payment') and Step 3 ('Review') appear active simultaneously while Step 1 lacks a clear completed indicator.",
        x: 34,
        y: 14,
      },
      {
        number: 3,
        title: "Placeholder-only form fields",
        location: "Shipping name & phone inputs",
        explanation:
          "Relying solely on placeholders without persistent labels forces users to remember field names once they start typing.",
        x: 20,
        y: 26,
      },
      {
        number: 4,
        title: "Inconsistent required-field indicators",
        location: "Shipping details section",
        explanation:
          "Mixing an asterisk on one field, '(optional)' on another, and nothing on mandatory address inputs creates ambiguity.",
        x: 51,
        y: 26,
      },
      {
        number: 5,
        title: "Misaligned multi-column inputs",
        location: "City, State & PIN Code row",
        explanation:
          "Adjacent fields have mismatched heights and uneven vertical alignment, disrupting scannability and form rhythm.",
        x: 26,
        y: 41,
      },
      {
        number: 6,
        title: "Unhelpful inline validation error",
        location: "PIN Code error message",
        explanation:
          "'Invalid input!' in faint pink lacks contrast and never explains the required 6-digit Indian PIN code format.",
        x: 51,
        y: 45,
      },
      {
        number: 7,
        title: "Cluttered delivery option cards",
        location: "Shipping method selector",
        explanation:
          "Excessive promo badges and cramped spacing bury the key decision details: delivery date and shipping cost.",
        x: 33,
        y: 56,
      },
      {
        number: 8,
        title: "Tiny misaligned payment radio controls",
        location: "Payment method list",
        explanation:
          "Undersized radio controls with uneven indentation reduce click accuracy and make grouping harder to scan.",
        x: 16,
        y: 67,
      },
      {
        number: 9,
        title: "Missing format hint & disproportionate CVV input",
        location: "Card expiry & CVV row",
        explanation:
          "Expiry omits the expected MM/YY hint while CVV stretches unnecessarily wide instead of visually matching a 3-digit code.",
        x: 44,
        y: 74,
      },
      {
        number: 10,
        title: "Pre-checked dark-pattern add-on",
        location: "Priority Care Protection checkbox",
        explanation:
          "Pre-selecting a paid ₹199 protection plan in tiny low-contrast text tricks users into paying extra unintentionally.",
        x: 28,
        y: 83,
      },
      {
        number: 11,
        title: "Inverted CTA hierarchy & risky button order",
        location: "Bottom checkout action buttons",
        explanation:
          "'Cancel Order' is styled as a bold solid red primary CTA while 'Complete Purchase' looks disabled in muted grey outline.",
        x: 35,
        y: 93,
      },
      {
        number: 12,
        title: "Truncated product item & tiny quantity controls",
        location: "Order summary product row",
        explanation:
          "The item name is cut off mid-word, the '+' control is too small to click comfortably, and there is no remove action.",
        x: 80,
        y: 30,
      },
      {
        number: 13,
        title: "Detached promo input with no feedback",
        location: "Coupon code row in Order Summary",
        explanation:
          "The 'Apply' button uses a mismatched pill shape floating away from the input with no indication of success or error.",
        x: 82,
        y: 49,
      },
      {
        number: 14,
        title: "Inverted price total hierarchy & low-contrast fees",
        location: "Price breakdown in Order Summary",
        explanation:
          "Tax and shipping appear in low-contrast micro text while the final Grand Total is rendered smaller than the Subtotal.",
        x: 80,
        y: 71,
      },
    ],
  },
  {
    id: "analytics-dashboard",
    roundNumber: 3,
    title: "Analytics Dashboard",
    productName: "PulseMetrics Studio",
    difficulty: "Hard",
    defaultTimerSeconds: 45,
    brief:
      "Audit this SaaS analytics dashboard. Look closely for data visualization errors, typography mismatches, contrast failures, and layout flaws.",
    issues: [
      {
        number: 1,
        title: "Unstructured sidebar navigation & mixed icons",
        location: "Left navigation sidebar",
        explanation:
          "Core reports, billing, and system settings are jumbled together with no logical grouping and inconsistent icon weights.",
        x: 9,
        y: 34,
      },
      {
        number: 2,
        title: "Missing active page indicator",
        location: "Left sidebar links",
        explanation:
          "All navigation items share identical styling, giving users no orientation about which dashboard view is currently open.",
        x: 9,
        y: 54,
      },
      {
        number: 3,
        title: "Ambiguous date range label",
        location: "Top bar date filter ('Last Period')",
        explanation:
          "'Last Period' does not clarify whether data spans 7 days, 30 days, or last quarter, nor does it show exact dates.",
        x: 42,
        y: 7,
      },
      {
        number: 4,
        title: "Unaligned header controls & cramped spacing",
        location: "Top-right search, Export & avatar cluster",
        explanation:
          "Toolbar elements sit on uneven vertical baselines with cramped 4px gaps, causing visual friction and misclicks.",
        x: 83,
        y: 7,
      },
      {
        number: 5,
        title: "Cryptic system alert with no recovery action",
        location: "Top inline alert strip",
        explanation:
          "'SYNC_WARN_503: Pipeline stale' uses developer error codes without plain-English impact, timestamp, or a Retry action.",
        x: 56,
        y: 16,
      },
      {
        number: 6,
        title: "Inconsistent KPI formatting & font mixing",
        location: "Top KPI cards row",
        explanation:
          "Cards mix abbreviated numbers ('42.8K'), decimals ('12,480.00'), an unrelated serif font ('8.4%'), and a unitless '312'.",
        x: 63,
        y: 26,
      },
      {
        number: 7,
        title: "Color-only trend cues & misleading polarity",
        location: "KPI percentage deltas",
        explanation:
          "Deltas rely solely on red/green text without arrows or timeframe context, and display higher churn ('+2.1%') in green.",
        x: 34,
        y: 31,
      },
      {
        number: 8,
        title: "Low-contrast KPI secondary labels",
        location: "KPI card subtitles",
        explanation:
          "Ultra-pale grey labels on white cards fail WCAG contrast ratios, making metric names difficult to read on projectors.",
        x: 85,
        y: 23,
      },
      {
        number: 9,
        title: "Missing chart axis units & X-axis labels",
        location: "Revenue Overview line chart",
        explanation:
          "Numeric Y-axis ticks (0–60) omit units (₹K vs users) and the X-axis omits time intervals, rendering trends uninterpretable.",
        x: 24,
        y: 52,
      },
      {
        number: 10,
        title: "Colliding chart legend & indistinguishable colours",
        location: "Revenue Overview chart header",
        explanation:
          "Five near-identical blue/teal series overlap the chart heading, preventing users from distinguishing data series.",
        x: 48,
        y: 42,
      },
      {
        number: 11,
        title: "Ambiguous dual action buttons ('Process' / 'Run')",
        location: "Revenue card top-right actions",
        explanation:
          "Two identical-weight buttons labeled 'Process' and 'Run' provide no clear distinction or primary/secondary hierarchy.",
        x: 62,
        y: 42,
      },
      {
        number: 12,
        title: "Truncated Y-axis distorting bar comparison",
        location: "Conversion Funnel bar chart",
        explanation:
          "Starting the bar chart Y-axis at 45 instead of 0 visually exaggerates minor differences between funnel stages.",
        x: 75,
        y: 56,
      },
      {
        number: 13,
        title: "Left-aligned numeric table columns",
        location: "Campaign Performance table",
        explanation:
          "Revenue and conversion figures are left-aligned without tabular alignment, making magnitude comparisons slow and error-prone.",
        x: 38,
        y: 80,
      },
      {
        number: 14,
        title: "Inconsistent status labels & conflicting colours",
        location: "Table Status column",
        explanation:
          "Equivalent active/completed states are labeled 'Active', 'OK', 'Done', and '1' with arbitrary colour assignments.",
        x: 52,
        y: 82,
      },
      {
        number: 15,
        title: "Tiny unspaced destructive row actions",
        location: "Table Actions column",
        explanation:
          "Microscopic 14px Edit and Delete icons sit flush beside each other with no confirmation cue or label, risking accidental deletion.",
        x: 64,
        y: 84,
      },
      {
        number: 16,
        title: "Unrelated events mixed in Activity widget",
        location: "Bottom-right Team Activity panel",
        explanation:
          "Billing alerts, server errors, and customer signups are dumped into one unsorted feed with uneven row spacing and no timestamps.",
        x: 84,
        y: 82,
      },
    ],
  },
];

export function computeBugGuessPoints(
  guess: number,
  actualCount: number,
  rules: BugScoringRules,
): number {
  const diff = Math.abs(guess - actualCount);
  if (diff === 0) return rules.exactPoints;
  if (diff === 1) return rules.within1Points;
  if (diff === 2) return rules.within2Points;
  if (diff === 3) return rules.within3Points;
  return 0;
}
