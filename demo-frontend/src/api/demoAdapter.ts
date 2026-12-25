import type { AxiosAdapter } from "axios";
import type { MenuItem } from "../layout/AquaLayout";

// Public browser-only fixtures. No server connection or real authentication.
const today = () => new Date().toISOString().slice(0, 10);
const envelope = (Data: unknown, extra = {}) => ({ Error: null, Data, ...extra });
const session = { UserID: 1, UserName: "Demo Explorer", AccessType: "demo", DeptID: 1, SubDeptID: 1, UnitID: 1, IsDev: 1, ClientID: "DEMO", ClientName: "Demo Seafood Company", UserRoleID: 1, StartYear: new Date().getFullYear(), IncludePath: "", ClientPath: "", SideBarPath: "", ClientConfigData: null };
const menu: MenuItem[] = [
  ["Purchase", "ri-shopping-basket-2-line", [["Booking List", "Purchase/rm-booking-list"], ["New Booking", "Purchase/create-booking"], ["Suppliers", "Purchase/supplier-list"], ["Lot Tracking", "Purchase/rm-lots-track"]]],
  ["Quality Control", "ri-shield-check-line", [["RM Analysis", "QualityControl/RmAnalysis"], ["Traceability", "QualityControl/TraceabilityList"]]],
  ["Preprocessing", "ri-scissors-cut-line", [["Tracks", "PreProcessing/lot-tracking"]]],
  ["Production", "ri-snowy-line", [["Freezing", "Production/freezing-trackid"]]],
  ["ColdStore", "ri-temp-cold-line", [["Stock Search", "ColdStore/store-stock-search"]]],
  ["Sales", "ri-shopping-cart-2-line", [["Sales Orders", "Sales/pi-list"], ["Buyers", "Sales/buyers"], ["Consignees", "Sales/consignees"]]],
].map((m: any) => ({ MenuName:m[0], MenuIcon:m[1], SubMenu:m[2].map((s: string[],i: number) => ({ ID:i+1, Name:s[0], PathUrl:s[1] })) }));
const dd = {
  Species:[{ SpeciesID:1, SpeciesName:"Vannamei", ShortCode:"V", Description:"Sample shrimp" },{ SpeciesID:2, SpeciesName:"Black Tiger",ShortCode:"BT",Description:"Sample shrimp" }],
  PurchaseCenters:[{ PurchaseStationID:1, StationName:"Demo North Farm",LotCode:"N" },{ PurchaseStationID:2, StationName:"Demo South Farm",LotCode:"S" }],
  ProcessingStations:[{ ProcessingStationID:1,StationName:"Demo Plant A" }],
  PurchaseCategory:[{ RmCategoryID:1,RmCategoryName:"Direct purchase" },{ RmCategoryID:2,RmCategoryName:"Agent purchase" }],
  Vehicles:[{ VehicalID:1,VehicalNumber:"DEMO-TRUCK-01" }],
  RmAgents:[{ UserID:1,UserName:"Demo Agent" }], Drivers:[{UserID:1,UserName:"Demo Driver"}], RmGraders:[{UserID:1,UserName:"Demo Grader"}],
  RmSuppliers:[{SupplierID:1,FinancierName:"Sample Harvest Cooperative",PanNO:""},{SupplierID:2,FinancierName:"Sample Coastal Farms",PanNO:""}],
  RmVariety:[{VarietyID:1,VarietyName:"HOSO"},{VarietyID:2,VarietyName:"Peeled"}],Exporter:[{ExpID:1,ExpName:"Demo Exporter"}],BillAndArrivalDiff:0
};
type Booking = { BookingData: Record<string, any>; BreakUpData: Record<string, any>[] };
const seed = (): Booking[] => [1,2,3].map((i)=>({BookingData:{RmBookingID:i, Species:i===3?"BT":"V", BookingStationID:i===2?2:1,PurchaseCategoryID:1,BookingNumber:"DEMO-BK-00"+i,VehicalID:1,DriverID:1,GraderID:1,AgentID:1,BookingDate:today(),FarmAddress:"Sample farm "+i,RmSupplierID:i===2?2:1,Extra:0,Remarks:"Fictional portfolio record",CreatedDateTime:today(),IsEdited:0,LotStatus:1,PostedUserID:1}, BreakUpData:[{BookingBrkUpID:i,BookingID:i,Count:30+i*5,Weight:600+i*120,Rate:320+i*10,BrkUpStatus:1, BreakupTotal:(600+i*120)*(320+i*10)}]}));
const storeKey="aqua-demo-bookings-v1";
const read = (): Booking[] => {try {const v=sessionStorage.getItem(storeKey);if(v)return JSON.parse(v);}catch{}return seed();};
const save=(rows:Booking[])=>sessionStorage.setItem(storeKey,JSON.stringify(rows));
const detail=(b:Booking)=>({Error:null,Msg:"Saved to this browser session only",...b,GrandTotal:{WeightTotal:b.BreakUpData.reduce((s,r)=>s+Number(r.Weight||0),0),ValueTotal:b.BreakUpData.reduce((s,r)=>s+Number(r.BreakupTotal||0),0)}});
const list = (rows:Record<string,any>[],q:any={})=>{const key=String(q.SearchKey||"").toLowerCase();return key?rows.filter(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(key))):rows;};
const monthMatches=(q:any)=> (!q.Month || Number(q.Month)===new Date().getMonth()+1)&&(!q.Year||Number(q.Year)===new Date().getFullYear());
const lot = (i:number)=>"DEMO-LOT-00"+i;
const supplierRows=dd.RmSuppliers.map((r,i)=>({SNO:i+1,SupplierID:r.SupplierID,SupplierName:r.FinancierName,SupplierType:"Farm",PanNumber:"",BankName:"",BankAccNo:"",IFSC:"",GstNo:"",Address:"Fictional coastal farm",PhoneNumber:"",EMailID:"",PurchaseCenter:dd.PurchaseCenters[i].StationName,Status:1}));
const ppPlant=[{ProcessingStationID:1,StationName:"Demo Plant A",OptID:1,Name:"Demo Plant A",Value:"1"}];
const options=(names:string[])=>names.map((n,i)=>({OptID:i+1,Name:n,Value:n}));
const cs={ColdStores:[{StoreID:1,StoreName:"Demo Cold Store A",StoreBlocks:"A"},{StoreID:2,StoreName:"Demo Cold Store B",StoreBlocks:"B"}],StockBelongsTo:[{TenantID:1,TenantName:"Demo Company"}],Plant:ppPlant,Shift:options(["Day","Night"]),PackingType:options(["Bulk","Retail"]),ProductCategory:options(["Raw","Cooked"]),AbStatus:options(["Passed"]),OutType:options(["Dispatch"]),ProductGroup:[{Name:"Production"}],Grade:[{ID:1,value:"31/40"}],FreezingType:[{ID:1,FreezingTypeName:"IQF",ShortCode:"IQF"}],Soaking:[{TreatmentName:"Standard",ShortCode:"STD"}],Variety:[{VarietyID:1,ShortName:"HOSO",ProductDescription:"Head-on shrimp",Grade:"31/40",SUPC:"DEMO-01"},{VarietyID:2,ShortName:"Peeled",ProductDescription:"Peeled shrimp",Grade:"41/50",SUPC:"DEMO-02"}],PackingStyle:[{PCKID:1,PackingStyle:"10 kg carton"}]};
const stock=Array.from({length:6},(_,i)=>({SNo:i+1,StockID:100+i,BarCodeID:9000+i,Variety:i%2?"Peeled":"HOSO",VarietyID:i%2?2:1,Grade:i%2?"41/50":"31/40",SUPC:i%2?"DEMO-02":"DEMO-01",Mcs:40+i*10,Loose:i,Kgs:(40+i*10)*10+i, PackingStyle:"10 kg carton",RackNumber:"R"+(i+1),Block:i<3?"A":"B",Store:i<3?"Demo Cold Store A":"Demo Cold Store B",StoreID:i<3?1:2,TenantID:1,ProductionDate:today()}));
const freezing=Array.from({length:3},(_,i)=>({SNo:i+1,ProductionID:i+1,ProductionDate:today(),TrackID:i+1,TrackCode:"DEMO-TRK-00"+(i+1),PlantID:1,ProductionPlantName:"Demo Plant A",ShiftID:"1",Shift:"Day",Variety:stock[i].Variety,VarietyID:String(stock[i].VarietyID),PackingType:"Bulk",Grade:stock[i].Grade,FreezingType:"IQF",TubNo:"T"+(i+1),LineNumber:"1",Remarks:"Sample batch",ProductionWeight:stock[i].Kgs,Kgs:stock[i].Kgs,BalanceKgs:stock[i].Kgs,Status:1,StockHolderID:1,ProductCategory:"Raw",AbStatus:"Passed",Group:"Production"}));
const fail=(message:string)=>({Error:message,Msg:message,Data:[]});
export const demoAdapter: AxiosAdapter = async (cfg) => {
  const path=String(cfg.url||""); const method=(cfg.method||"get").toLowerCase(); const q=cfg.params||{};
  let body:any={};try{body=typeof cfg.data==="string"?JSON.parse(cfg.data):cfg.data||{};}catch{}
  let data:any;
  if(path==="/auth/login"){data=body.username==="demo"&&body.userpassword==="aqua-demo"?{Error:null,Msg:"Demo access",Token:"browser-demo",Session:session,Validity:{Status:"OK",DaysLeft:null,ExpiryDate:null}}:fail("Use the displayed public demo access values.");}
  else if(path==="/auth/session") data={Error:null,Session:session};
  else if(path==="/auth/logout")data=envelope(null);
  else if(path==="/app/menu")data=envelope(menu);
  else if(path==="/purchase/bookings"&&method==="post"){
    const rows=read();let b=rows.find(x=>String(x.BookingData.RmBookingID)===String(body.BookingID));const id=b?.BookingData.RmBookingID||Math.max(0,...rows.map(r=>Number(r.BookingData.RmBookingID)))+1;
    if(!b){b={BookingData:{},BreakUpData:[]};rows.push(b);}
    b.BookingData={...b.BookingData,...body,RmBookingID:id,PostedUserID:1,CreatedDateTime:today(),IsEdited:1,LotStatus:1};
    if(body.BookingCount && body.BookingWeight && body.BookingRate){let w=Number(body.BookingWeight),r=Number(body.BookingRate);b.BreakUpData.push({BookingBrkUpID:Date.now(),BookingID:id,Count:Number(body.BookingCount),Weight:w,Rate:r,BrkUpStatus:1,BreakupTotal:w*r});}
    save(rows);data=detail(b);
  }else if(/^\/purchase\/bookings\/\d+(\/breakup\/\d+)?$/.test(path)){
    const rows=read();const seg=path.split("/");const b=rows.find(r=>String(r.BookingData.RmBookingID)===seg[3]);
    if(!b)data=fail("Demo booking not found");else{if(method==="delete"&&seg[4]==="breakup"){b.BreakUpData=b.BreakUpData.filter(r=>String(r.BookingBrkUpID)!==seg[5]);save(rows);}data=detail(b);}
  }else if(method!=="get"){data=fail("This action is read-only in the public demo. No data was sent.");}
  else if(path==="/purchase/dropdowns")data=envelope(dd);
  else if(path==="/purchase/bookings")data=envelope(read().filter(r=>(!q.BookingDate||r.BookingData.BookingDate===q.BookingDate)&&(!q.PsId||String(r.BookingData.BookingStationID)===String(q.PsId))).map((r,i)=>({SNO:i+1,BookingID:r.BookingData.RmBookingID,Species:dd.Species.find(s=>s.ShortCode===r.BookingData.Species)?.SpeciesName||r.BookingData.Species,BookingNumber:r.BookingData.BookingNumber,BookingDate:r.BookingData.BookingDate,PurchaseType:dd.PurchaseCategory.find(x=>String(x.RmCategoryID)===String(r.BookingData.PurchaseCategoryID))?.RmCategoryName,Grader:"Demo Grader",Agent:"Demo Agent",BookingCount:r.BreakUpData.map(b=>b.Count).join(", "),BookingWeight:r.BreakUpData.reduce((s,b)=>s+Number(b.Weight),0),BookingRate:r.BreakUpData.map(b=>b.Rate).join(", ")})));
  else if(path==="/purchase/suppliers")data=envelope(supplierRows);
  else if(path==="/purchase/lots/track")data=envelope(monthMatches(q)?[1,2,3].map(i=>({RmLotID:i,PurchaseDate:today(),LotNumber:lot(i),AbStatus:"Passed",Colour:"#16875b",ArrivalWeight:1200*i,DhWeight:840*i,GrdWeight:800*i,VAWeight:780*i,SoakingWeight:810*i,PackedWeight:760*i})):[]);
  else if(path==="/qc/analysis")data=envelope(monthMatches(q)?[1,2,3].map(i=>({RmLotID:i,LotNumber:lot(i),PurchaseDate:today(),CreatedDateTime:today(),PurchaseType:"Direct",PurchaseCount:30+i*5,PurchaseWeight:1200*i,AbStatus:"Passed",AbColour:"#16875b",Status:"Verified",StatusColour:"#16875b",Remarks:"Sample QA check",OrgnDetailsPreview:3,Action:"print"})):[]);
  else if(path==="/qc/traceability")data=envelope(list([1,2,3].map(i=>({SNO:i,TraceID:i,FarmerName:"Sample Farmer "+i,AddressContinued:"Fictional coastal farm",TraceNumber:"DEMO-TRACE-"+i,Tracebility:"Registered",PondNumber:"P"+i,RegAuthority:"Demo registry",FarmPhoneNumber:""})),q));
  else if(path==="/preprocessing/tracks")data=envelope(monthMatches(q)?[1,2,3].map(i=>({SNo:i,TrackID:i,ArrivalDate:today(),VehicleNumber:"DEMO-TRUCK-01",TrackCode:"DEMO-TRK-00"+i,ReceivingPlantID:1,PlantName:"Demo Plant A",SealNo:"DEMO-SEAL-"+i,SupervisorName:"Demo Supervisor",Remarks:"Fictional batch"})):[]);
  else if(path==="/production/dropdowns")data=envelope({Center:ppPlant,Plant:ppPlant,Shift:options(["Day","Night"]),Chemical:[],ProductionGrades:[{Grade:"31/40"},{Grade:"41/50"}],Variety:options(["HOSO","Peeled"]),TimePeriod:options(["30 min"]),ProductionLines:options(["Line 1"]),FreezingShift:options(["Day","Night"]),FreezingType:options(["IQF"]),SoakingType:options(["Standard"]),PackingType:options(["Bulk","Retail"]),AbStatus:options(["Passed"]),ProductCategory:options(["Raw"])});
  else if(path==="/production/tracks")data=envelope([1,2,3].map(i=>({TrackID:i,TrackCode:"DEMO-TRK-00"+i,PlantID:1})));
  else if(path==="/production/freezing/tub-numbers")data=envelope([{TubNumber:"T1",SoakInQty:400}]);
  else if(path==="/production/freezing")data={Error:null,DailyFreezingList:(!q.ProductionDate||q.ProductionDate===today())?freezing:[],DailyFreezingData:{}};
  else if(path==="/coldstore/dropdowns")data=envelope(cs);
  else if(path==="/coldstore/stock"){const rows=stock.filter(r=>(!q.ColdstoreID||String(r.StoreID)===String(q.ColdstoreID))&&(!q.VarietyID||String(r.VarietyID)===String(q.VarietyID))&&(!q.TenantID||String(r.TenantID)===String(q.TenantID)));data=envelope(rows,{TotalCount:rows.length,Totals:{TotalMcs:rows.reduce((s,r)=>s+r.Mcs,0),TotalLoose:rows.reduce((s,r)=>s+r.Loose,0),TotalKgs:rows.reduce((s,r)=>s+r.Kgs,0)}});}
  else if(path==="/sales/pi-list"){const rows=list(["Sample Ocean Imports","Sample Coast Traders","Sample Market Foods","Sample Global Buyers"].map((Buyer,i)=>({SNO:i+1,ID:i+1,Processor:"Demo Plant A",PInvNumber:"DEMO-PI-00"+(i+1),PInvDate:today(),PoNo:"DEMO-PO-00"+(i+1),Buyer,ShipByDate:today(),Status:i%2?"Confirmed":"Open"})),q);data=envelope(rows,{TotalCount:rows.length,PageCount:1,RecordsAval:0});}
  else if(path==="/sales/buyers")data=envelope([{SNO:1,BuyerName:"Sample Ocean Imports",BuyerAddress:"Fictional address",Country:"Demo market",BuyerEmailAddress:"buyer@example.invalid"}]);
  else if(path==="/sales/consignees")data=envelope([{SNO:1,ConsigneeName:"Sample Logistics",ConsigneeAddress:"Fictional address",Country:"Demo market",EmailAddress:"logistics@example.invalid"}]);
  else data=fail("This screen is not connected in the browser-only demonstration.");
  return {data,status:200,statusText:"OK",headers:{},config:cfg};
};
