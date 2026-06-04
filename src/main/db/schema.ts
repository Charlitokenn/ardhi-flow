import {
  varchar,
  uuid,
  pgTable,
  pgEnum,
  date,
  timestamp,
  text,
  numeric,
  boolean,
  index,
  integer,
  jsonb,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';

// ============================================
// ENUMS
// ============================================
export const GENDER_ENUM = pgEnum('gender', ['MALE', 'FEMALE']);

export const ID_TYPE_ENUM = pgEnum('id_type', [
  'NATIONAL_ID',
  'PASSPORT',
  'DRIVER_LICENSE',
  'VOTER_ID',
]);

export const RELATIONSHIP_ENUM = pgEnum('relationship', [
  'PARENT',
  'SIBLING',
  'SPOUSE',
  'FRIEND',
  'OTHER',
]);

export const CONTACT_TYPE = pgEnum('contact_type', [
  'CLIENT',
  'LAND_SELLER',
  'AUDITOR',
  'ICT_SUPPORT',
  'SURVEYOR',
]);

export const ACCOUNT_TYPE = pgEnum('account_type', [
  'Bank Account',
  'Mobile Wallet',
]);

export const PLOT_AVAILABILITY_ENUM = pgEnum('plot_availability', [
  'AVAILABLE',
  'SOLD',
]);

export const CONTRACT_STATUS_ENUM = pgEnum('contract_status', [
  'ACTIVE',
  'DELINQUENT',
  'COMPLETED',
  'CANCELLED',
]);

export const PURCHASE_PLAN_ENUM = pgEnum('purchase_plan', [
  'FLAT_RATE',
  'DOWNPAYMENT',
]);

export const INVOICE_STATUS_ENUM = pgEnum('invoice_status', [
  'UPCOMING',
  'DUE',
  'OVERDUE',
  'PARTIALLY_PAID',
  'PAID',
  'WAIVED',
  'OPEN',
]);

export const PAYMENT_DIRECTION_ENUM = pgEnum('payment_direction', [
  'IN',
  'OUT',
]);

export const PAYMENT_METHOD_ENUM = pgEnum('payment_method', [
  'CASH',
  'BANK_TRANSFER',
  'MOBILE_MONEY',
  'CHEQUE',
  'CARD',
]);

export const CONTACT_METHOD_ENUM = pgEnum('contact_method', [
  'PHONE_CALL',
  'SMS',
  'EMAIL',
  'WHATSAPP',
  'PHYSICAL_VISIT',
]);

export const FOLLOW_UP_OUTCOME_ENUM = pgEnum('follow_up_outcome', [
  'NO_ANSWER',
  'PROMISED_TO_PAY',
  'DISPUTED',
  'UNREACHABLE',
  'WRONG_NUMBER',
  'OTHER',
]);

export const TRANSFER_REASON_ENUM = pgEnum('transfer_reason', [
  'CLIENT_REQUEST',
  'DEFAULT',
  'UPGRADE',
  'DOWNGRADE',
  'ADMIN_DECISION',
]);

export const REFUND_STATUS_ENUM = pgEnum('refund_status', [
  'PENDING',
  'PAID',
]);

export const ALLOCATION_TYPE_ENUM = pgEnum('allocation_type', [
  'INVOICE_PAYMENT',
  'PENALTY_PAYMENT',
  'REFUND_PAYMENT',
]);

export const PENALTY_PERIOD_ENUM = pgEnum('penalty_period', [
  'PER_DAY',
  'PER_MONTH',
  'PER_ANNUM',
  'FLAT',
]);

export const PENALTY_STATUS_ENUM = pgEnum('penalty_status', [
  'ACTIVE',
  'WAIVED',
  'PAID',
]);

export const CANCELLATION_STATUS_ENUM = pgEnum('cancellation_status', [
  'PENDING_REFUND',
  'REFUNDING',
  'COMPLETED',
]);

// ============================================
// COMPANY PENALTY SETTINGS (Template for new contracts)
// ============================================
export const companyPenaltySettings = pgTable(
  'company_penalty_settings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    penaltyRate: numeric('penalty_rate').notNull().default('0.25'),
    penaltyPeriod: PENALTY_PERIOD_ENUM('penalty_period').notNull().default('PER_MONTH'),
    penaltiesEnabled: boolean('penalties_enabled').notNull().default(true),
    graceDays: integer('grace_days').notNull().default(7),
    isActive: boolean('is_active').notNull().default(true),
    effectiveFrom: date('effective_from').notNull().defaultNow(),
    createdBy: text('created_by'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [index('cps_active_idx').on(table.isActive, table.effectiveFrom)]
);

// ============================================
// CONTACTS (Clients, suppliers, staff, etc.)
// ============================================
export const contacts = pgTable(
  'contacts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    fullName: text('full_name').notNull(),
    mobileNumber: text('mobile_number'),
    altMobileNumber: text('alt_mobile_number'),
    email: text('email'),
    gender: GENDER_ENUM('gender'),
    contactType: CONTACT_TYPE('contact_type').default('CLIENT'),
    idType: ID_TYPE_ENUM('id_type'),
    idNumber: text('id_number'),
    region: varchar('region', { length: 100 }),
    district: varchar('district', { length: 100 }),
    ward: text('ward'),
    street: text('street'),
    firstNOKName: text('first_nok_name'),
    firstNOKMobile: text('first_nok_mobile'),
    firstNOKRelationship: RELATIONSHIP_ENUM('first_nok_relationship'),
    secondNOKName: text('second_nok_name'),
    secondNOKMobile: text('second_nok_mobile'),
    secondNOKRelationship: RELATIONSHIP_ENUM('second_nok_relationship'),
    clientPhoto: text('client_photo').unique(),
    addedBy: text('added_by'),
    isDeleted: boolean('is_deleted').default(false).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index('contacts_name_idx').on(table.fullName),
    index('contacts_phone_idx').on(table.mobileNumber),
    index('contacts_type_idx').on(table.contactType),
  ]
);

// ============================================
// PROJECTS (Land acquired by the company)
// ============================================
export const projects = pgTable(
  'projects',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    projectName: text('project_name').notNull(),
    projectCode: varchar('project_code', { length: 50 }).unique(),
    projectDetails: text('project_details'),
    acquisitionDate: date('acquisition_date').notNull(),
    sqmBought: numeric('sqm_bought'),
    acquisitionValue: numeric('acquisition_value').notNull(),
    region: text('region'),
    district: text('district'),
    ward: text('ward').default(''),
    street: text('street'),
    projectOwner: text('project_owner'),
    committmentAmount: numeric('committment_amount'),
    lgaFee: numeric('lga_fee'),
    tpNumber: text('tp_number'),
    tpStatus: text('tp_status'),
    surveyStatus: text('survey_status'),
    surveyNumber: text('survey_number'),
    originalContractPdf: text('original_contract_pdf'),
    supplierName: uuid('supplier_name'),
    mwenyekitiName: text('mwenyekiti_name'),
    mwenyekitiMobile: text('mwenyekiti_mobile'),
    mtendajiName: text('mtendaji_name'),
    mtendajiMobile: text('mtendaji_mobile'),
    numberOfPlots: integer('number_of_plots').notNull(),
    tpUrl: text('tp_url'),
    surveyUrl: text('survey_url'),
    addedBy: text('added_by'),
    isDeleted: boolean('is_deleted').default(false).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [index('projects_name_idx').on(table.projectName)]
);

// ============================================
// ACCOUNTS (Company collection accounts)
// ============================================
export const accounts = pgTable(
  'accounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    accountName: varchar('account_name', { length: 255 }).notNull(),
    accountNumber: varchar('account_number', { length: 20 }).notNull().unique(),
    bankName: varchar('bank_name', { length: 255 }).notNull(),
    accountType: ACCOUNT_TYPE('account_type').notNull(),
    telcoName: varchar('telco_name', { length: 100 }),
    telcoNumber: varchar('telco_number', { length: 20 }),
    isDeleted: boolean('is_deleted').default(false).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
  }
);

