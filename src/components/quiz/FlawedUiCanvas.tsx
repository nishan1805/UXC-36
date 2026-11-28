import {
  AlertTriangle,
  BarChart3,
  Bell,
  Clock,
  CreditCard,
  FileText,
  Home,
  LayoutDashboard,
  MapPin,
  Pencil,
  Search,
  Settings,
  ShoppingBag,
  Star,
  Trash2,
  User,
  Users,
} from "lucide-react";
import type { BugChallengeRound, UxBugIssue } from "@/lib/quiz/quiz-data";

interface FlawedUiCanvasProps {
  round: BugChallengeRound;
  showMarkers: boolean;
  spotlightNumber: number | null;
  onSelectIssue?: ((issueNumber: number) => void) | undefined;
  size?: "presentation" | "host";
}

function IssueMarkerOverlay({
  issues,
  spotlightNumber,
  onSelectIssue,
}: {
  issues: UxBugIssue[];
  spotlightNumber: number | null;
  onSelectIssue?: ((issueNumber: number) => void) | undefined;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-30">
      {issues.map((issue) => {
        const isSpotlight = spotlightNumber === issue.number;
        const isDimmed = spotlightNumber !== null && !isSpotlight;
        const Tag = onSelectIssue ? "button" : "div";

        return (
          <Tag
            key={issue.number}
            {...(onSelectIssue
              ? {
                  type: "button" as const,
                  onClick: () => onSelectIssue(issue.number),
                  "aria-label": `Bug ${issue.number}: ${issue.title}`,
                }
              : {})}
            style={{
              left: `${issue.x}%`,
              top: `${issue.y}%`,
            }}
            className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border-2 border-[#380701] font-display text-[11px] leading-none tabular-nums shadow-[2px_2px_0_#380701] transition-transform duration-150 sm:text-xs ${
              isSpotlight
                ? "z-40 h-8 w-8 scale-125 bg-[#F83F28] text-[#FFF7E2] ring-4 ring-[#FFF7E2]"
                : isDimmed
                  ? "z-20 h-6 w-6 bg-[#FFF7E2]/80 text-[#380701]/70 opacity-65 hover:opacity-100"
                  : "z-30 h-7 w-7 bg-[#FF7A1A] text-[#380701] hover:scale-115"
            } ${onSelectIssue ? "cursor-pointer" : ""}`}
            title={`#${issue.number} — ${issue.title}`}
          >
            {issue.number}
          </Tag>
        );
      })}
    </div>
  );
}

/**
 * Round 1: Food Delivery Mobile App ("TiffinDash") — 11 intentional UX/UI issues.
 */
