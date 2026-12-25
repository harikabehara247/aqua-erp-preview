import { api, ApiEnvelope } from "../../api/client";
import { PpOption } from "../preprocessing/api";

/** Dropdowns (ApiV2/ColdStore/Controller/DropdownController.php, subset used by this batch) */
export interface CsDropdowns {
  ColdStores: { StoreID: number; StoreName: string; StoreBlocks: string }[];
  StockBelongsTo: { TenantID: number; TenantName: string }[];
  Plant: PpOption[]; Shift: PpOption[]; PackingType: PpOption[]; ProductCategory: PpOption[]; AbStatus: PpOption[];
  OutType: PpOption[]; ProductGroup: { Name: string }[]; Grade: { ID: number; value: string }[];
  FreezingType: { ID: number; FreezingTypeName: string; ShortCode: string }[];
  Soaking: { TreatmentName: string; ShortCode: string }[];
  Variety: { VarietyID: number; ShortName: string; ProductDescription: string; Grade: string; SUPC: string }[];
  PackingStyle: { PCKID: number; PackingStyle: string }[];
}
export const csDropdownsApi = { get: async () => (await api.get<ApiEnvelope<CsDropdowns>>("/coldstore/dropdowns")).data };

/** Masters: Coldstores (CsStores) / Tenants (CsTenant) / Blocks (CsStoresBlockData) / Floors (CsStoresFloorData) */
export interface ColdstoreRow { SNo: number; StoreID: number; StoreName: string; StoreLocation: string; StoreAddress: string;
  Incharge: string; StoreStatus: string; StorePhoneNumber: string; StoreGSTNumber: string; StoreBlocks: string; ProductionPlantID: number }
export const coldstoreMasterApi = {
  list: async (SearchKey = "") => (await api.get<ApiEnvelope<ColdstoreRow[]>>("/coldstore/masters/coldstores", { params: { SearchKey } })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & { Data: ColdstoreRow }>("/coldstore/masters/coldstores", body)).data,
};

export interface TenantRow { SNo: number; TenantID: number; TenantName: string; TenantAddress: string; TenantType: string; TenantStatus: string; SortOrder: number }
export const tenantMasterApi = {
  list: async (SearchKey = "") => (await api.get<ApiEnvelope<TenantRow[]>>("/coldstore/masters/tenants", { params: { SearchKey } })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & { Data: TenantRow }>("/coldstore/masters/tenants", body)).data,
};

export interface BlockRow { SNo: number; BlockID: number; BlockName: string; Floors: string; BlockStatus: string; FloorName?: string }
export const blockMasterApi = {
  list: async (SearchKey = "") => (await api.get<ApiEnvelope<BlockRow[]>>("/coldstore/masters/blocks", { params: { SearchKey } })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & { Data: BlockRow }>("/coldstore/masters/blocks", body)).data,
};

export interface FloorRow { SNo: number; FloorID: number; ProcessingStationID: number; BlockID: number; FloorName: string; Status: string }
export const floorMasterApi = {
  list: async (SearchKey = "") => (await api.get<ApiEnvelope<FloorRow[]>>("/coldstore/masters/floors", { params: { SearchKey } })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & { Data: FloorRow }>("/coldstore/masters/floors", body)).data,
};

/** IBT (inter-store transfer) - CsIBTRequestEntryController + CsIBTBreakUpController */
export interface IbtRequestRow {
  SNO: number; IBTID: number; IBTOrderNumber: string; OrderDate: string; FromStore: number; FromStoreName: string;
  ToStore: number; ToStoreName: string; TotalMcs: number; TotalBags: number; Remarks: string; RequestStatus: string;
}
export const ibtApi = {
  list: async (p: { IBTID?: string; SearchKey?: string } = {}) => (await api.get<ApiEnvelope<IbtRequestRow[]>>("/coldstore/ibt/requests", { params: p })).data,
  save: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope<IbtRequestRow[]>>("/coldstore/ibt/requests", body)).data,
};

/** Rack lookup (StoreRackDetailsController.php) - read-only cascading Store->Block->Floor->Rack */
export interface RackRow { RackID: number; BlockID: number; FloorID: number; RackName: string; Status: number; Path: number }
export const racksApi = { get: async (p: { StoreID: string; BlockID: string; FloorID?: string }) =>
  (await api.get<ApiEnvelope & { BlockData: { BlockID: number; BlockName: string }[]; FloorData: { FloorID: number; FloorName: string }[];
    RackData: RackRow[]; StoresData: { StoreID: number; StoreName: string }[] }>("/coldstore/racks", { params: p })).data };