// ============================================
// PLOTS (Individual land units)
// ============================================
export const plots = pgTable(
  'plots',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    plotNumber: numeric('plot_number').notNull(),
    surveyedPlotNumber: varchar('surveyed_plot_number', { length: 50 }),
    availability: PLOT_AVAILABILITY_ENUM('availability').default('AVAILABLE').notNull(),

    // Denormalized current allocation (source of truth is contract_plots with released_at IS NULL)
    activeContractId: uuid('active_contract_id'),

    unsurveyedSize: numeric('unsurveyed_size').notNull(),
    surveyedSize: numeric('surveyed_size'),

    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'restrict' }),

    contactId: uuid('contact_id').references(() => contacts.id, { onDelete: 'set null' }),

    isDeleted: boolean('is_deleted').default(false).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index('plots_project_idx').on(table.projectId),
    index('plots_contact_idx').on(table.contactId),
    index('plots_active_contract_idx').on(table.activeContractId),
    index('plots_availability_idx').on(table.availability),
  ]
);

// ============================================
// PLOT SALE CONTRACTS (Multi-plot client agreements)
// ============================================
export const plotSaleContracts = pgTable(
  'plot_sale_contracts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    contractNumber: varchar('contract_number', { length: 100 }).notNull().unique(),

    // Contract owner (beneficiary)
    clientContactId: uuid('client_contact_id')
      .notNull()
      .references(() => contacts.id, { onDelete: 'restrict' }),

    status: CONTRACT_STATUS_ENUM('status').default('ACTIVE').notNull(),
    startDate: date('start_date').notNull(),

    // Invoice generation duration (12-24 months)
    termMonths: integer('term_months').notNull(),

    totalContractValue: numeric('total_contract_value').notNull(),
    purchasePlan: PURCHASE_PLAN_ENUM('purchase_plan').default('FLAT_RATE').notNull(),
    downpaymentPercent: numeric('downpayment_percent'),
    downpaymentAmount: numeric('downpayment_amount').default('0').notNull(),
    financedAmount: numeric('financed_amount').notNull(),

    // CANCELLATION FEE: percentage of totalContractValue, deducted at cancellation
    // e.g., 10% of 2,000,000 = 200,000 fee. Refund = amountPaid - 200,000
    cancellationFeePercent: numeric('cancellation_fee_percent').notNull(),

    // LATE PAYMENT PENALTY: applied manually by finance on overdue invoices
    penaltyRate: numeric('penalty_rate').notNull(),
    penaltyPeriod: PENALTY_PERIOD_ENUM('penalty_period').notNull(),
    penaltiesEnabled: boolean('penalties_enabled').notNull().default(true),

    graceDays: integer('grace_days').default(7).notNull(),
    delinquentDaysThreshold: integer('delinquent_days_threshold').default(1).notNull(),
    delinquentSince: timestamp('delinquent_since', { withTimezone: true }),

    // Cancellation & refund
    cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
    cancelledBy: text('cancelled_by'),
    cancellationFeeAmount: numeric('cancellation_fee_amount'),
    refundedAmount: numeric('refunded_amount'),
    cancellationReason: text('cancellation_reason'),

    refundMonths: integer('refund_months'),
    monthlyRefundAmount: numeric('monthly_refund_amount'),
    refundStartDate: date('refund_start_date'),

    // Documents
    contractDocumentUrl: text('contract_document_url'),
    signedAt: timestamp('signed_at', { withTimezone: true }),
    witnessedBy: text('witnessed_by'),

    createdBy: text('created_by'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index('plot_sale_contracts_number_idx').on(table.contractNumber),
    index('plot_sale_contracts_client_idx').on(table.clientContactId),
    index('plot_sale_contracts_status_idx').on(table.status),
    index('plot_sale_contracts_start_date_idx').on(table.startDate),
  ]
);

