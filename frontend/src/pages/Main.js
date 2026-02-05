import React, { useState } from "react";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import AppBar from "@mui/material/AppBar";
import ClusterComponent from "../components/cluster-component";

import MDAData from "../components/mds-data";
import MDAVariable from "../components/mds-variable";
import PCPPlot from "../components/pcp-plot";

const Main = () => {
  const [data, setData] = useState([]);
  const [kValue, setKValue] = useState(2);
  const changeKValue = (value) => {
    setKValue(value);
  };
  const changeData = (value) => {
    if (!value.includes("country")) {
      value.push("country");
    }
    if (!value.includes("channel_type")) {
      value.push("channel_type");
    }
    setData(value);
  };
  return (
    <div>
      <Box sx={{ flexGrow: 1 }}>
        <AppBar position="sticky" sx={{ backgroundColor: "red" }}>
          <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="h5">Youtube Data Analysis</Typography>
          </Toolbar>
        </AppBar>
      </Box>
      <div style={{ marginBottom: 80 }}>
        <ClusterComponent kValue={kValue} changeKValue={changeKValue} />
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          padding: 5
        }}
      >
        <div
          style={{
            border: "2px solid black"
          }}
        >
          <MDAData kValue={kValue} />
        </div>
        <div
          style={{
            border: "2px solid black"
          }}
        >
          <MDAVariable data={data} changeData={changeData} />
        </div>
      </div>
      <div
        style={{
          border: "2px solid black"
        }}
      >
        <PCPPlot data={data} changeData={changeData} kValue={kValue} />
      </div>
    </div>
  );
};
export default Main;
