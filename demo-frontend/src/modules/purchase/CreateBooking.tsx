import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "../../layout/AppLayout";
import { Alert, ErpSelect, ErpTable, Field, toOptions, today } from "../../components/erp";
import { errorText } from "../../api/client";
import { bookingApi, BookingResponse, BreakUpRow, usePurchaseDropdowns } from "./api";
import { SupplierModal } from "./SupplierModal";

const initial = {
  drpBookingStationId: "", drpSpecies: "", drpPurchaseType: "", txtBookingNumber: "", drpVehicleNumber: "", drpDriverName: "",
  drpGraderName: "", txtBookingDate: today(), drpAgentName: "", txtFarmLocation: "", drpSuppliers: "", txtExtra: "", txtRemarks: "",
  txtBookingCount: "", txtBookingWeight: "", txtBookingRate: "",
};
type F = typeof initial;

/** Port of v3/Purchase/create-booking.php (+ Ajax/AjaxBooking.php field mapping) */
export default function CreateBooking() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const bookingID = params.get("BookingID") || "";
  const dd = usePurchaseDropdowns();
  const [f, setF] = useState<F>(initial);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [res, setRes] = useState<BookingResponse | null>(null);
  const [msg, setMsg] = useState<{ kind: "success" | "danger"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [supplierOpen, setSupplierOpen] = useState(false);
  const set = (k: keyof F) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const inp = (k: keyof F) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k)(e.target.value);

  const bind = (r: BookingResponse) => {
    setRes(r);
    const b = r.BookingData;
    if (b && bookingID) setF((p) => ({
      ...p, drpSpecies: String(b.Species ?? ""), drpBookingStationId: String(b.BookingStationID ?? ""), drpPurchaseType: String(b.PurchaseCategoryID ?? ""),
      txtBookingNumber: b.BookingNumber ?? "", drpVehicleNumber: String(b.VehicalID ?? ""), drpDriverName: String(b.DriverID ?? ""), drpGraderName: String(b.GraderID ?? ""),
      txtBookingDate: String(b.BookingDate ?? "").slice(0, 10), drpAgentName: String(b.AgentID ?? ""), txtFarmLocation: b.FarmAddress ?? "", drpSuppliers: String(b.RmSupplierID ?? ""),
      txtExtra: String(b.Extra ?? ""), txtRemarks: b.Remarks ?? "",
    }));
  };

  useEffect(() => {
    if (!bookingID) { setRes(null); return; }
    bookingApi.get(bookingID).then(bind).catch((e) => setMsg({ kind: "danger", text: errorText(e) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingID]);

  const validate = (): boolean => {
    // jQuery validate rules from create-booking.php
    const req: (keyof F)[] = ["drpSpecies", "drpBookingStationId", "drpPurchaseType", "txtBookingNumber", "drpVehicleNumber", "drpDriverName", "drpGraderName", "txtBookingDate", "txtFarmLocation", "drpSuppliers", "txtExtra"];
    const e: Record<string, boolean> = {};
    req.forEach((k) => { if (!String(f[k]).trim()) e[k] = true; });
    if (f.txtExtra && isNaN(Number(f.txtExtra))) e.txtExtra = true;
    const anyBrk = f.txtBookingCount || f.txtBookingWeight || f.txtBookingRate;
    if (anyBrk) { if (!f.txtBookingCount) e.txtBookingCount = true; if (!f.txtBookingWeight) e.txtBookingWeight = true; if (!f.txtBookingRate || isNaN(Number(f.txtBookingRate))) e.txtBookingRate = true; }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    if (!validate()) return;
    setBusy(true);
    try {
      const r = await bookingApi.post({
        BookingID: bookingID, Species: f.drpSpecies, GraderID: f.drpGraderName, AgentID: f.drpAgentName, BookingNumber: f.txtBookingNumber, DriverID: f.drpDriverName,
        VehicalID: f.drpVehicleNumber, FarmAddress: f.txtFarmLocation, PurchaseCategoryID: f.drpPurchaseType, BookingDate: f.txtBookingDate, BookingStationID: f.drpBookingStationId,
        Remarks: f.txtRemarks, RmSupplierID: f.drpSuppliers, Extra: f.txtExtra, BookingCount: f.txtBookingCount, BookingWeight: f.txtBookingWeight, BookingRate: f.txtBookingRate,
      });
      if (r.Error) { setMsg({ kind: "danger", text: r.Error }); return; }
      setMsg({ kind: "success", text: r.Msg || "Booking Posted Successful" });
      setF((p) => ({ ...p, txtBookingCount: "", txtBookingWeight: "", txtBookingRate: "" }));
      const id = String(r.BookingData?.RmBookingID ?? "");
      if (id && id !== bookingID) nav(`/v3/Purchase/create-booking?BookingID=${id}`, { replace: true });
      else bind(r);
    } catch (err) { setMsg({ kind: "danger", text: errorText(err) }); } finally { setBusy(false); }
  };

  const del = async (row: BreakUpRow) => {
    if (!window.confirm("Are you sure you want to delete this item ?")) return;
    try { bind(await bookingApi.deleteBreakup(bookingID, row.BookingBrkUpID)); } catch (err) { setMsg({ kind: "danger", text: errorText(err) }); }
  };

  const onStation = (v: string, opt?: { label: string }) => {
    // legacy: selecting a station resets the form and pre-fills Farm Location with the station name
    setF({ ...initial, drpBookingStationId: v, txtFarmLocation: opt?.label?.trim() || "" });
    setRes(null);
    if (bookingID) nav("/v3/Purchase/create-booking", { replace: true });
  };

  const d = dd.data;
  const cls = (k: keyof F) => `form-control ${errors[k] ? "erp-form-error" : ""}`;
  return (
    <>
      <PageHeader title={bookingID ? "Edit Booking" : "New Booking"} location="Purchase" />
      {dd.isError && <Alert kind="danger" testId="dropdown-error">Dropdowns unavailable: {errorText(dd.error)}</Alert>}
      {msg && <Alert kind={msg.kind} testId="booking-msg">{msg.text}</Alert>}
      <div className="row"><div className="col-12">
        <div className="card"><div className="card-body">
          <form id="frmCreateBookings" onSubmit={submit} noValidate data-testid="booking-form">
            <div className="row">
              <Field label="Booking Station" required col="col-sm-3 mb-3"><ErpSelect id="drpBookingStationId" invalid={errors.drpBookingStationId} value={f.drpBookingStationId} onChange={onStation} options={toOptions(d?.PurchaseCenters, (r) => r.PurchaseStationID, (r) => r.StationName)} /></Field>
              <Field label="Species " required col="col-sm-3 mb-3"><ErpSelect id="drpSpecies" invalid={errors.drpSpecies} value={f.drpSpecies} onChange={set("drpSpecies")} options={toOptions(d?.Species, (r) => r.ShortCode, (r) => r.SpeciesName)} /></Field>
              <Field label="Purchase Type " required col="col-sm-3 mb-3"><ErpSelect id="drpPurchaseType" invalid={errors.drpPurchaseType} value={f.drpPurchaseType} onChange={set("drpPurchaseType")} options={toOptions(d?.PurchaseCategory, (r) => r.RmCategoryID, (r) => r.RmCategoryName)} /></Field>
              <Field label="Booking Number " required><input className={cls("txtBookingNumber")} id="txtBookingNumber" placeholder="Enter Booking Number" value={f.txtBookingNumber} onChange={inp("txtBookingNumber")} data-testid="txtBookingNumber" /></Field>
              <Field label="Vehicle Number " required col="col-sm-3 mb-3"><ErpSelect id="drpVehicleNumber" invalid={errors.drpVehicleNumber} value={f.drpVehicleNumber} onChange={set("drpVehicleNumber")} options={toOptions(d?.Vehicles, (r) => r.VehicalID, (r) => r.VehicalNumber)} /></Field>
              <Field label="Driver Name " required col="col-sm-3 mb-3"><ErpSelect id="drpDriverName" invalid={errors.drpDriverName} value={f.drpDriverName} onChange={set("drpDriverName")} options={toOptions(d?.Drivers, (r) => r.UserID, (r) => r.UserName)} /></Field>
              <Field label="Grader Name " required col="col-sm-3 mb-3"><ErpSelect id="drpGraderName" invalid={errors.drpGraderName} value={f.drpGraderName} onChange={set("drpGraderName")} options={toOptions(d?.RmGraders, (r) => r.UserID, (r) => r.UserName)} /></Field>
              <Field label="Booking Date " required><input type="date" className={cls("txtBookingDate")} id="txtBookingDate" max={today()} value={f.txtBookingDate} onChange={inp("txtBookingDate")} data-testid="txtBookingDate" /></Field>
              <Field label="Agent Name " col="col-sm-3 mb-3"><ErpSelect id="drpAgentName" value={f.drpAgentName} onChange={set("drpAgentName")} options={toOptions(d?.RmAgents, (r) => r.UserID, (r) => r.UserName)} /></Field>
              <Field label="Farm Location " required><input className={cls("txtFarmLocation")} id="txtFarmLocation" placeholder="Enter Farm Location" value={f.txtFarmLocation} onChange={inp("txtFarmLocation")} data-testid="txtFarmLocation" /></Field>
              <Field label={<>Suppliers <span className="erp-required">*</span> <button type="button" className="btn btn-success py-0 ms-1" onClick={() => setSupplierOpen(true)} data-testid="btn-new-supplier">New </button></>} col="col-sm-3 mb-3">
                <ErpSelect id="drpSuppliers" invalid={errors.drpSuppliers} value={f.drpSuppliers} onChange={set("drpSuppliers")} options={toOptions(d?.RmSuppliers, (r) => r.SupplierID, (r) => `${r.FinancierName}-${r.PanNO}`)} />
              </Field>
              <Field label="Addition/Deduction Per Kg " required><input type="number" className={cls("txtExtra")} id="txtExtra" placeholder="Enter Addition Deduction" value={f.txtExtra} onChange={inp("txtExtra")} data-testid="txtExtra" /></Field>
              <Field label="Remarks"><textarea className="form-control" rows={1} id="txtRemarks" placeholder="Enter Remarks(Optional)" value={f.txtRemarks} onChange={inp("txtRemarks")} data-testid="txtRemarks" /></Field>
            </div>
            <hr />
            <div className="row">
              <Field label="Booking Count "><input type="number" className={cls("txtBookingCount")} id="txtBookingCount" placeholder="Enter Booking Count" value={f.txtBookingCount} onChange={inp("txtBookingCount")} data-testid="txtBookingCount" /></Field>
              <Field label="Booking Weight(Kgs) "><input className={cls("txtBookingWeight")} id="txtBookingWeight" placeholder=" Enter Booking Weight(Kgs)" value={f.txtBookingWeight} onChange={inp("txtBookingWeight")} data-testid="txtBookingWeight" /></Field>
              <Field label="Booking Rate"><input className={cls("txtBookingRate")} id="txtBookingRate" placeholder="Enter Booking Rate" value={f.txtBookingRate} onChange={inp("txtBookingRate")} data-testid="txtBookingRate" /></Field>
            </div>
            <div className="text-center">
              <Link to="/v3/Purchase/rm-booking-list" className="btn btn-danger me-1" data-testid="booking-close">Close</Link>
              <Link to="/v3/Purchase/create-booking" className="btn btn-success waves-effect waves-light me-1" onClick={() => { setF(initial); setRes(null); }} data-testid="booking-new"><i className="fa fa-plus" /> New Bookings</Link>
              <button className="btn btn-primary" id="submit" type="submit" disabled={busy} data-testid="booking-save">Save</button>
            </div>
          </form>
        </div></div>
        {res && res.BreakUpData && (
          <div className="card"><div className="card-body">
            <ErpTable<BreakUpRow> testId="breakup-table" rows={res.BreakUpData}
              columns={[
                { key: "sno", title: "S.No", render: (_, i) => i + 1 }, { key: "Count", title: "Count" }, { key: "Weight", title: "Weight" }, { key: "Rate", title: "Rate" },
                { key: "BreakupTotal", title: "Total Value" },
                { key: "act", title: "Actions", render: (r) => <button type="button" className="btn btn-link p-0" disabled={!res.DeleteAccess} onClick={() => del(r)} data-testid={`breakup-delete-${r.BookingBrkUpID}`}><i className="mdi mdi-delete font-size-16 text-danger" /></button> },
              ]}
              footer={<tr><td colSpan={2}><span className="erp-grand">Grand Total</span></td><td className="erp-grand" data-testid="grand-weight">{res.GrandTotal?.WeightTotal ?? ""}</td><td className="erp-grand" /><td className="erp-grand" data-testid="grand-value">{res.GrandTotal?.ValueTotal ?? ""}</td><td /></tr>}
            />
          </div></div>
        )}
      </div></div>
      <SupplierModal open={supplierOpen} onClose={() => setSupplierOpen(false)} onSaved={(row) => { const id = String(row.SupplierID ?? ""); if (id) set("drpSuppliers")(id); setSupplierOpen(false); }} />
    </>
  );
}