function FoodDeliveryFlawedScreen() {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-white text-slate-900 select-none">
      {/* Top status bar */}
      <div className="flex items-center justify-between bg-slate-50 px-3.5 py-1 text-[9px] font-semibold text-slate-600">
        <span>9:41</span>
        <span>5G · 84%</span>
      </div>

      {/* Header: Bug #1 (low-contrast delivery address) & Bug #2 (cramped tiny icons) */}
      <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <MapPin className="h-3 w-3 shrink-0 text-orange-500" aria-hidden="true" />
            <span className="text-[10px] font-bold text-slate-800">Deliver to Home</span>
          </div>
          {/* Intentional Bug #1: Very poor colour contrast on delivery address */}
          <p className="truncate pl-4 text-[9px] text-[#C8CFD7]">Sector 4, Shankar Nagar, Raipur</p>
        </div>

        {/* Intentional Bug #2: Cramped 18px touch targets placed 4px apart */}
        <div className="flex items-center gap-1">
          <span className="inline-flex h-[18px] w-[18px] items-center justify-center rounded bg-slate-100 text-slate-700">
            <Bell className="h-2.5 w-2.5" aria-hidden="true" />
          </span>
          <span className="inline-flex h-[18px] w-[18px] items-center justify-center rounded bg-slate-100 text-slate-700">
            <User className="h-2.5 w-2.5" aria-hidden="true" />
          </span>
        </div>
      </div>

      {/* Search Bar: Bug #3 (ambiguous placeholder + mismatched heavy solid icon style) */}
      <div className="px-3.5 pt-2.5 pb-1.5">
        <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-slate-900 text-white">
            <Search className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
          </span>
          <span className="text-[10px] text-slate-400">Type here...</span>
        </div>
      </div>

      {/* Category Chips: Bug #4 (misaligned vertical baselines, uneven gaps, truncated "Birya...") */}
      <div className="flex items-start px-3.5 py-1.5">
        <span className="rounded-full bg-orange-500 px-2.5 py-1 text-[9px] font-semibold text-white">
          All
        </span>
        <span className="mt-1 ml-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[9px] text-slate-700">
          Thali
        </span>
        <span className="ml-3 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[9px] text-slate-700">
          North Indian
        </span>
        <span className="mt-0.5 ml-1.5 w-[44px] truncate rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[9px] text-slate-700">
          Biryani
        </span>
      </div>

      {/* Promo Banner: Bug #5 (inverted hierarchy: huge "LIMITED" dwarfs offer, tiny unreadable terms) */}
      <div className="px-3.5 py-1.5">
        <div className="rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-2 text-white">
          <div className="flex items-baseline justify-between">
            <span className="text-[18px] leading-none font-black tracking-wider uppercase">
              LIMITED
            </span>
            <span className="text-[10px] font-medium text-orange-100">20% off today</span>
          </div>
          <p className="mt-1 text-[6.5px] leading-tight text-orange-100/80">
            *Applicable on orders above ₹499 only at select partner kitchens before 9 PM. T&C apply.
          </p>
        </div>
      </div>

      {/* Popular Near You Cards */}
      <div className="flex flex-1 flex-col gap-2 px-3.5 pt-1.5 pb-1">
        <p className="text-[10px] font-bold text-slate-800">Popular near you</p>

        {/* Dish Card 1: Bug #7 (poor grouping of price & rating) + Bug #6 (unclear "Do it" CTA) */}
        <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-2">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-amber-100 text-[9px] font-bold text-amber-800">
            <div className="h-8 w-8 rounded-full border-2 border-amber-400 bg-orange-400/80" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <p className="truncate text-[10.5px] font-bold text-slate-900">Paneer Tikka Bowl</p>
              <span className="text-[8.5px] text-slate-500">25 min</span>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="inline-flex items-center gap-0.5 text-[9px] text-slate-600">
                <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                4.6
              </span>
              <span className="text-[10px] font-semibold text-slate-700">₹280</span>
              {/* Intentional Bug #6: Unclear CTA label */}
              <span className="rounded bg-orange-600 px-2.5 py-0.5 text-[9px] font-bold text-white">
                Do it
              </span>
            </div>
          </div>
        </div>

        {/* Dish Card 2: Bug #8 (inconsistent italic serif typography & mismatched price size) */}
        <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-2">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-rose-100">
            <div className="h-8 w-8 rounded-full border-2 border-rose-300 bg-rose-400/80" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-serif text-[12px] italic font-normal text-slate-900">
              Hyderabadi Dum Biryani
            </p>
            <div className="mt-0.5 flex items-center justify-between">
              <span className="text-[13px] font-light text-slate-500">₹340</span>
              <span className="rounded border border-orange-500 px-2 py-0.5 text-[8.5px] font-semibold text-orange-600">
                Add +
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Inline Error Banner: Bug #9 (cryptic technical error message) */}
      <div className="mx-3.5 mb-1.5 rounded border border-red-200 bg-red-50 px-2.5 py-1 text-[8.5px] font-medium text-red-700">
        Error 409: Invalid state
      </div>

      {/* Sticky Checkout Bar: Bug #10 (low-contrast white on yellow "Submit" CTA, missing total/items) */}
      <div className="mx-3.5 mb-2 flex items-center justify-between rounded-lg bg-slate-900 px-3 py-1.5 text-white">
        <span className="text-[9px] text-slate-300">Cart updated</span>
        <span className="rounded bg-[#FDE047] px-3 py-1 text-[9.5px] font-semibold text-white">
          Submit
        </span>
      </div>

      {/* Bottom Nav: Bug #11 (unlabeled mixed icon styles, no active tab indicator) */}
      <div className="flex items-center justify-around border-t border-slate-200 bg-white px-2 py-2 text-slate-500">
        <Home className="h-3.5 w-3.5 fill-slate-500" aria-hidden="true" />
        <Search className="h-3.5 w-3.5 stroke-[1.25]" aria-hidden="true" />
        <ShoppingBag className="h-3.5 w-3.5 fill-slate-500" aria-hidden="true" />
        <Clock className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
        <User className="h-3.5 w-3.5 stroke-[1.25]" aria-hidden="true" />
      </div>
    </div>
  );
}