// ============================================
// CONTRACT_PLOTS (Junction: which plots belong to which contract)
// SINGLE OWNER: one active allocation per plot enforced by unique index
// ============================================
export const contractPlots = pgTable(
  'contract_plots',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    contractId: uuid('contract_id')
      .notNull()
      .references(() => plotSaleContracts.id, { onDelete: 'cascade' }),
    plotId: uuid('plot_id')
      .notNull()
      .references(() => plots.id, { onDelete: 'restrict' }),

    // Snapshot pricing at allocation time
    plotPriceAtAllocation: numeric('plot_price_at_allocation').notNull(),
    sizeSqmAtAllocation: numeric('size_sqm_at_allocation').notNull(),

    allocatedAt: timestamp('allocated_at', { withTimezone: true }).defaultNow(),
    releasedAt: timestamp('released_at', { withTimezone: true }),
    releaseReason: text('release_reason'),
  },
  (table) => [
    index('contract_plots_contract_idx').on(table.contractId),
    index('contract_plots_plot_idx').on(table.plotId),
    uniqueIndex('contract_plots_active_plot_idx')
      .on(table.plotId)
      .where(sql`${table.releasedAt} IS NULL`),
  ]
);

// ============================================
// INVOICES (Monthly payment obligations generated from contract termMonths)
// ============================================
export const invoices = pgTable(
  'invoices',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    contractId: uuid('contract_id')
      .notNull()
      .references(() => plotSaleContracts.id, { onDelete: 'cascade' }),
    clientContactId: uuid('client_contact_id')
      .notNull()
      .references(() => contacts.id, { onDelete: 'restrict' }),

    invoiceNumber: text('invoice_number').notNull().unique(),
    installmentNumber: integer('installment_number').notNull(),

    dueDate: date('due_date').notNull(),
    amount: numeric('amount').notNull(),
    amountPaid: numeric('amount_paid').default('0').notNull(),
    status: INVOICE_STATUS_ENUM('status').default('UPCOMING').notNull(),

    paidAt: timestamp('paid_at', { withTimezone: true }),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index('invoices_contract_idx').on(table.contractId),
    index('invoices_client_idx').on(table.clientContactId),
    index('invoices_due_date_idx').on(table.dueDate),
    index('invoices_status_idx').on(table.status),
    index('invoices_status_due_idx').on(table.status, table.dueDate),
  ]
);

