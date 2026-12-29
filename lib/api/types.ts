/**
 * The API's response shapes, transcribed from its DTOs.
 *
 * Hand-written rather than generated, deliberately and temporarily: the API
 * publishes Swagger at `/api/v1/docs`, and once it has a stable public URL these
 * should come from a generator pointed at it. Until then the source of truth is
 * the DTO file named against each type below, so a drift has somewhere to be
 * checked against.
 *
 * Two conventions of the API that the frontend must not quietly re-interpret:
 *
 * Money is **satang**, always an integer — `priceSatang`, never a float of baht.
 * Dividing at the boundary would put rounding in every call site; it is divided
 * once, where it is formatted.
 *
 * Timestamps arrive as ISO 8601 strings because they crossed JSON, even where the
 * DTO declares `Date`. They are typed as strings here for that reason; anything
 * that needs date arithmetic parses them itself.
 */

/** `PublicServiceResponseDto` — advisor-services/dtos/public-service-response.dto.ts */
export interface ApiPublicService {
  readonly id: string;
  readonly advisorId: string;
  readonly categoryId: string;
  /** The categories it is also found under, beside `categoryId`; absent from an older API. */
  readonly extraCategoryIds?: readonly string[];
  readonly name: string;
  readonly description: string;
  readonly priceSatang: number;
  readonly durationMinutes: number;
  readonly screeningRequired: boolean;
  readonly trialEnabled: boolean;
  readonly trialDurationMinutes: number | null;
  /**
   * The advisor's other services this page shows, in their order; empty (or
   * absent, from an older API) leaves the choice to the page.
   */
  readonly relatedServiceIds?: readonly string[];
  /** ISO timestamp the service was listed. */
  readonly createdAt: string;
  /**
   * The service's photographs from `service_images`, as absolute URLs in
   * carousel order. The cover is `cover` below (or mapped in the frontend,
   * `lib/catalogue/live.ts`), so these are the gallery photos only and
   * carousel index 0 is kept free for the cover; a screen leads with its own
   * cover and skips a URL equal to it. Optional because an API built before the
   * field existed does not send it; read it as empty then.
   */
  readonly images?: readonly string[];
  /**
   * The packages the service is sold in, in the order offered, on the detail
   * route only. Empty (or absent, from an API built before them) means it is
   * sold as itself, at `priceSatang` for `durationMinutes`.
   */
  readonly packages?: readonly ApiServicePackage[];
  /**
   * The cover its owner set, as an absolute URL; null without one. The
   * frontend maps a cover only for a service with none (`lib/catalogue/live.ts`).
   * `listServices` and `getService` read it as null from an API that predates it.
   */
  readonly cover?: string | null;
  /**
   * Who gives it, as a card names them. `listServices` and `getService` read it
   * as null from an API that predates it, and the catalogue then joins the
   * advisor list and the rating summaries itself.
   */
  readonly advisor?: ApiServiceAdvisor | null;
}

/** The advisor a service carries for its card on `GET /services` and `GET /services/:id`. */
export interface ApiServiceAdvisor {
  readonly id: string;
  readonly name: string;
  readonly avatarUrl: string | null;
  /** The average of their reviews; null before the first. */
  readonly rating: number | null;
  readonly reviewCount: number;
  readonly verified: boolean;
}

/** `ServicePackageResponseDto` — advisor-services/dtos/service-package.dto.ts */
export interface ApiServicePackage {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly durationMinutes: number;
  readonly priceSatang: number;
  /** The package's own picture, apart from the service's photographs; null (or absent, from an older API) without one. */
  readonly image?: string | null;
}

/** `PublicServiceQueryDto` — the filters `GET /services` accepts. */
export interface ApiPublicServiceQuery {
  readonly page?: number;
  /** 1 to 100; the API rejects more. */
  readonly limit?: number;
  readonly q?: string;
  readonly categoryId?: string;
  readonly advisorId?: string;
  readonly minPriceSatang?: number;
  readonly maxPriceSatang?: number;
  /** `YYYY-MM-DD`: only services with an open slot that day. */
  readonly availableOn?: string;
  /** 0 to 5: only services whose advisor's average is at least this. */
  readonly minRating?: number;
  /** The order; the API's own is `newest`. */
  readonly sort?: ApiServiceSort;
}

/** The orders `GET /services` lists in. */
export type ApiServiceSort = "newest" | "rating" | "price_asc" | "price_desc";

