import { useQuery } from "@tanstack/react-query";
import { api, ApiEnvelope } from "../../api/client";

/** API_RM_DROPDOWNS contract (ApiV2/RmPurchase/Dropdowns) */
export interface PurchaseDropdowns {
  Species: { SpeciesID: number; SpeciesName: string; ShortCode: string; Description: string }[];
  PurchaseCenters: { PurchaseStationID: number; StationName: string; LotCode?: string }[];
  ProcessingStations: { ProcessingStationID: number; StationName: string }[];
  PurchaseCategory: { RmCategoryID: number; RmCategoryName: string }[];
  Vehicles: { VehicalID: number; VehicalNumber: string }[];
  RmAgents: { UserID: number; UserName: string }[];
  Drivers: { UserID: number; UserName: string }[];
  RmGraders: { UserID: number; UserName: string }[];
  RmSuppliers: { SupplierID: number; FinancierName: string; PanNO: string }[];
  RmVariety: { VarietyID: number; VarietyName: string }[];
  Exporter: { ExpID: number; ExpName: string }[];
  BillAndArrivalDiff: number | null;
}

export function usePurchaseDropdowns() {
  return useQuery({
    queryKey: ["purchase", "dropdowns"],
    queryFn: async () => (await api.get<ApiEnvelope<PurchaseDropdowns>>("/purchase/dropdowns")).data.Data as PurchaseDropdowns,
    staleTime: 5 * 60_000,
  });
}

export interface BookingData {
  RmBookingID: number; Species: string; PostedUserID: number; Remarks: string; BookingNumber: string; RmSupplierID: number | string;
  Extra: string | number; BookingStationID: number | string; VehicalID: number | string; AgentID: number | string; DriverID: number | string;
  GraderID: number | string; PurchaseCategoryID: number | string; FarmAddress: string; CreatedDateTime: string; BookingDate: string;
  IsEdited: number; LotStatus: number;
}
export interface BreakUpRow { BookingBrkUpID: number; BookingID: number; Count: number; Weight: string | number; Rate: string | number; BrkUpStatus: number; BreakupTotal: number }
export interface BookingResponse extends ApiEnvelope { BreakUpData: BreakUpRow[] | null; BookingData: BookingData | null; GrandTotal: { WeightTotal: string | number | null; ValueTotal: string | number | null } | null }

export const bookingApi = {
  get: async (id: string) => (await api.get<BookingResponse>(`/purchase/bookings/${id}`)).data,
  post: async (body: Record<string, unknown>) => (await api.post<BookingResponse>("/purchase/bookings", body)).data,
  deleteBreakup: async (id: string, brk: string | number) => (await api.delete<BookingResponse>(`/purchase/bookings/${id}/breakup/${brk}`)).data,
  list: async (BookingDate: string, PsId: string) => (await api.get<ApiEnvelope<BookingListRow[]>>("/purchase/bookings", { params: { BookingDate, PsId: PsId || undefined } })).data,
};

export interface BookingListRow { SNO: number; BookingID: number; Species: string; BookingNumber: string; BookingDate: string; PurchaseType: string; Grader: string; Agent: string; BookingCount: string; BookingWeight: string; BookingRate: string }

export interface SupplierRow { SNO: number; SupplierID: number; SupplierName: string; SupplierType: string; PanNumber: string; BankName: string; BankAccNo: string; IFSC: string; GstNo: string; Address: string; PhoneNumber: string; EMailID: string; PurchaseCenter: string | null; Status: number }
export const supplierApi = {
  list: async () => (await api.get<ApiEnvelope<SupplierRow[]>>("/purchase/suppliers")).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope<Record<string, unknown>>>("/purchase/suppliers", body)).data,
};

/** API_RM_ARRIVAL contract */
export interface ArrivalBreakUpRow { ArrivalBrkUpID: number; ArrivalID: number; Variety: string; Count: string; Weight: string; Rate: string; BrkUpStatus: number; MasterRate: string; BreakupTotal: string; HarvestCommission: string; HarvestCommissionTotal: string; BillAmt: string }
export interface ArrivalData { RmArrivalID: number; PostedUserID: number; Species: string; Remarks: string; Extra: string | number | null; RmSupplierID: number | string; ProcessingStationID: number | string; ArrivalNumber: string; AutoArrivalReferenceNo: number | string; BillDate: string; ArrivalStationID: number | string; VehicalID: number | string; AgentID: number | string; DriverID: number | string; GraderID: number | string; PurchaseCategoryID: number | string; FarmAddress: string; CreatedDateTime: string; ArrivalDate: string; IsEdited: number; HarvestCommission: string | number; LotStatus: number; StationCode: string; OverAllWeight: number | null; OverAllAmount: number | null; OverAllBalWeight: number; OverAllBalAmount: number }
export interface ArrivalNumberData { AutoArrivalNumber: number | string; ArrivalNumber: string; LotCode: string; YearSeparator: string }
export interface ArrivalResponse extends ApiEnvelope { BreakUpData: ArrivalBreakUpRow[] | null; ArrivalData: ArrivalData | null; GrandTotal: { WeightTotal: string; HarvestCommission: string; ValueTotal: string; BillAmtTotal: string } | null; ArrivalNumberData: ArrivalNumberData | 0 }
export interface ArrivalListRow { SNO: number; ArrivalNumber: string; ArrivalDate: string; PurchaseType: string; RmArrivalID: number; Supplier: string; Grader: string; Agent: string; ArrivalCount: string; ArrivalWeight: string; HarvestCommission: number; ArrivalRate: string; TotalAmt: string; EditLink: string; DeleteAccess: boolean }