// ============================================
// INVOICE FOLLOW-UPS (Collection remarks & promises)
// ============================================
export const invoiceFollowUps = pgTable(
  'invoice_follow_ups',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    invoiceId: uuid('invoice_id')
      .notNull()
      .references(() => invoices.id, { onDelete: 'cascade' }),
    contractId: uuid('contract_id').notNull(),
    clientContactId: uuid('client_contact_id').notNull(),

    followUpDate: date('follow_up_date').notNull().defaultNow(),
    followUpBy: text('follow_up_by'),

    contactMethod: CONTACT_METHOD_ENUM('contact_method').notNull(),
    contactOutcome: FOLLOW_UP_OUTCOME_ENUM('contact_outcome').notNull(),

    promisedPaymentDate: date('promised_payment_date'),
    promisedAmount: numeric('promised_amount'),

    remarks: text('remarks').notNull(),

    nextFollowUpDate: date('next_follow_up_date'),
    nextFollowUpAction: text('next_follow_up_action'),

    disputeReason: text('dispute_reason'),
    disputeResolved: boolean('dispute_resolved').default(false),
    disputeResolvedAt: timestamp('dispute_resolved_at', { withTimezone: true }),
    disputeResolvedBy: text('dispute_resolved_by'),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index('invoice_follow_ups_invoice_idx').on(table.invoiceId),
    index('invoice_follow_ups_client_idx').on(table.clientContactId),
    index('invoice_follow_ups_date_idx').on(table.followUpDate),
    index('invoice_follow_ups_next_date_idx').on(table.nextFollowUpDate),
  ]
);

