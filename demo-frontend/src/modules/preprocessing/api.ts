import { api, ApiEnvelope } from "../../api/client";

/** Dropdowns shared across Receival/Deheading/Grading/Value-Addition (DropdownController.php) */
export interface PpOption { OptID?: number; Name?: string; Value?: string; StationID?: number; UnitName?: string; ProcessingStationID?: number;
  StationName?: string; FullName?: string; ID?: number; UserName?: string; MachineID?: number; MachineName?: string;
  DefectID?: number; DefectName?: string; VarietyID?: number; ShortName?: string; TypeProduct?: string; Grade?: string;
  ContractorID?: number; ContrctrName?: string; }
export interface PpDropdowns { Center: PpOption[]; Plant: PpOption[]; Shift: PpOption[]; Supervisor: PpOption[];
  GradingMachine: PpOption[]; Defects: PpOption[]; Variety: PpOption[]; Grade: PpOption[]; Contractor: PpOption[]; SubContractor: PpOption[]; }
export const ppDropdownsApi = { get: async () => (await api.get<ApiEnvelope<PpDropdowns>>("/preprocessing/dropdowns")).data };

/** Tracks dashboard (RmReceivingDetails) */
export interface TrackRow { SNo: number; TrackID: number; ArrivalDate: string; VehicleNumber: string; TrackCode: string;
  ReceivingPlantID: number; PlantName: string; SealNo: string; SupervisorName: string | null; Remarks: string }
export const tracksApi = { list: async (p: { Month: string; Year: string; PlantID?: string }) =>
  (await api.get<ApiEnvelope<TrackRow[]>>("/preprocessing/tracks", { params: p })).data };

/** Receival (ReceivalTrackIDDetailsController.php) */
export interface ReceivalHeader { ReceivingID?: number; ArrivalDate?: string; VehicleID?: number; VehicleNumber?: string;
  ReceivingPlantID?: number; FullName?: string; StationName?: string; TrackNumber?: number; TrackCode?: string; SealNo?: string;
  SupervisorID?: number; SupervisorName?: string; Remarks?: string; TestCode?: string }
export interface ReceivalBreakupRow { SNo: number; ArrivalID: number; ArrivalBreakupID: number; ReceivalBreakupID: number | null;
  ArrivalNumber: string; ArrivalCount: number; ArrivalWeight: number; ArrivalVariety: string; SampleQuantity: string | number;
  NoofPieces: number; ReceivingCount: string | number; ReceivingQty: string | number; CountDifference: number; QuantityDifference: number; Remarks: string }
export interface ReceivalDetails { RmReceivingDetails: ReceivalHeader; RmReceivingBreakUp: ReceivalBreakupRow[]; Totals: { TotalWeight: number; TotalSampQty: number; TotalRecvQty: number; QtyDiff: number }[] }
export const receivalApi = {
  get: async (p: { ArrivalDate: string; VehicleID: string; ReceivingPlantID: string }) =>
    (await api.get<ApiEnvelope<ReceivalDetails>>("/preprocessing/receival", { params: p })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope<ReceivalDetails>>("/preprocessing/receival", body)).data,
  deleteBreakup: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope<ReceivalDetails>>("/preprocessing/receival/breakup/delete", body)).data,
};

/** Deheading (DeheadingTrackingDetailsController.php) */
export interface DeheadingHeader { ArrivalDate?: string; TransactionDate?: string; Remarks?: string; CenterID?: number; PlantID?: number;
  GradingPlantID?: number; GradingPlantName?: string; ShiftID?: number; SupervisorID?: number }
export interface DeheadingBreakupRow { SNo: number; ReceivalBreakUpID: number; DeheadingBreakUpID: number; TransactionDate: string;
  ArrivalID: number; LotNo: string; HLCount: number; HLQuantityKgs: number; HonQuantity: number; ArrivalWeight: number;
  ArrivalCount: number; ArrivalVariety: string; Yield: number }
export interface DeheadingDetails { DeheadingDetails: DeheadingHeader; DeheadingBreakUp: { DeheadingData: DeheadingBreakupRow[];
  Totals: { TotalHLQuantity: number; TotalHOnQuantity: number; TotalArrivalWeight: number; AvgYield: number } } }