/**
 * Round 2: E-commerce Checkout ("CraftKart") — 14 intentional UX/UI issues.
 */
function EcommerceCheckoutFlawedScreen() {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-slate-50 text-slate-900 select-none">
      {/* Top Header: Bug #1 (distracting full marketing navigation during checkout + mixed icons) */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2">
        <span className="text-[12px] font-extrabold tracking-tight text-indigo-700">CraftKart</span>
        <div className="flex items-center gap-3 text-[9px] font-medium text-slate-600">
          <span>Shop</span>
          <span>Offers</span>
          <span>Blog</span>
          <span>Careers</span>
          <span>About</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <Search className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
          <ShoppingBag className="h-3.5 w-3.5 fill-slate-600" aria-hidden="true" />
        </div>
      </div>

      {/* Stepper Bar: Bug #2 (Step 2 & Step 3 both look active; Step 1 has no completed check) */}
      <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-1.5 text-[9px]">
        <span className="text-slate-400">1. Shipping</span>
        <span className="text-slate-300">—</span>
        <span className="rounded bg-indigo-600 px-2 py-0.5 font-semibold text-white">
          2. Payment
        </span>
        <span className="text-slate-300">—</span>
        <span className="rounded bg-indigo-600 px-2 py-0.5 font-semibold text-white">
          3. Review
        </span>
      </div>

      {/* Main 2-column checkout body */}
      <div className="grid flex-1 grid-cols-12 gap-3 p-3.5">
        {/* Left column: Shipping + Payment forms */}
        <div className="col-span-7 flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-3">
          {/* Shipping fields: Bug #3 (placeholder-only) & Bug #4 (inconsistent required markers) */}
          <div>
            <p className="text-[10px] font-bold text-slate-800">Shipping Information</p>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <div className="rounded border border-slate-300 px-2 py-1.5 text-[9px] text-slate-400">
                Full Name *
              </div>
              <div className="rounded border border-slate-300 px-2 py-1.5 text-[9px] text-slate-400">
                Phone (optional)
              </div>
            </div>
            <div className="mt-1.5 rounded border border-slate-300 px-2 py-1.5 text-[9px] text-slate-400">
              Street Address
            </div>

            {/* Bug #5 (misaligned heights/baselines) & Bug #6 (vague low-contrast error message) */}
            <div className="mt-1.5 grid grid-cols-3 items-start gap-2">
              <div className="rounded border border-slate-300 px-2 py-1 text-[9px] text-slate-700">
                Raipur
              </div>
              <div className="mt-1 rounded border border-slate-300 px-2 py-2 text-[9px] text-slate-700">
                Chhattisgarh
              </div>
              <div>
                <div className="rounded border border-rose-300 px-2 py-1 text-[9px] text-slate-700">
                  4920
                </div>
                <p className="mt-0.5 text-[7.5px] text-rose-300">Invalid input!</p>
              </div>
            </div>
          </div>

          {/* Delivery Options: Bug #7 (cluttered promo badges obscuring cost & delivery date) */}
          <div className="mt-2">
            <p className="text-[9.5px] font-bold text-slate-800">Delivery Method</p>
            <div className="mt-1 grid grid-cols-2 gap-1.5">
              <div className="rounded border border-indigo-400 bg-indigo-50/50 px-2 py-1">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="rounded bg-amber-300 px-1 text-[7px] font-bold text-slate-900">
                    HOT
                  </span>
                  <span className="rounded bg-emerald-500 px-1 text-[7px] font-bold text-white">
                    SAVE
                  </span>
                  <span className="text-[8.5px] font-semibold">Express</span>
                </div>
                <p className="mt-0.5 text-[7px] text-slate-400">Est. 2–4 days · ₹99 extra</p>
              </div>
              <div className="rounded border border-slate-200 px-2 py-1">
                <div className="flex items-center gap-1">
                  <span className="rounded bg-pink-200 px-1 text-[7px] font-bold text-pink-800">
                    ECO
                  </span>
                  <span className="text-[8.5px] font-semibold">Standard</span>
                </div>
                <p className="mt-0.5 text-[7px] text-slate-400">Est. 5–7 days · Free</p>
              </div>
            </div>
          </div>

          {/* Payment Section: Bug #8 (tiny misaligned radios) & Bug #9 (no MM/YY hint + overwide CVV) */}
          <div className="mt-2">
            <p className="text-[9.5px] font-bold text-slate-800">Payment</p>
            <div className="mt-1 flex items-center gap-3 text-[8.5px] text-slate-700">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full border border-indigo-600 bg-indigo-600" />
                Card
              </span>
              <span className="mt-1 inline-flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full border border-slate-400" />
                UPI
              </span>
              <span className="-mt-0.5 inline-flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-full border border-slate-400" />
                COD
              </span>
            </div>

            <div className="mt-1.5 grid grid-cols-12 gap-1.5">
              <div className="col-span-4 rounded border border-slate-300 px-2 py-1 text-[8.5px] text-slate-400">
                Expiry
              </div>
              <div className="col-span-8 rounded border border-slate-300 px-2 py-1 text-[8.5px] text-slate-400">
                CVV
              </div>
            </div>
          </div>

          {/* Dark Pattern Add-on: Bug #10 (pre-checked paid protection in tiny pale text) */}
          <div className="mt-2 flex items-center gap-1.5 text-[7.5px] text-slate-400">
            <span className="inline-flex h-2.5 w-2.5 items-center justify-center rounded-xs bg-indigo-600 text-[7px] text-white">
              ✓
            </span>
            <span>Add Priority Care Protection (+₹199 automatically included)</span>
          </div>

          {/* Action Buttons: Bug #11 (inverted CTA hierarchy: bright red Cancel vs muted grey Complete Purchase) */}
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="rounded bg-red-600 px-3.5 py-1.5 text-[9.5px] font-bold text-white">
              Cancel Order
            </span>
            <span className="rounded border border-slate-300 bg-slate-100 px-3 py-1.5 text-[9px] font-medium text-slate-400">
              Complete Purchase
            </span>
          </div>
        </div>

        {/* Right column: Order Summary */}
        <div className="col-span-5 flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-3">
          <div>
            <p className="text-[10px] font-bold text-slate-800">Order Summary</p>

            {/* Cart Item: Bug #12 (truncated name, microscopic + button, no remove control) */}
            <div className="mt-2 flex items-center gap-2 rounded border border-slate-100 bg-slate-50 p-2">
              <div className="h-9 w-9 shrink-0 rounded bg-amber-200/80" />
              <div className="min-w-0 flex-1">
                <p className="w-[82px] truncate text-[9px] font-semibold text-slate-800">
                  Handcrafted Brass Diya Set
                </p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-[9px] font-bold text-slate-700">₹1,450</span>
                  <div className="flex items-center gap-1">
                    <span className="inline-flex h-3 w-3 items-center justify-center rounded bg-slate-200 text-[8px]">
                      -
                    </span>
                    <span className="text-[8.5px]">1</span>
                    <span className="inline-flex h-3 w-3 items-center justify-center rounded bg-slate-200 text-[8px]">
                      +
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Promo Code: Bug #13 (detached mismatched pill Apply button, no feedback) */}
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex-1 rounded-xs border border-slate-300 px-2 py-1 text-[8.5px] text-slate-400">
                Promo code
              </div>
              <span className="rounded-full bg-slate-700 px-2.5 py-0.5 text-[8px] font-semibold text-white">
                Apply
              </span>
            </div>
          </div>

          {/* Pricing Breakdown: Bug #14 (tiny low-contrast fees + Grand Total smaller than Subtotal) */}
          <div className="mt-3 space-y-1 border-t border-slate-200 pt-2">
            <div className="flex items-center justify-between text-[12px] font-bold text-slate-900">
              <span>Subtotal</span>
              <span>₹1,450</span>
            </div>
            <div className="flex items-center justify-between text-[7.5px] text-slate-300">
              <span>Shipping & Handling</span>
              <span>₹99</span>
            </div>
            <div className="flex items-center justify-between text-[7.5px] text-slate-300">
              <span>Estimated GST (18%)</span>
              <span>₹261</span>
            </div>
            <div className="flex items-center justify-between text-[7.5px] text-slate-300">
              <span>Priority Care</span>
              <span>₹199</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-1.5 text-[9px] font-medium text-slate-600">
              <span>Grand Total</span>
              <span>₹2,009</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Round 3: Analytics Dashboard ("PulseMetrics") — 16 intentional UX/UI issues.
 */
function AnalyticsDashboardFlawedScreen() {
  return (
    <div className="relative grid h-full w-full grid-cols-12 overflow-hidden bg-slate-100 text-slate-900 select-none">
      {/* Left Sidebar: Bug #1 (unstructured mixed menu + inconsistent icon weights) & Bug #2 (no active state) */}
      <aside className="col-span-2 flex flex-col border-r border-slate-200 bg-white px-2 py-2.5">
        <span className="px-1 text-[10px] font-extrabold tracking-tight text-blue-700">
          PulseMetrics
        </span>
        <nav className="mt-3 flex flex-col gap-2 text-[8.5px] font-medium text-slate-600">
          <span className="flex items-center gap-1.5 px-1">
            <Settings className="h-3 w-3 stroke-[1.2]" aria-hidden="true" />
            Settings
          </span>
          <span className="flex items-center gap-1.5 px-1">
            <LayoutDashboard className="h-3 w-3 stroke-[2.6]" aria-hidden="true" />
            Overview
          </span>
          <span className="flex items-center gap-1.5 px-1">
            <CreditCard className="h-3 w-3 stroke-[1.2]" aria-hidden="true" />
            Billing
          </span>
          <span className="flex items-center gap-1.5 px-1">
            <BarChart3 className="h-3 w-3 fill-slate-600" aria-hidden="true" />
            Reports
          </span>
          <span className="flex items-center gap-1.5 px-1">
            <Users className="h-3 w-3 stroke-[1.3]" aria-hidden="true" />
            Users
          </span>
          <span className="flex items-center gap-1.5 px-1">
            <FileText className="h-3 w-3 stroke-[2.4]" aria-hidden="true" />
            Invoices
          </span>
        </nav>
      </aside>

      {/* Main Dashboard Workspace */}
      <div className="col-span-10 flex flex-col gap-2 p-2.5">
        {/* Top Toolbar: Bug #3 (ambiguous "Last Period") & Bug #4 (unaligned cramped toolbar controls) */}
        <div className="flex items-start justify-between rounded bg-white px-3 py-1.5 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <span className="text-[10.5px] font-bold text-slate-800">Analytics</span>
            <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[8px] text-slate-600">
              Last Period ▾
            </span>
          </div>
          <div className="flex items-start gap-1">
            <span className="mt-1 rounded border border-slate-200 px-2 py-0.5 text-[7.5px] text-slate-400">
              Search...
            </span>
            <span className="rounded bg-blue-600 px-2 py-1 text-[8px] font-semibold text-white">
              Export
            </span>
            <span className="mt-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-slate-300 text-[7px] font-bold text-slate-700">
              NK
            </span>
          </div>
        </div>

        {/* Cryptic Alert Strip: Bug #5 (developer error code, no timestamp or Retry CTA) */}
        <div className="flex items-center gap-1.5 rounded border border-amber-300 bg-amber-50 px-2.5 py-1 text-[8px] font-mono text-amber-800">
          <AlertTriangle className="h-3 w-3 shrink-0 text-amber-600" aria-hidden="true" />
          <span>SYNC_WARN_503: Pipeline stale</span>
        </div>

        {/* KPI Cards Row: Bug #6 (inconsistent formats/fonts), Bug #7 (color-only & wrong polarity), Bug #8 (low-contrast labels) */}
        <div className="grid grid-cols-4 gap-2">
          <div className="rounded bg-white p-2 shadow-2xs">
            <p className="text-[7.5px] text-slate-300">Active Users</p>
            <div className="mt-0.5 flex items-baseline justify-between">
              <span className="text-[13px] font-bold text-slate-900">42.8K</span>
              <span className="text-[8px] font-semibold text-emerald-600">12.4%</span>
            </div>
          </div>
          <div className="rounded bg-white p-2 shadow-2xs">
            <p className="text-[7.5px] text-slate-300">Monthly Churn</p>
            <div className="mt-0.5 flex items-baseline justify-between">
              <span className="text-[12px] font-semibold text-slate-900">12,480.00</span>
              {/* Higher churn shown in green with no arrow */}
              <span className="text-[8px] font-semibold text-emerald-600">+2.1%</span>
            </div>
          </div>
          <div className="rounded bg-white p-2 shadow-2xs">
            <p className="text-[7.5px] text-slate-300">Conv. Rate</p>
            <div className="mt-0.5 flex items-baseline justify-between">
              <span className="font-serif text-[14px] italic text-slate-900">8.4%</span>
              <span className="text-[8px] font-semibold text-rose-500">0.8%</span>
            </div>
          </div>
          <div className="rounded bg-white p-2 shadow-2xs">
            <p className="text-[7.5px] text-slate-300">Avg. Session</p>
            <div className="mt-0.5 flex items-baseline justify-between">
              <span className="text-[13px] font-bold text-slate-900">312</span>
              <span className="text-[8px] font-semibold text-emerald-600">4.2%</span>
            </div>
          </div>
        </div>

        {/* Middle Charts Row */}
        <div className="grid flex-1 grid-cols-12 gap-2">
          {/* Revenue Line Chart: Bug #9 (missing units/X-axis), Bug #10 (colliding similar-colour legend), Bug #11 (ambiguous Process/Run buttons) */}
          <div className="col-span-7 flex flex-col rounded bg-white p-2 shadow-2xs">
            <div className="relative flex items-center justify-between">
              <span className="text-[9.5px] font-bold text-slate-800">Revenue Overview</span>
              {/* Bug #10: Legend collides with heading & uses indistinguishable shades */}
              <div className="-ml-8 flex items-center gap-1.5 text-[6.5px] text-slate-600">
                <span className="inline-flex items-center gap-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                  S1
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                  S2
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
                  S3
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                  S4
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                  S5
                </span>
              </div>
              {/* Bug #11: Identical vague buttons */}
              <div className="flex items-center gap-1">
                <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[7px] font-semibold text-white">
                  Process
                </span>
                <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[7px] font-semibold text-white">
                  Run
                </span>
              </div>
            </div>

            <div className="mt-1.5 flex flex-1 items-end gap-1.5">
              {/* Bug #9: Raw Y-axis ticks without units & missing X-axis labels */}
              <div className="flex h-full flex-col justify-between text-[6.5px] text-slate-400">
                <span>60</span>
                <span>40</span>
                <span>20</span>
                <span>0</span>
              </div>
              <svg viewBox="0 0 220 72" className="h-full w-full overflow-visible">
                <line x1="0" y1="12" x2="220" y2="12" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1="36" x2="220" y2="36" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1="60" x2="220" y2="60" stroke="#e2e8f0" strokeWidth="1" />
                <polyline
                  fill="none"
                  stroke="#0ea5e9"
                  strokeWidth="2"
                  points="5,52 45,38 90,42 135,20 180,26 215,10"
                />
                <polyline
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                  points="5,56 45,45 90,47 135,34 180,32 215,24"
                />
                <polyline
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="1.5"
                  points="5,48 45,42 90,34 135,29 180,38 215,18"
                />
              </svg>
            </div>
          </div>

          {/* Conversion Funnel Bar Chart: Bug #12 (truncated Y-axis starting at 45) */}
          <div className="col-span-5 flex flex-col rounded bg-white p-2 shadow-2xs">
            <span className="text-[9.5px] font-bold text-slate-800">Conversion Funnel</span>
            <div className="mt-1.5 flex flex-1 items-end gap-2">
              <div className="flex h-full flex-col justify-between text-[6.5px] font-semibold text-slate-500">
                <span>55</span>
                <span>50</span>
                <span>45</span>
              </div>
              <div className="flex h-full flex-1 items-end justify-around border-b border-l border-slate-200 px-2 pb-0.5">
                <div className="flex h-full flex-col items-center justify-end gap-0.5">
                  <div className="h-[88%] w-5 rounded-t bg-indigo-500" />
                  <span className="text-[6.5px] text-slate-500">Visit</span>
                </div>
                <div className="flex h-full flex-col items-center justify-end gap-0.5">
                  <div className="h-[62%] w-5 rounded-t bg-indigo-500" />
                  <span className="text-[6.5px] text-slate-500">Cart</span>
                </div>
                <div className="flex h-full flex-col items-center justify-end gap-0.5">
                  <div className="h-[34%] w-5 rounded-t bg-indigo-500" />
                  <span className="text-[6.5px] text-slate-500">Pay</span>
                </div>
                <div className="flex h-full flex-col items-center justify-end gap-0.5">
                  <div className="h-[18%] w-5 rounded-t bg-indigo-500" />
                  <span className="text-[6.5px] text-slate-500">Done</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: Data Table + Mixed Activity Feed */}
        <div className="grid grid-cols-12 gap-2">
          {/* Table: Bug #13 (left-aligned numbers), Bug #14 (inconsistent status badges), Bug #15 (tiny unspaced row actions) */}
          <div className="col-span-8 rounded bg-white p-2 shadow-2xs">
            <p className="text-[9px] font-bold text-slate-800">Campaign Performance</p>
            <table className="mt-1 w-full border-collapse text-left text-[7.5px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400">
                  <th className="py-0.5 font-medium">Campaign</th>
                  <th className="py-0.5 font-medium">Revenue</th>
                  <th className="py-0.5 font-medium">Status</th>
                  <th className="py-0.5 font-medium">Act</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-1 font-medium">Diwali Launch</td>
                  <td className="py-1">₹8,420</td>
                  <td className="py-1">
                    <span className="rounded bg-emerald-100 px-1 text-emerald-700">Active</span>
                  </td>
                  <td className="py-1">
                    <span className="inline-flex items-center">
                      <Pencil className="h-2.5 w-2.5 text-slate-500" aria-hidden="true" />
                      <Trash2 className="h-2.5 w-2.5 text-rose-500" aria-hidden="true" />
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-1 font-medium">Email Retarget</td>
                  <td className="py-1">₹124,900</td>
                  <td className="py-1">
                    <span className="rounded bg-blue-100 px-1 text-blue-700">OK</span>
                  </td>
                  <td className="py-1">
                    <span className="inline-flex items-center">
                      <Pencil className="h-2.5 w-2.5 text-slate-500" aria-hidden="true" />
                      <Trash2 className="h-2.5 w-2.5 text-rose-500" aria-hidden="true" />
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="py-1 font-medium">Partner Promo</td>
                  <td className="py-1">₹950</td>
                  <td className="py-1">
                    <span className="rounded bg-amber-100 px-1 text-amber-800">1</span>
                  </td>
                  <td className="py-1">
                    <span className="inline-flex items-center">
                      <Pencil className="h-2.5 w-2.5 text-slate-500" aria-hidden="true" />
                      <Trash2 className="h-2.5 w-2.5 text-rose-500" aria-hidden="true" />
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Side Widget: Bug #16 (mixed unrelated system logs, billing, and signups with uneven spacing) */}
          <div className="col-span-4 rounded bg-white p-2 shadow-2xs">
            <p className="text-[9px] font-bold text-slate-800">Team Activity</p>
            <div className="mt-1 text-[7.5px] text-slate-600">
              <p>DB timeout node-3</p>
              <p className="mt-2">Invoice #842 paid</p>
              <p className="mt-0.5">New signup: ria@ux.in</p>
              <p className="mt-2.5 text-rose-500">Webhook failed 500</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FlawedUiCanvas({
  round,
  showMarkers,
  spotlightNumber,
  onSelectIssue,
  size = "presentation",
}: FlawedUiCanvasProps) {
  const isMobileScreen = round.id === "food-delivery";

  const frameSizeClass = isMobileScreen
    ? size === "presentation"
      ? "mx-auto aspect-[9/15.2] w-full max-w-[360px] sm:max-w-[385px]"
      : "mx-auto aspect-[9/15.2] w-full max-w-[330px]"
    : size === "presentation"
      ? "mx-auto aspect-[16/10] w-full max-w-[920px]"
      : "mx-auto aspect-[16/10] w-full max-w-[760px]";

  return (
    <div className="w-full">
      <div
        className={`relative overflow-visible rounded-lg border-[3px] border-ink bg-white shadow-[6px_6px_0_var(--ink)] ${frameSizeClass}`}
      >
        <div className="h-full w-full overflow-hidden rounded-[5px]">
          {round.id === "food-delivery" && <FoodDeliveryFlawedScreen />}
          {round.id === "ecommerce-checkout" && <EcommerceCheckoutFlawedScreen />}
          {round.id === "analytics-dashboard" && <AnalyticsDashboardFlawedScreen />}
        </div>

        {showMarkers && (
          <IssueMarkerOverlay
            issues={round.issues}
            spotlightNumber={spotlightNumber}
            onSelectIssue={onSelectIssue}
          />
        )}
      </div>
    </div>
  );
}