// ============================================
// INVOICE PENALTIES (Discretionary / manually applied by finance)
// Snapshots the contract rate at time of application
// ============================================
export const invoicePenalties = pgTable(
  'invoice_penalties',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    invoiceId: uuid('invoice_id')
      .notNull()
      .references(() => invoices.id, { onDelete: 'cascade' }),
    contractId: uuid('contract_id').notNull(),
    clientContactId: uuid('client_contact_id').notNull(),

    // Calculation snapshot
    daysOverdue: integer('days_overdue').notNull(),
    penaltyRate: numeric('penalty_rate').notNull(),
    penaltyPeriod: PENALTY_PERIOD_ENUM('penalty_period').notNull(),
    baseAmount: numeric('base_amount').notNull(),
    calculatedPenalty: numeric('calculated_penalty').notNull(),

    status: PENALTY_STATUS_ENUM('status').default('ACTIVE').notNull(),

    waivedBy: text('waived_by'),
    waivedAt: timestamp('waived_at', { withTimezone: true }),
    waiveReason: text('waive_reason'),

    paidAt: timestamp('paid_at', { withTimezone: true }),
    paymentId: uuid('payment_id'),

    appliedBy: text('applied_by').notNull(),
    appliedAt: timestamp('applied_at', { withTimezone: true }).defaultNow(),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index('invoice_penalties_invoice_idx').on(table.invoiceId),
    index('invoice_penalties_contract_idx').on(table.contractId),
    index('invoice_penalties_status_idx').on(table.status),
  ]
);

// ============================================
// PAYMENTS (Client-level money IN / OUT)
// payerContactId = who physically deposited the cash (receipt shows this name)
// ============================================
export const payments = pgTable(
  'payments',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    // The person who physically paid / deposited (name on receipt)
    payerContactId: uuid('payer_contact_id')
      .notNull()
      .references(() => contacts.id, { onDelete: 'restrict' }),

    // Optional: contract the payer mentioned when making payment
    sourceContractId: uuid('source_contract_id').references(() => plotSaleContracts.id, {
      onDelete: 'set null',
    }),

    direction: PAYMENT_DIRECTION_ENUM('direction').notNull(),
    amount: numeric('amount').notNull(),

    paymentMethod: PAYMENT_METHOD_ENUM('payment_method'),
    reference: text('reference'),
    receivedAt: timestamp('received_at', { withTimezone: true }).defaultNow().notNull(),

    receiptNumber: text('receipt_number').unique(),
    receiptUrl: text('receipt_url'),

    recordedBy: text('recorded_by'),
    notes: text('notes'),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index('payments_payer_idx').on(table.payerContactId),
    index('payments_source_contract_idx').on(table.sourceContractId),
    index('payments_received_idx').on(table.receivedAt),
    index('payments_direction_idx').on(table.direction),
  ]
);

// ============================================
// PAYMENT ALLOCATIONS (How each payment is distributed across invoices)
// Enables: Client A pays → money lands on Client B's contract invoice
// ============================================
export const paymentAllocations = pgTable(
  'payment_allocations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    paymentId: uuid('payment_id')
      .notNull()
      .references(() => payments.id, { onDelete: 'cascade' }),

    // The specific invoice being paid (determines beneficiary contract)
    invoiceId: uuid('invoice_id')
      .notNull()
      .references(() => invoices.id, { onDelete: 'restrict' }),

    // Denormalized: the contract receiving this allocation (for fast querying)
    targetContractId: uuid('target_contract_id')
      .notNull()
      .references(() => plotSaleContracts.id, { onDelete: 'restrict' }),

    allocationType: ALLOCATION_TYPE_ENUM('allocation_type').default('INVOICE_PAYMENT').notNull(),
    amountApplied: numeric('amount_applied').notNull(),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index('payment_allocations_payment_idx').on(table.paymentId),
    index('payment_allocations_invoice_idx').on(table.invoiceId),
    index('payment_allocations_target_contract_idx').on(table.targetContractId),
  ]
);

