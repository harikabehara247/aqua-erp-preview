import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "../../layout/AppLayout";
import { ErpSelect, ErpTable, toOptions } from "../../components/erp";
import { errorText } from "../../api/client";
import { usePurchaseDropdowns, lotApi, LotTrackRow } from "./api";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const wt = (v: number | null) => (v == null ? "—" : v);

/** Port of v3/Purchase/Ajax/AjaxLotsTrack.php — production tracking (arrival -> deheading -> grading -> VA -> soaking -> packed). */
export default function LotTrack() {
  const dd = usePurchaseDropdowns();
  const now = new Date();
  const [psId, setPsId] = useState(""); const [month, setMonth] = useState(String(now.getMonth() + 1)); const [year, setYear] = useState(String(now.getFullYear()));
  const [q, setQ] = useState<{ Month: string; Year: string; PsId: string } | null>(null);
  const list = useQuery({ queryKey: ["purchase", "lots-track", q], enabled: !!q, queryFn: () => lotApi.track(q!) });
  const years = Array.from({ length: 6 }, (_, i) => String(now.getFullYear() - i));
  return (
    <>
      <PageHeader title="Lots Track" location="Purchase" />
      <div className="row rowFilter"><div className="col-md-12"><div className="card"><div className="card-body"><div className="row">
        <div className="col col-md-3 mb-3"><ErpSelect id="drpTrackPurchase" placeholder="Select Purchase" value={psId} onChange={setPsId} options={toOptions(dd.data?.PurchaseCenters, (r) => r.PurchaseStationID, (r) => r.StationName)} /></div>
        <div className="col col-md-3 mb-3"><ErpSelect id="drpTrackMonth" placeholder="Select Month" value={month} onChange={setMonth} options={MONTHS.map((m, i) => ({ value: String(i + 1), label: m }))} /></div>
        <div className="col col-md-3 mb-3"><ErpSelect id="drpTrackYear" placeholder="Select Year" value={year} onChange={setYear} options={years.map((y) => ({ value: y, label: y }))} /></div>
        <div className="col col-md-3 mb-3"><button type="button" className="btn btn-primary" onClick={() => setQ({ Month: month, Year: year, PsId: psId })} data-testid="btn-track-search">Search</button></div>
      </div></div></div></div></div>
      <div className="card"><div className="card-body">
        <ErpTable<LotTrackRow> rows={list.data?.Data || []} loading={list.isLoading} error={list.isError ? errorText(list.error) : list.data?.Error || null} testId="lot-track-table"
          columns={[
            { key: "PurchaseDate", title: "Date" }, { key: "LotNumber", title: "Lot Number", render: (r) => <b>{r.LotNumber}</b> },
            { key: "AbStatus", title: "AB Status", render: (r) => <span className="badge font-size-12" style={{ background: r.Colour, color: "#fff" }} data-testid={`track-status-${r.RmLotID}`}>{r.AbStatus}</span> },
            { key: "ArrivalWeight", title: "Arrival Wt", render: (r) => wt(r.ArrivalWeight) }, { key: "DhWeight", title: "Deheading Wt", render: (r) => wt(r.DhWeight) },
            { key: "GrdWeight", title: "Grading Wt", render: (r) => wt(r.GrdWeight) }, { key: "VAWeight", title: "VA Wt", render: (r) => wt(r.VAWeight) },
            { key: "SoakingWeight", title: "Soaking Wt", render: (r) => wt(r.SoakingWeight) }, { key: "PackedWeight", title: "Packed Wt", render: (r) => wt(r.PackedWeight) },
          ]} />
      </div></div>
    </>
  );
}