/** `PublicAdvisorResponseDto` — advisors/dtos/public-advisor-response.dto.ts */
export interface ApiPublicAdvisor {
  readonly id: string;
  readonly displayName: string;
  readonly headline: string;
  readonly bio: string | null;
  /** A storage key, not a URL — the avatar endpoint presigns it. */
  readonly avatarKey: string | null;
  /** better-auth's `image`: an already-public portrait URL, when the account has one. */
  readonly image?: string | null;
  readonly skills: readonly string[];
  readonly publishedServiceCount: number;
  /**
   * 1 ผู้ให้คำปรึกษา, 2 ผู้เชี่ยวชาญ, 3 ผู้เชี่ยวชาญอาวุโส, set by an admin when approving
   * the advisor. Optional so an API from before levels keeps working; read it as 1 then.
   */
  readonly level?: number;
}

/** `PublicAdvisorQueryDto` — the filters `GET /advisors` accepts. */
export interface ApiPublicAdvisorQuery {
  readonly page?: number;
  /** 1 to 100; the API rejects more. */
  readonly limit?: number;
  /** Matched against the display name and the headline. */
  readonly q?: string;
  readonly skillId?: string;
}

/** How well an advisor speaks a language, strongest first. */
export type ApiLanguageProficiency = "NATIVE" | "FLUENT" | "PROFESSIONAL" | "BASIC";

/** A job; no end while it is the advisor's current work. */
export interface ApiAdvisorExperience {
  readonly title: string;
  readonly organization: string;
  readonly startYear: number;
  readonly startMonth: number | null;
  readonly endYear: number | null;
  readonly endMonth: number | null;
  readonly description: string | null;
}

export interface ApiAdvisorEducation {
  readonly institution: string;
  readonly degree: string | null;
  readonly startYear: number | null;
  readonly endYear: number | null;
}

export interface ApiAdvisorLanguage {
  readonly language: string;
  readonly proficiency: ApiLanguageProficiency;
}

/** A licence, certificate or award. */
export interface ApiAdvisorCredential {
  readonly title: string;
  readonly issuer: string | null;
  readonly year: number | null;
}

/**
 * `AdvisorBackgroundResponseDto` — `GET /advisors/:id/background`, and the
 * advisor's own at `advisors/me/background`. Each list in the advisor's order.
 */
export interface ApiAdvisorBackground {
  readonly experiences: readonly ApiAdvisorExperience[];
  readonly educations: readonly ApiAdvisorEducation[];
  readonly languages: readonly ApiAdvisorLanguage[];
  readonly credentials: readonly ApiAdvisorCredential[];
}

/**
 * `PortfolioItemResponseDto` — a piece of work on the advisor's profile:
 * `GET /advisors/:id/portfolio`, and the advisor's own at
 * `advisors/me/portfolio`, in the advisor's order.
 */
export interface ApiPortfolioItem {
  readonly id: string;
  readonly title: string;
  readonly description: string | null;
  readonly link: string | null;
  /** URLs to show as they are; an uploaded one is signed for an hour. */
  readonly images: readonly string[];
  readonly createdAt: string;
}

/** `AvailabilitySlotResponseDto` — availability/dtos/availability.dto.ts:134 */
export interface ApiSlot {
  readonly startTime: string;
  readonly endTime: string;
}

/** `GET /services/:serviceId/slots` takes a closed date range, both required. */
export interface ApiSlotQuery {
  /** `YYYY-MM-DD` */
  readonly from: string;
  /** `YYYY-MM-DD` */
  readonly to: string;
  /** Cuts the slots to this package's length; the service's own without it. */
  readonly packageId?: string;
  /** The caller's granted free trial: its times at the trial's length. Never with `packageId`. */
  readonly trial?: boolean;
}

/** `ReviewResponseDto` — reviews/dtos */
export interface ApiReview {
  readonly appointmentId: string;
  readonly stars: number;
  readonly comment: string | null;
  readonly advisorReply: string | null;
  readonly createdAt: string;
  readonly modifiedAt: string;
  readonly appointmentStartTime: string;
  readonly serviceId: string;
  readonly serviceName: string;
  readonly serviceDurationMinutes: number;
  /** The package it was booked on; null for a service sold whole. */
  readonly packageName: string | null;
  readonly reviewerDisplayName: string;
  /** A storage key, not a URL. See `avatarUrl` on the user endpoints. */
  readonly reviewerAvatarKey: string | null;
}

/** `RatingDistributionDto` — one bar of the histogram. */
export interface ApiRatingBar {
  readonly stars: number;
  readonly count: number;
}