export const arrivalApi = {
  get: async (id: string) => (await api.get<ArrivalResponse>(`/purchase/arrivals/${id}`)).data,
  nextNumber: async (ArrivalStationID: string, BillDate: string) => (await api.get<ArrivalResponse>("/purchase/arrivals/next-number", { params: { ArrivalStationID, BillDate } })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ArrivalResponse>("/purchase/arrivals", body)).data,
  deleteBreakup: async (id: string, brk: string | number) => (await api.delete<ArrivalResponse>(`/purchase/arrivals/${id}/breakup/${brk}`)).data,
  remove: async (id: string | number) => (await api.delete<ApiEnvelope>(`/purchase/arrivals/${id}`)).data,
  list: async (p: { ArrivalDate: string; ArrivalPlant?: string; Supplier?: string; PsId?: string }) => (await api.get<ApiEnvelope<ArrivalListRow[]>>("/purchase/arrivals", { params: p })).data,
};

/** API_RM_BILLS_LIST / API_RM_BILLS (GET) contracts */
export interface BillListRow { SNO: number; RmArrivalID: number; ArrivalNumber: string; ArrivalDate: string; PurchaseType: string; Supplier: string | null; Grader: string; Agent: string; BillStatus: number | string; ArrivalCount: number | string; ArrivalWeight: number | string; ArrivalRate: number | string; UnderTdsAmount: number; HarvestCommission: number; TotalBillAmount: string; DeleteAccess: boolean }
export interface BillArrivalData { PurchaseCategoryID: number | string; PurchaseStation: string; ProcessingStation: string; PurchaseType: string; VehicalNumber: string; AgentName: string | null; DriverName: string | null; GraderName: string | null; BillName: string | null; AgentPanNumber: string | null; SupplierName: string | null; SupplierAddress: string | null; GSTNumber: string | null; PanNumber: string | null; PhoneNumber: string | null; ArrivalNumber: string; Extra: string | number | null; FarmAddress: string; ArrivalDate: string; PurchaseRemarks: string | null; BillRemarks: string | null; BillDate: string; Species: string; RmSupplierID: number | string; AgentID: number | string; BillStatus: number; IsApproved: number; Editable: number; PriceEditable: number }
export interface BillBreakUpRow { ArrivalID: number; ArrivalBrkUpID: number; BrkUpStatus: number; Weight: string; Count: string; Rate: string | number; Variety: string; MasterRate: number; BreakupTotal: string; HarvestCommission: number; HarvestCommissionKg: number; BreakupTotalIncHC: string; Yield?: number }
export interface BillGrandTotal { WeightTotal: string; ValueTotal: string; HarvestExpanses: string; ValueIncTdsTotal: string; HarvestExpansesTds: string; ValueTotalExTds: string; HarvestExpAfterTds: string; TdsValue: string; AmountInWords: string; HarvestExpAmountInWords: string }
export interface BillResponse extends ApiEnvelope { ArrivalData: BillArrivalData; BreakUpData: BillBreakUpRow[]; GrandTotal: BillGrandTotal; BillerDetails: { CompanyName: string; LogoUrl: string; GSTNumber: string } | null }
export const billApi = {
  list: async (p: { BillDate: string; Type: string; PsId?: string; ArrivalPlant?: string }) => (await api.get<ApiEnvelope<BillListRow[]>>("/purchase/bills", { params: p })).data,
  get: async (arrivalId: string) => (await api.get<BillResponse>(`/purchase/bills/${arrivalId}`)).data,
  post: async (arrivalId: string, body: Record<string, unknown>) => (await api.post<BillResponse>(`/purchase/bills/${arrivalId}`, body)).data,
  approve: async (arrivalId: string) => (await api.post<ApiEnvelope>(`/purchase/bills/${arrivalId}/approve`, {})).data,
  remove: async (arrivalId: string) => (await api.delete<ApiEnvelope>(`/purchase/bills/${arrivalId}`)).data,
};