// ============================================
// CONTRACT CANCELLATIONS (with form & schedule documents)
// ============================================
export const contractCancellations = pgTable(
  'contract_cancellations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    contractId: uuid('contract_id')
      .notNull()
      .references(() => plotSaleContracts.id, { onDelete: 'cascade' }),
    clientContactId: uuid('client_contact_id').notNull(),

    cancelledAt: timestamp('cancelled_at', { withTimezone: true }).defaultNow(),
    cancelledBy: text('cancelled_by'),
    reason: text('reason').notNull(),

    // Financial breakdown
    totalContractValue: numeric('total_contract_value').notNull(),
    totalPaid: numeric('total_paid').notNull(),
    cancellationFeePercent: numeric('cancellation_fee_percent').notNull(),
    cancellationFeeAmount: numeric('cancellation_fee_amount').notNull(),
    refundAmount: numeric('refund_amount').notNull(),

    refundMonths: integer('refund_months').notNull(),
    monthlyRefundAmount: numeric('monthly_refund_amount').notNull(),
    refundStartDate: date('refund_start_date'),

    // Generated documents stored in Supabase Storage
    cancellationFormUrl: text('cancellation_form_url'),
    refundScheduleUrl: text('refund_schedule_url'),

    status: CANCELLATION_STATUS_ENUM('status').default('PENDING_REFUND').notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index('contract_cancellations_contract_idx').on(table.contractId),
    index('contract_cancellations_client_idx').on(table.clientContactId),
    index('contract_cancellations_status_idx').on(table.status),
  ]
);

// ============================================
// REFUND INSTALLMENTS (Monthly remittances back to client after cancellation)
// ============================================
export const refundInstallments = pgTable(
  'refund_installments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    cancellationId: uuid('cancellation_id')
      .notNull()
      .references(() => contractCancellations.id, { onDelete: 'cascade' }),
    contractId: uuid('contract_id').notNull(),
    clientContactId: uuid('client_contact_id').notNull(),

    installmentNumber: integer('installment_number').notNull(),
    dueDate: date('due_date').notNull(),
    amount: numeric('amount').notNull(),

    status: REFUND_STATUS_ENUM('status').default('PENDING').notNull(),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    paymentId: uuid('payment_id').references(() => payments.id),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index('refund_installments_cancellation_idx').on(table.cancellationId),
    index('refund_installments_due_idx').on(table.dueDate),
    index('refund_installments_status_idx').on(table.status),
  ]
);

// ============================================
// PLOT TRANSFER LOGS (Complete ownership history)
// ============================================
export const plotTransferLogs = pgTable(
  'plot_transfer_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    plotId: uuid('plot_id')
      .notNull()
      .references(() => plots.id, { onDelete: 'restrict' }),

    fromContractId: uuid('from_contract_id').references(() => plotSaleContracts.id),
    toContractId: uuid('to_contract_id').references(() => plotSaleContracts.id),
    fromClientId: uuid('from_client_id').references(() => contacts.id),
    toClientId: uuid('to_client_id').references(() => contacts.id),

    transferDate: timestamp('transfer_date', { withTimezone: true }).defaultNow(),
    transferReason: TRANSFER_REASON_ENUM('transfer_reason'),
    approvedBy: text('approved_by'),

    plotValueAtTransfer: numeric('plot_value_at_transfer').notNull(),
    amountPaidByPrevious: numeric('amount_paid_by_previous').default('0'),
    amountCreditedToNew: numeric('amount_credited_to_new').default('0'),

    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [
    index('plot_transfer_logs_plot_idx').on(table.plotId),
    index('plot_transfer_logs_from_contract_idx').on(table.fromContractId),
    index('plot_transfer_logs_to_contract_idx').on(table.toContractId),
  ]
);

