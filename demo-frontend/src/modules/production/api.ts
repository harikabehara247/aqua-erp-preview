import { api, ApiEnvelope } from "../../api/client";
import { PpOption } from "../preprocessing/api";

/** Dropdowns (ApiV2/Production/Controller/DropdownController.php + AdminGeneralOptions lookups) */
export interface ProdDropdowns { Center: PpOption[]; Plant: PpOption[]; Shift: PpOption[]; Chemical: { ChemID: number; ChemicalName: string }[];
  ProductionGrades: { Grade: string }[]; Variety: PpOption[]; TimePeriod: PpOption[]; ProductionLines: PpOption[];
  FreezingShift: PpOption[]; FreezingType: PpOption[]; SoakingType: PpOption[]; PackingType: PpOption[]; AbStatus: PpOption[]; ProductCategory: PpOption[] }
export const prodDropdownsApi = { get: async () => (await api.get<ApiEnvelope<ProdDropdowns>>("/production/dropdowns")).data };

/** Shared Track eligibility list (ApiV2/RmPurchase/RmProductionTrackIDListController.php) */
export interface ProdTrackRow { TrackID: number; TrackCode: string; PlantID: number; TransferStatus?: boolean }
export const productionTracksApi = { list: async (p: { ArrivalDate: string; PlantID: string; Type: string }) =>
  (await api.get<ApiEnvelope<ProdTrackRow[]>>("/production/tracks", { params: p })).data };

/** Soaking (SoakingTrackIDDetailsController.php) */
export interface VaBreakupRow { SNo: number; ReceivalBreakupID: number; VABreakUpID: number; ArrivalID: number; NoofCrates: number;
  VACount: number; VarietyID: number; PackingGrade: string; VAQty: number; Variety: string }
export interface SoakingRow { SNo: number; BreakUpID: number; TransactionDate: string; LotNo: string; Plant: string; Center: string;
  Remarks: string; PlantID: number; ArrivalID: number; SoakInTime: string; TimePeriod: number; SaltQty: string; ChemicalQty: string;
  Variety: string; TubNumber: string; SoakInCount: string; SoakInQty: string; SoakOutCount: string; SoakOutQty: string;
  VarietyID: number; ChemicalID: number; VAGrade: string; ChemicalName: string }
export interface SoakingDetails { VaDetails: { VaData: VaBreakupRow[]; Totals: { TotalWeight: number } };
  SoakingDetails: { SoakingData: SoakingRow[]; Totals: { TotalSoakInQty: number; TotalSoakOutQty: number } };
  BalanceData: { BalanceQty: number } }
export const soakingApi = {
  get: async (p: { TrackID: string; PlantID: string; VABreakUpID?: string }) => (await api.get<ApiEnvelope & SoakingDetails>("/production/soaking", { params: p })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & SoakingDetails>("/production/soaking", body)).data,
  delete: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & SoakingDetails>("/production/soaking/delete", body)).data,
};

/** Freezing (FreezingTrackIDDetailsController.php) */
export interface FreezingRow { SNo: number; ProductionID: number; ProductionDate: string; TrackID: number; TrackCode: string;
  PlantID: number; ProductionPlantName: string; ShiftID: string; Shift: string; Variety: string; VarietyID: string; PackingType: string;
  Grade: string; FreezingType: string; TubNo: string; LineNumber: string; Remarks: string; ProductionWeight: number;
  Kgs: number; BalanceKgs: number; Status: number; StockHolderID: number; ProductCategory: string; AbStatus: string; Group: string }
export interface FreezingDetails { DailyFreezingList: FreezingRow[]; DailyFreezingData: Record<string, unknown> }
export const freezingApi = {
  get: async (p: { ProductionDate?: string; ProductionID?: string; PlantID?: string; StockHolderID?: string; Group?: string; PackingType?: string }) =>
    (await api.get<ApiEnvelope & FreezingDetails>("/production/freezing", { params: p })).data,
  tubNumbers: async (TrackID: string) => (await api.get<ApiEnvelope<{ TubNumber: string; SoakInQty: number }[]>>("/production/freezing/tub-numbers", { params: { TrackID } })).data,
  post: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & FreezingDetails>("/production/freezing", body)).data,
  delete: async (body: Record<string, unknown>) => (await api.post<ApiEnvelope & FreezingDetails>("/production/freezing/delete", body)).data,
};