/** `AdvisorRatingSummaryDto` — `GET /advisors/:advisorId/reviews/summary` */
export interface ApiRatingSummary {
  readonly average: number;
  readonly total: number;
  readonly distribution: readonly ApiRatingBar[];
}

/** `AdvisorRatingSummaryItemDto` — one advisor's summary in `GET /advisors/reviews/summaries`. */
export interface ApiRatingSummaryItem extends ApiRatingSummary {
  readonly advisorId: string;
}

/** `UserOwnProfileResponseDto` — users/dtos */
export interface ApiOwnProfile {
  readonly id: string;
  readonly displayName: string;
  readonly email: string;
  readonly emailVerified: boolean;
  readonly fullName: string | null;
  readonly avatarKey: string | null;
  readonly timezone: string;
  readonly roles: readonly string[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** `UserAvatarUrlResponseDto` — a presigned URL, which is why it expires. */
export interface ApiAvatarUrl {
  readonly url: string;
  readonly expiresInSeconds: number;
}

/** `GET /service-categories` and `GET /skills` — the two taxonomies. */
export interface ApiNamedRecord {
  readonly id: string;
  readonly name: string;
}

/* ----------------------------------------------------------------- bookings */

/**
 * `appointment_state` — database/schema/booking.ts:15, and the whole lifecycle a
 * booking has.
 *
 * `PENDING_PAYMENT` is where `POST /bookings` leaves every row: the time is held
 * and nothing has been charged. The advisee's own transitions are the two the
 * bookings controller exposes — cancel, which writes `CANCELLED`, and reschedule.
 * `IN_PROGRESS`, `COMPLETED` and `NO_SHOW` are written by the advisor's side, so
 * a screen reads them and never sends them.
 */
export type ApiBookingState =
  | "PENDING_PAYMENT"
  | "BOOKED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

/**
 * `BookingResponseDto` — bookings/dtos/booking-response.dto.ts
 *
 * It is the appointment row and nothing more: no service name, no advisor name,
 * no amount. A list of these is unreadable on its own, so a screen showing them
 * joins `listServices` and `listAdvisors` by `serviceId` / `advisorId`, as
 * `components/bookings/my-bookings-screen.tsx` does.
 *
 * `unavailableUntil` is the end of the range this booking blocks, which is
 * `endTime` plus the advisor's buffer, and `blocksAvailability` goes false once a
 * cancellation gave the range back — see `reopensAvailability` in the API.
 */
export interface ApiBooking {
  readonly id: string;
  readonly serviceId: string;
  /** The package booked; null (or absent, from an older API) for a service sold as itself. */
  readonly packageId?: string | null;
  readonly advisorId: string;
  readonly adviseeId: string;
  /** `TRIAL` for a free trial: no package, no invoice, booked without payment. Absent from an older API. */
  readonly type?: "CONSULTATION" | "TRIAL";
  readonly startTime: string;
  readonly endTime: string;
  readonly unavailableUntil: string;
  readonly state: ApiBookingState;
  readonly blocksAvailability: boolean;
  readonly cancelledAt: string | null;
  readonly cancelledByUserId: string | null;
  readonly createdAt: string;
  /**
   * The service's name and first photograph, on `GET /bookings/me` only, published or
   * not. Absent from the single-booking routes and from an older API.
   */
  readonly serviceName?: string;
  readonly serviceImageUrl?: string | null;
}

/** `MeetingResponseDto` — bookings/dtos/meeting-response.dto.ts: the session's video call. */
export interface ApiMeeting {
  readonly url: string;
}

/** `OffsetPaginationDto` — the page/limit pair every paginated route accepts. */
export interface ApiPageQuery {
  readonly page?: number;
  /** 1 to 100; the API rejects more. */
  readonly limit?: number;
}

/** `CreateBookingDto` — bookings/dtos/create-booking.dto.ts */
export interface ApiBookingInput {
  readonly serviceId: string;
  /** ISO 8601, and the exact `startTime` of a slot the slots route returned. */
  readonly startTime: string;
  /** The package to book, when the service is sold in packages; its length sets the end. */
  readonly packageId?: string;
  /** Books the caller's granted free trial: free, confirmed at once, no package. */
  readonly trial?: boolean;
}

/* ------------------------------------------------------------- own reviews */

/** `CreateReviewDto` — reviews/dtos/create-review.dto.ts. The comment is optional. */
export interface ApiReviewInput {
  /** 1 to 5, integer. */
  readonly stars: number;
  readonly comment?: string;
}

/* ------------------------------------------------------------------ refunds */

/** `refund_case_status` — database/schema/payment.ts:35 */
export type ApiRefundCaseStatus = "OPEN" | "APPROVED" | "REJECTED";

/**
 * `RefundCaseResponseDto` — refunds/dtos/refund-case-response.dto.ts
 *
 * The requester's own view, which deliberately omits the admin who ruled on it.
 * It names an `invoiceId` and no amount; `getMyInvoice` is where the amount is.
 */
export interface ApiRefundCase {
  readonly id: string;
  readonly invoiceId: string;
  readonly reason: string;
  readonly status: ApiRefundCaseStatus;
  readonly createdAt: string;
  readonly resolvedAt: string | null;
}

/** `CreateRefundCaseDto` — refunds/dtos/create-refund-case.dto.ts */
export interface ApiRefundCaseInput {
  readonly invoiceId: string;
  /** 1 to `REFUND_REASON_MAX_LENGTH` characters; the API trims it first. */
  readonly reason: string;
}

/* ------------------------------------------------------------------ payment */

/** Where an advisee's invoice ended up. `pending` is a checkout not yet charged. */
export type ApiInvoiceStatus = "paid" | "refunded" | "failed" | "pending";

/**
 * One of the signed-in advisee's own invoices — `GET /payment/invoices` and
 * `GET /payment/invoices/:id`.
 *
 * Already joined, unlike `ApiBooking`: the service and advisor names come with
 * it (the service's in the reader's language), so a receipt needs no second
 * call. `amountSatang` is what the card was asked for; `priceSatang` and
 * `platformFeeSatang` are its two lines.
 *
 * The API keeps no instant for a refund or a decline, only `createdAt` and
 * `paidAt`. `session` and `booking` are null when the invoice has no
 * appointment to point at, and `card` when there is no card to name.
 */
export interface ApiAdviseeInvoice {
  readonly id: string;
  /** `INV-2026-000123`: what the reader quotes to support. */
  readonly invoiceNumber: string;
  readonly status: ApiInvoiceStatus;
  readonly amountSatang: number;
  readonly platformFeeSatang: number;
  readonly priceSatang: number;
  readonly refundSatang: number | null;
  readonly createdAt: string;
  readonly paidAt: string | null;
  readonly service: { readonly id: string; readonly name: string };
  readonly advisor: { readonly id: string; readonly displayName: string };
  readonly session: { readonly startTime: string; readonly endTime: string } | null;
  readonly booking: "confirmed" | "unconfirmed" | "cancelled" | null;
  readonly card: { readonly brand: string; readonly lastDigits: string } | null;
}

/** `InvoiceDto` — payment/dto/invoice.dto.ts: what a booking's payment charges. */
export interface ApiInvoice {
  readonly id: string;
  readonly createdAt: string;
  readonly status: ApiInvoiceStatus;
  readonly amountSatang: number;
  readonly platformFeeSatang: number;
}

/**
 * `CheckoutDto` — payment/dto/checkout.dto.ts
 *
 * `cardToken` is an Omise token (`tokn_…`), minted in the browser by Omise's own
 * script against the public key (`lib/payment/omise.ts`).
 */
export interface ApiCheckoutInput {
  readonly invoiceId: string;
  readonly cardToken: string;
}

/** `CouponPreviewResponse` — payment/dto/coupon.dto.ts, in satang. */
export interface ApiCouponPreview {
  readonly code: string;
  readonly priceSatang: number;
  readonly discountSatang: number;
  readonly amountSatang: number;
}

/** `CheckoutResponse`: the card's 3-D Secure page, which the browser goes to. */
export interface ApiCheckoutResult {
  readonly url: string;
}

/** `PromptPayResponse`: the QR code to scan, what it charges, and when it expires. */
export interface ApiPromptPay {
  readonly qrImageUrl: string;
  readonly amountSatang: number;
  readonly expiresAt: string;
}

/** `PromptPayStatusResponse`: `url` is null until the code's outcome is known. */
export interface ApiPromptPayStatus {
  readonly status: "pending" | "success" | "failed";
  readonly url: string | null;
}

/** The Thai banks whose app pays an invoice (`MOBILE_BANKS` in the API's payment providers). */
export type ApiMobileBank = "scb" | "kbank" | "ktb" | "bbl" | "bay";

/** `MobileBankingDto` — `POST /payment/mobile-banking` */
export interface ApiMobileBankingInput {
  readonly invoiceId: string;
  readonly bank: ApiMobileBank;
  /** The phone the app is on, when the browser can tell. */
  readonly platform?: "IOS" | "ANDROID";
}