// ============================================
// PROJECT ACQUISITION PAYMENTS (Company paying for land)
// ============================================
export const projectAcquisitionPayments = pgTable(
  'project_acquisition_payments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),

    amount: numeric('amount').notNull(),
    paymentDate: date('payment_date').notNull().defaultNow(),
    paymentMethod: PAYMENT_METHOD_ENUM('payment_method'),
    referenceNumber: text('reference_number'),

    recordedBy: text('recorded_by'),
    notes: text('notes'),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [index('project_acquisition_payments_project_idx').on(table.projectId)]
);

// ============================================
// CONTRACT EVENTS (Audit trail)
// ============================================
export const contractEvents = pgTable(
  'contract_events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    contractId: uuid('contract_id')
      .notNull()
      .references(() => plotSaleContracts.id, { onDelete: 'cascade' }),
    eventType: text('event_type').notNull(),
    message: text('message'),
    meta: jsonb('meta'),
    createdBy: text('created_by'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [index('contract_events_contract_idx').on(table.contractId)]
);

// ============================================
// RELATIONS
// ============================================
export const projectsRelations = relations(projects, ({ many }) => ({
  plots: many(plots),
  acquisitionPayments: many(projectAcquisitionPayments),
}));

export const contactsRelations = relations(contacts, ({ many }) => ({
  plots: many(plots),
  plotSaleContracts: many(plotSaleContracts),
  paymentsAsPayer: many(payments, { relationName: 'payer' }),
}));

export const plotsRelations = relations(plots, ({ one, many }) => ({
  project: one(projects, {
    fields: [plots.projectId],
    references: [projects.id],
  }),
  contact: one(contacts, {
    fields: [plots.contactId],
    references: [contacts.id],
  }),
  contractPlots: many(contractPlots),
  transferLogs: many(plotTransferLogs),
}));

export const plotSaleContractsRelations = relations(plotSaleContracts, ({ one, many }) => ({
  client: one(contacts, {
    fields: [plotSaleContracts.clientContactId],
    references: [contacts.id],
  }),
  contractPlots: many(contractPlots),
  invoices: many(invoices),
  paymentsAsSource: many(payments, { relationName: 'sourceContract' }),
  allocationsAsTarget: many(paymentAllocations, { relationName: 'targetContract' }),
  events: many(contractEvents),
  cancellation: one(contractCancellations),
}));

export const contractPlotsRelations = relations(contractPlots, ({ one }) => ({
  contract: one(plotSaleContracts, {
    fields: [contractPlots.contractId],
    references: [plotSaleContracts.id],
  }),
  plot: one(plots, {
    fields: [contractPlots.plotId],
    references: [plots.id],
  }),
}));

export const invoicesRelations = relations(invoices, ({ one, many }) => ({
  contract: one(plotSaleContracts, {
    fields: [invoices.contractId],
    references: [plotSaleContracts.id],
  }),
  client: one(contacts, {
    fields: [invoices.clientContactId],
    references: [contacts.id],
  }),
  allocations: many(paymentAllocations),
  followUps: many(invoiceFollowUps),
  penalties: many(invoicePenalties),
}));

export const paymentsRelations = relations(payments, ({ one, many }) => ({
  payer: one(contacts, {
    fields: [payments.payerContactId],
    references: [contacts.id],
  }),
  sourceContract: one(plotSaleContracts, {
    fields: [payments.sourceContractId],
    references: [plotSaleContracts.id],
  }),
  allocations: many(paymentAllocations),
}));

export const paymentAllocationsRelations = relations(paymentAllocations, ({ one }) => ({
  payment: one(payments, {
    fields: [paymentAllocations.paymentId],
    references: [payments.id],
  }),
  invoice: one(invoices, {
    fields: [paymentAllocations.invoiceId],
    references: [invoices.id],
  }),
  targetContract: one(plotSaleContracts, {
    fields: [paymentAllocations.targetContractId],
    references: [plotSaleContracts.id],
  }),
}));

export const invoiceFollowUpsRelations = relations(invoiceFollowUps, ({ one }) => ({
  invoice: one(invoices, {
    fields: [invoiceFollowUps.invoiceId],
    references: [invoices.id],
  }),
}));

export const invoicePenaltiesRelations = relations(invoicePenalties, ({ one }) => ({
  invoice: one(invoices, {
    fields: [invoicePenalties.invoiceId],
    references: [invoices.id],
  }),
}));

export const contractCancellationsRelations = relations(contractCancellations, ({ one, many }) => ({
  contract: one(plotSaleContracts, {
    fields: [contractCancellations.contractId],
    references: [plotSaleContracts.id],
  }),
  refundInstallments: many(refundInstallments),
}));

export const refundInstallmentsRelations = relations(refundInstallments, ({ one }) => ({
  cancellation: one(contractCancellations, {
    fields: [refundInstallments.cancellationId],
    references: [contractCancellations.id],
  }),
  payment: one(payments, {
    fields: [refundInstallments.paymentId],
    references: [payments.id],
  }),
}));

export const plotTransferLogsRelations = relations(plotTransferLogs, ({ one }) => ({
  plot: one(plots, {
    fields: [plotTransferLogs.plotId],
    references: [plots.id],
  }),
  fromContract: one(plotSaleContracts, {
    fields: [plotTransferLogs.fromContractId],
    references: [plotSaleContracts.id],
  }),
  toContract: one(plotSaleContracts, {
    fields: [plotTransferLogs.toContractId],
    references: [plotSaleContracts.id],
  }),
}));

export const projectAcquisitionPaymentsRelations = relations(projectAcquisitionPayments, ({ one }) => ({
  project: one(projects, {
    fields: [projectAcquisitionPayments.projectId],
    references: [projects.id],
  }),
}));

// ============================================
// TYPE EXPORTS
// ============================================
export type Contact = typeof contacts.$inferSelect;
export type NewContact = typeof contacts.$inferInsert;
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Account = typeof accounts.$inferSelect;
export type NewAccount = typeof accounts.$inferInsert;
export type Plot = typeof plots.$inferSelect;
export type NewPlot = typeof plots.$inferInsert;
export type CompanyPenaltySetting = typeof companyPenaltySettings.$inferSelect;
export type NewCompanyPenaltySetting = typeof companyPenaltySettings.$inferInsert;
export type PlotSaleContract = typeof plotSaleContracts.$inferSelect;
export type NewPlotSaleContract = typeof plotSaleContracts.$inferInsert;
export type ContractPlot = typeof contractPlots.$inferSelect;
export type NewContractPlot = typeof contractPlots.$inferInsert;
export type Invoice = typeof invoices.$inferSelect;
export type NewInvoice = typeof invoices.$inferInsert;
export type InvoiceFollowUp = typeof invoiceFollowUps.$inferSelect;
export type NewInvoiceFollowUp = typeof invoiceFollowUps.$inferInsert;
export type InvoicePenalty = typeof invoicePenalties.$inferSelect;
export type NewInvoicePenalty = typeof invoicePenalties.$inferInsert;
export type Payment = typeof payments.$inferSelect;
export type NewPayment = typeof payments.$inferInsert;
export type PaymentAllocation = typeof paymentAllocations.$inferSelect;
export type NewPaymentAllocation = typeof paymentAllocations.$inferInsert;
export type ContractCancellation = typeof contractCancellations.$inferSelect;
export type NewContractCancellation = typeof contractCancellations.$inferInsert;
export type RefundInstallment = typeof refundInstallments.$inferSelect;
export type NewRefundInstallment = typeof refundInstallments.$inferInsert;
export type PlotTransferLog = typeof plotTransferLogs.$inferSelect;
export type NewPlotTransferLog = typeof plotTransferLogs.$inferInsert;
export type ProjectAcquisitionPayment = typeof projectAcquisitionPayments.$inferSelect;
export type NewProjectAcquisitionPayment = typeof projectAcquisitionPayments.$inferInsert;
export type ContractEvent = typeof contractEvents.$inferSelect;
export type NewContractEvent = typeof contractEvents.$inferInsert;