export const deheadingApi = {
  get: async (TrackID: string) => (await api.get<ApiEnvelope & DeheadingDetails>("/preprocessing/deheading", { params: { TrackID } })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & DeheadingDetails>("/preprocessing/deheading", body)).data,
  delete: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & DeheadingDetails>("/preprocessing/deheading/delete", body)).data,
};

/** Grading (GradingTrackDetailsController.php) */
export interface GradingHeader { GradingID: number | null; ArrivalDate?: string; TransactionDate?: string; StartTime?: string;
  EndTime?: string; BreakTime?: string; StationID?: number; PlantID?: number; MachineID?: number; Remarks?: string;
  ReceivingCountDeatils: { ReceivalBreakupID: string | number; ArrivalID: string | number; BillNumber: string; GradingStatus: number }[] }
export interface GradingBreakupRow { SNo: number; ReceivalBreakupID: number; GradingBreakUpID: number; ArrivalID: number;
  NoofCrates: number; CrateQuantity: number; HLCount: number | string; GradingQty: number; Variety: number; Grade: string }
export interface GradingDetails { GradingDetails: GradingHeader; GradingBreakUpDetails: { Variety: PpOption[]; ProductionGrades: PpOption[];
  GradingData: GradingBreakupRow[]; Totals: { TotalWeight: number; TotalHONQty: number; TotalCrates: number };
  GrandTotals: { TotalHON: number; TotalHL: string; Yield: number } } }
export const gradingApi = {
  get: async (p: { TrackID: string; ArrivalID?: string; ReceivalBreakupID?: string }) =>
    (await api.get<ApiEnvelope & GradingDetails>("/preprocessing/grading", { params: p })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & GradingDetails>("/preprocessing/grading", body)).data,
  delete: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & GradingDetails>("/preprocessing/grading/delete", body)).data,
};

/** Value Addition (ValueAdditionTrackingDetailsController.php) */
export interface ValueAdditionRow { SNo: number; BreakUpID: number; ProcessingDate: string; LotNo: string; Plant: string; Center: string;
  UserName: string; Shift: string; HLCount: number; HLQuantityKgs: number; WtAftrVA: number; CountAftrVA: number; Variety: string;
  ArrivalID: number; VarietyID: number; GradingBreakupID: number; NoofCrates: number; SoakingPlant: string; Remarks: string }
export interface VaGradingBreakupRow { SNo: number; ReceivalBreakupID: number; GradingBreakUpID: number; ArrivalID: number;
  NoofCrates: number; HLCount: number; GradingQty: number; VarietyID: number; Variety: string; BalanceQty: number; BalanceCrates: number }
export interface ValueAdditionDetails { ValueAdditionDetails: { ValueAdditionData: ValueAdditionRow[]; Totals: { TotalHLQuantity: number } };
  GradingBreakUpDetails: { Variety: PpOption[]; GradingData: VaGradingBreakupRow[]; Totals: { TotalWeight: number } } }
export const valueAdditionApi = {
  get: async (p: { TrackID: string; PlantID: string }) => (await api.get<ApiEnvelope & ValueAdditionDetails>("/preprocessing/value-addition", { params: p })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & ValueAdditionDetails>("/preprocessing/value-addition", body)).data,
  delete: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & ValueAdditionDetails>("/preprocessing/value-addition/delete", body)).data,
};

/** Masters: Plant/Center Stations (PpcVAStations) + HL/VA Variety (PpcHLVAVarietyList) */
export interface StationRow { SNo: number; StationID: number; UnitName: string; UnitLocation: string; UnitStatus: number;
  ExtraPercPerKgs: string; ExtraAmountPerPerson: string }
export const stationsApi = {
  list: async (SearchKey?: string) => (await api.get<ApiEnvelope<StationRow[]>>("/preprocessing/masters/stations", { params: SearchKey ? { SearchKey } : {} })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope<StationRow>>("/preprocessing/masters/stations", body)).data,
};
export interface VarietyRow { SNo: number; VarietyID: number; Species: string; TypeProduct: string; ShortName: string;
  FullName: string; Category: string; Status: number; ProductID: string; ProductDescription: string }
export const varietiesApi = {
  list: async (SearchKey?: string) => (await api.get<ApiEnvelope<VarietyRow[]>>("/preprocessing/masters/varieties", { params: SearchKey ? { SearchKey } : {} })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope<VarietyRow>>("/preprocessing/masters/varieties", body)).data,
};
