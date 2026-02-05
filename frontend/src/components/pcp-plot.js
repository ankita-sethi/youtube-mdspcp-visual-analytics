import React, { useEffect, useMemo } from "react";
import { PcpChart } from "../functions/svg-func";

const PCPPlot = ({ data, changeData, kValue }) => {
  const defaultData = useMemo(
    () => [
      "country",
      "channel_type",
      "subscribers",
      "video views",
      "uploads",
      "video_views_for_the_last_30_days",
      "lowest_yearly_earnings",
      "highest_yearly_earnings",
      "subscribers_for_last_30_days",
      "created_year"
    ],
    []
  );
  useEffect(() => {
    fetch("http://127.0.0.1:5000/PcpData", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        post: data.length > 0 ? data : defaultData,
        kValue: kValue
      })
    })
      .then((response) => response.json())
      .then((pcaData) => {
        const output = JSON.parse(JSON.stringify(pcaData));
        PcpChart({ dataPcp: output.data, dimensions: data });
      });
  }, [data, defaultData, kValue]);

  return (
    <div style={{ textAlign: "center" }}>
      <h3>PCP Plot</h3>
      <svg id="svg_3"></svg>
    </div>
  );
};

export default PCPPlot;
