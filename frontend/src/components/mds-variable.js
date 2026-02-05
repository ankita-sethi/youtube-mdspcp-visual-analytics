import React, { useEffect } from "react";
import { MDS_correlation_plot_chart } from "../functions/svg-func";

const MDAVariable = ({ data, changeData }) => {
  useEffect(() => {
    fetch("http://127.0.0.1:5000/MDSforCorrelation")
      .then((response) => response.json())
      .then((mdsCorrelation) => {
        const output = JSON.parse(JSON.stringify(mdsCorrelation));
        MDS_correlation_plot_chart({
          data: output.data,
          dimen: data,
          changeData: changeData
        });
      });
  }, [changeData, data]);

  return (
    <div style={{ textAlign: "center" }}>
      <h3>MDS Variable Correlation Plot</h3>
      <svg id="svg_2"></svg>
    </div>
  );
};

export default MDAVariable;