/** Daily Production Data (daily-production-data.php + admin-daily-production-list.php) */
export interface ProductionDataRow { SNo: number; ProductionID: number; ProductionDate: string; Variety: string; VarietyID: string;
  Grade: string; PackingType: string; PackingStyle: string; FreezingType: string; Mcs: number; LooseBags: number; Kgs: number;
  BalanceKgs: number; Status: number; StoreName: string; StockHolderName: string; ProductionPlantName: string; BatchCode: string;
  TrackID?: number; Remarks: string }
export interface ProductionDataDetails { DailyProductionData: Record<string, unknown>; DailyProductionList: ProductionDataRow[] }
export const productionDataApi = {
  get: async (p: { ProductionID?: string; ProductionDate?: string; ColdStoreID?: string; StockHolderID?: string; Group?: string; PackingType?: string }) =>
    (await api.get<ApiEnvelope & ProductionDataDetails>("/coldstore/production-data", { params: p })).data,
  list: async (p: { ProductionDate?: string; ColdStoreID?: string; StockHolderID?: string; Group?: string; PackingType?: string }) =>
    (await api.get<ApiEnvelope & { DailyProductionList: ProductionDataRow[] }>("/coldstore/production-data/list", { params: p })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & ProductionDataDetails>("/coldstore/production-data", body)).data,
  delete: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & ProductionDataDetails>("/coldstore/production-data/delete", body)).data,
};

/** Daily Inward (daily-inward.php) - creates CsStockData from a Daily Production Data balance */
export interface StockListItem { StockID: number; Variety: string; VarietyID: number; Grade: string; PackingType: string; Mcs: number;
  LooseBags: number; OurSupc: string; ProductDescription: string }
export interface InwardDetails { StockData: Record<string, unknown> | null; StockList: { BarCodeID: string; BalanceKgs: number; Data: StockListItem[] } | null;
  DailyProductionData: Record<string, unknown>; DailyProductionList: { SNo: number; OurSupc: string; ProductDescription: string; ProductionID: number; BatchCode: string; Status: number }[] }
export const inwardApi = {
  get: async (p: { StockID?: string; ProductionID?: string; BarCodeID?: string; ProductionDate?: string }) =>
    (await api.get<ApiEnvelope & InwardDetails>("/coldstore/inward", { params: p })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & InwardDetails>("/coldstore/inward", body)).data,
  delete: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & InwardDetails>("/coldstore/inward/delete", body)).data,
};

/** Admin Inward Approval (admin-inward-approval.php) - StockStatus 0=pending, 1=approved */
export interface ApprovalRow { SNo: number; StockID: number; ProductionID: number; ProductionDate: string; PoNo: string;
  VarietyName: string; Grade: string; AvalMcs: number; LooseBags: number; PackingStyle: string; BarCodeID: number;
  AbStatus: string; Location: string; StoreName: string; StockStatus: number }
export const inwardApprovalApi = {
  list: async (p: { StockStatus?: string; VarietyID?: string; PackingStyleID?: string; TenantID?: string; ColdstoreID?: string; ProductionDate?: string }) =>
    (await api.get<ApiEnvelope & { TotalCount: number; Data: ApprovalRow[] }>("/coldstore/inward-approval", { params: p })).data,
  approve: async (StockID: string) => (await api.post<ApiEnvelope & { TotalCount: number; Data: ApprovalRow[] }>("/coldstore/inward-approval/approve", { StockID })).data,
};

/** Stock Search / current stock (store-stock-search.php) */
export interface StockSearchRow { SNo: number; StockID: number; BarCodeID: number; Variety: string; Grade: string; SUPC: string;
  Mcs: number; Loose: number; Kgs: number; PackingStyle: string; RackNumber: string; Block: string; Store: string; ProductionDate: string }
export const stockSearchApi = {
  search: async (p: { Grade?: string; VarietyID?: string; PackingStyleID?: string; TenantID?: string; ColdstoreID?: string; PackingTypeID?: string }) =>
    (await api.get<ApiEnvelope & { TotalCount: number; Data: StockSearchRow[]; Totals: { TotalMcs: number; TotalLoose: number; TotalKgs: number } }>(
      "/coldstore/stock", { params: p })).data,
};

/** Stock Out / outward (stock-out.php) */
export interface StockOutRow { SNo: number; ProductionID: number; Variety: string; Grade: string; PackingType: string; Mcs: number;
  Bags: number; Kgs: number; StockID: number; RackID: number; Location: string; StoreName: string }
export const stockOutApi = {
  get: async (p: { ColdStore?: string; ProductionID?: string; VarietyID?: string; PackingType?: string }) =>
    (await api.get<ApiEnvelope & { DailyStockOutData: StockOutRow[] }>("/coldstore/stock-out", { params: p })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & { CsStockOutID: number; BatchCode: string }>("/coldstore/stock-out", body)).data,
};