/** RmPaymentList / RmPayment (rm-payments.php) */
export interface PendingPaymentRow { SNO: number; RmArrivalID: number; ArrivalNumber: string; ArrivalDate: string; BillDate: string; PurchaseType: string; Grader: string; Agent: string; BillStatus: number; PaidAmount: number; SupplierName: string | null; TDS: number | string; BillAmt: number; BalanceAmount: number }
export const paymentApi = {
  pending: async (p: { BillDate: string; BillerType: string; PsId?: string; AgentID?: string; SupplierID?: string }) => (await api.get<ApiEnvelope<PendingPaymentRow[]>>("/purchase/payments/pending", { params: p })).data,
  voucherNumber: async (PaymentDate: string, CenterID: string, PaymentMode: string) => (await api.get<ApiEnvelope<{ AutoVoucherNo: number; VoucherNo: string }>>("/purchase/payments/voucher-number", { params: { PaymentDate, CenterID, PaymentMode } })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope>("/purchase/payments", body)).data,
};

/** RmPaymentSummaryReport (rm-payment-summary.php) */
export interface PaymentSummaryRow { SNO: number; PayDate: string; Supplier: string; AgentName: string; SupplierID: number; Voucher: string; ChequeNo: string; Amount: string; PrintLink: string; BillerType: string; PaymentID: number }
export const paymentSummaryApi = {
  report: async (p: { StartDate: string; EndDate: string; BillerType: string; Plant?: string; PaymentMode?: string; CenterID?: string; AgentID?: string; SupplierID?: string }) =>
    (await api.get<ApiEnvelope<{ PaymentDateWiseReportData: PaymentSummaryRow[]; Totals: { TotalAmount: string } }>>("/purchase/payments/summary", { params: p })).data,
  deletePayment: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope>("/purchase/payments/summary/delete", body)).data,
};

/** RmPaymentVoucherReport */
export const paymentVoucherApi = {
  report: async (p: { PayDate: string; VoucherNo: string; BillerType: string; SupplierID?: string; AgentID?: string }) =>
    (await api.get<ApiEnvelope<{ PaymentVoucherReportData: Record<string, string>; BillNumbers: { BillNos?: string; SupplierName?: string } }>>("/purchase/payments/voucher", { params: p })).data,
};

/** Lots — track (Ajax/AjaxLotsTrack.php) + extra fields save (Ajax/AjaxCreateLot.php / CreateLot.php) */
export interface LotTrackRow { RmLotID: number; PurchaseDate: string; LotNumber: string; AbStatus: string; Colour: string; ArrivalWeight: number | null; DhWeight: number | null; GrdWeight: number | null; VAWeight: number | null; SoakingWeight: number | null; PackedWeight: number | null }
export const lotApi = {
  track: async (p: { Month: string; Year: string; PsId?: string }) => (await api.get<ApiEnvelope<LotTrackRow[]>>("/purchase/lots/track", { params: p })).data,
  updateExtra: async (lotId: string | number, body: Record<string, unknown>) => (await api.put<ApiEnvelope<Record<string, unknown>>>(`/purchase/lots/${lotId}`, body)).data,
};

/** Masters: Agents / Financiers / Vehicles */
export interface AgentRow { SNO: number; ID: number; UserName: string; BankName: string; PanNumber: string; BankAccNo: string; IFSC: string; GstNo: string; IsCompany: number }
export const agentApi = {
  list: async () => (await api.get<ApiEnvelope<AgentRow[]>>("/purchase/agents")).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope<AgentRow>>("/purchase/agents", body)).data,
};

export interface FinancierRow { SNO: number; ID: number; SupplierType: string; FinancierName: string; Address: string; PurchaseCenter: string | null; BankName: string; BankAccNo: string; GstNo: string; IFSC: string; PanNumber: string; EMailID: string; PhoneNumber: string; Status: number }
export const financierApi = {
  list: async () => (await api.get<ApiEnvelope<FinancierRow[]>>("/purchase/financiers")).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope<FinancierRow>>("/purchase/financiers", body)).data,
};

export interface VehicleRow { SNO: number; ID: number; VehicalNumber: string; VehicalCapacity: string; VehicalMake: string }
export const vehicleApi = {
  list: async () => (await api.get<ApiEnvelope<VehicleRow[]>>("/purchase/vehicles")).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope<{ VehicalID: number }>>("/purchase/vehicles", body)).data,
};

/** Purchase Rates (AddPurchaseRates.php) */
export interface RateHistoryRow { DateID: number; RmPriceDate: string; SType: string }
export interface RateSheetRow { RmCount: string; RmPrice: string | number | null }
export const ratesApi = {
  history: async (p: { Month: string; Year: string; Type?: string }) => (await api.get<ApiEnvelope<RateHistoryRow[]>>("/purchase/rates/history", { params: p })).data,
  sheet: async (dateId?: string | number) => (await api.get<ApiEnvelope<RateSheetRow[]>>("/purchase/rates/sheet", { params: { DateId: dateId } })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope<{ DateID: number }>>("/purchase/rates", body)).data,
};
