import React, { useEffect } from "react";
import { MDSplotChart } from "../functions/svg-func";

const MDAData = ({ kValue }) => {
  useEffect(() => {
    fetch("http://127.0.0.1:5000/MDSforData", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        kValue: kValue
      })
    })
      .then((response) => response.json())
      .then((mdaData) => {
        const output = JSON.parse(JSON.stringify(mdaData));
        MDSplotChart(output.data, kValue);
      });
  }, [kValue]);

  return (
    <div style={{ textAlign: "center" }}>
      <h3>MDS Plot</h3>
      <svg id="svg_1"></svg>
    </div>
  );
};

export default MDAData;
