import * as d3 from "d3";
import {
  LIGHT_RED,
  BAR_COLOR,
  LINE_COLOR,
  OPTION_COLOR
} from "../constant/colors";

export function MDSplotChart(data, kValue) {
  d3.select("#svg_1").html("");
  var padding = { top: 20, right: 20, bottom: 20, left: 20 };
  var width = 600;
  var height = 600;
  var x = [];
  var y = [];
  for (var i = 0; i < data.length; i++) {
    x.push(data[i].x);
    y.push(data[i].y);
  }

  var svg = d3
    .select("#svg_1")
    .attr("width", width + 100)
    .attr("height", height + 30)
    .attr("transform", "translate(0," + padding.top + ")");

  var xScale = d3
    .scaleLinear()
    .domain([d3.min(x) - 3, d3.max(x) + 1])
    .range([0, width - 100]);

  var yScale = d3
    .scaleLinear()
    .domain([d3.min(y) - 1, d3.max(y) + 1])
    .range([height - 100, 0]);

  var clusterNames = [
    "Cluster-1",
    "Cluster-2",
    "Cluster-3",
    "Cluster-4",
    "Cluster-5",
    "Cluster-6",
    "Cluster-7",
    "Cluster-8",
    "Cluster-9"
  ];
  var clusterColors = [
    LIGHT_RED,
    "#778899",
    "#ae7ac8",
    "#66CDAA",
    "#00CED1",
    "#1f77b4",
    "#2ca02c",
    "#8A2BE2",
    "#B8860B"
  ];
  var color = d3.scaleOrdinal(clusterColors);

  var xAxis = d3.axisBottom().scale(xScale);

  var yAxis = d3.axisLeft().scale(yScale);

  svg
    .append("g")
    .attr("class", "x axis")
    .attr("transform", "translate(50," + (height - 75) + ")")
    .call(xAxis);

  svg
    .append("g")
    .attr("class", "y axis")
    .call(yAxis)
    .attr("transform", "translate(50,25)");

  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("text-anchor", "middle")
    .attr("transform", "translate(" + 17 + "," + height / 2 + ")rotate(-90)")
    .style("font", "16px times")
    .style("font-family", "Verdana, sans-serif")
    .text("MDS 2");
  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("text-anchor", "middle")
    .attr(
      "transform",
      "translate(" + (width / 2 - 40) + "," + (height - 20) + ")"
    )
    .style("font", "16px times")
    .style("font-family", "Verdana, sans-serif")
    .text("MDS 1");

  for (let i = 0; i < kValue; i++) {
    const yPosition = 10 + i * 20; // Adjust y position based on index

    svg
      .append("circle")
      .transition()
      .duration(1000)
      .attr("cx", 460)
      .attr("cy", yPosition)
      .attr("r", 3.5)
      .style("fill", clusterColors[i]);

    svg
      .append("text")
      .transition()
      .duration(1000)
      .attr("x", 470)
      .attr("y", yPosition)
      .text(clusterNames[i])
      .style("font-size", "15px")
      .style("font-family", "Verdana, sans-serif")
      .attr("alignment-baseline", "middle");
  }

  svg
    .selectAll(".dot")
    .data(data)
    .enter()
    .append("circle")
    .transition()
    .duration(1000)
    .attr("class", "dot")
    .attr("r", 3.5)
    .attr("cx", function (d) {
      return xScale(d.x);
    })
    .attr("cy", function (d) {
      return yScale(d.y);
    })
    .style("fill", function (d) {
      return color(d.cluster);
    });
}

export function PcpChart({ dataPcp, dimensions }) {
  d3.select("#svg_3").html("");
  var color = d3.scaleOrdinal(d3.schemeCategory10);
  var margin = { top: 90, right: 80, bottom: 35, left: 80 },
    width = 1210 - margin.left - margin.right,
    height = 800 - margin.top - margin.bottom;

  var x = d3.scalePoint().range([0, width], 1),
    y = {},
    dragging = {};

  var line = d3.line(),
    axis = d3.axisLeft(),
    background,
    foreground;

  var svg = d3
    .select("#svg_3")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  x.domain(
    (dimensions = d3.keys(dataPcp[0]).filter(function (d) {
      if (d === "clusters") return false;
      if (d === "country" || d === "channel_type") {
        y[d] = d3
          .scaleBand()
          .domain(
            dataPcp.map(function (p) {
              return p[d];
            })
          )
          .rangeRound([height, 0])
          .padding(1);
      } else {
        y[d] = d3
          .scaleLinear()
          .domain(
            d3.extent(dataPcp, function (p) {
              return +p[d];
            })
          )
          .range([height, 0]);
      }
      return true;
    }))
  );

  // Add grey background lines for context.
  background = svg
    .append("g")
    .attr("class", "background")
    .selectAll("path")
    .data(dataPcp)
    .enter()
    .append("path")
    .attr("d", path);

  // Add blue foreground lines for focus.
  foreground = svg
    .append("g")
    .attr("class", "foreground")
    .selectAll("path")
    .data(dataPcp)
    .enter()
    .append("path")
    .attr("d", path)
    .attr("style", function (d) {
      return "stroke:" + color(d.clusters) + ";";
    });

  // Add a group element for each dimension.
  var g = svg
    .selectAll(".dimension")
    .data(dimensions)
    .enter()
    .append("g")
    .attr("class", "dimension")
    .attr("transform", function (d) {
      return "translate(" + x(d) + ")";
    })
    .call(
      d3
        .drag()
        .subject(function (d) {
          return { x: x(d) };
        })
        .on("start", function (d) {
          dragging[d] = x(d);
          background.attr("visibility", "hidden");
        })
        .on("drag", function (d) {
          dragging[d] = Math.min(width, Math.max(0, d3.event.x));
          foreground.attr("d", path);
          dimensions.sort(function (a, b) {
            return position(a) - position(b);
          });
          x.domain(dimensions);
          g.attr("transform", function (d) {
            return "translate(" + position(d) + ")";
          });
        })
        .on("end", function (d) {
          delete dragging[d];
          transition(d3.select(this)).attr(
            "transform",
            "translate(" + x(d) + ")"
          );
          transition(foreground).attr("d", path);
          background
            .attr("d", path)
            .transition()
            .delay(500)
            .duration(0)
            .attr("visibility", null);
        })
    );

  // Add an axis and title.
  g.append("g")
    .attr("class", "axis")
    .each(function (d) {
      d3.select(this).call(axis.scale(y[d]));
    });
  g.append("text")
    .style("text-anchor", "middle")
    .attr("x", 15)
    .attr("y", -15)
    .attr("transform", "rotate(-25)")
    .text(function (d) {
      return d;
    });

  // Add and store a brush for each axis.
  const yBrushes = {};
  g.append("g")
    .attr("class", "brush")
    .each(function (d) {
      d3.select(this).call(
        (y[d].brush = d3
          .brushY()
          .extent([
            [-10, 0],
            [10, height]
          ])
          .on("start", brushstart)
          .on("brush", brush))
      );
    });

  function brush() {
    var actives = [];
    //filter brushed extents
    svg
      .selectAll(".brush")
      .filter(function (d) {
        return d3.brushSelection(this);
      })
      .each(function (d) {
        actives.push({
          dimension: d,
          extent: d3.brushSelection(this)
        });
      });
    //set un-brushed foreground line disappear
    foreground.classed("fade", function (d, i) {
      return !actives.every(function (active) {
        var dim = active.dimension;
        return (
          active.extent[0] <= y[dim](d[dim]) &&
          y[dim](d[dim]) <= active.extent[1]
        );
      });
    });
  }
  function position(d) {
    var v = dragging[d];
    return v == null ? x(d) : v;
  }

  function transition(g) {
    return g.transition().duration(500);
  }

  // Returns the path for a given data point.
  function path(d) {
    return line(
      dimensions.map(function (p) {
        return [position(p), y[p](d[p])];
      })
    );
  }

  function brushstart() {
    d3.event.sourceEvent.stopPropagation();
  }
}

export function MDS_correlation_plot_chart({ data, dimen, changeData }) {
  d3.select("#svg_2").html("");
  var padding = { top: 20, right: 20, bottom: 20, left: 20 };
  var width = 600;
  var height = 600;
  var x = [];
  var y = [];
  for (var i = 0; i < data.length; i++) {
    x.push(data[i].x);
    y.push(data[i].y);
  }

  var svg = d3
    .select("#svg_2")
    .attr("width", width + 100)
    .attr("height", height + 30)
    .attr("transform", "translate(0," + padding.top + ")");

  var xScale = d3
    .scaleLinear()
    .domain([d3.min(x) - 1, d3.max(x) + 1])
    .range([0, width - 100]);

  var yScale = d3
    .scaleLinear()
    .domain([d3.min(y) - 1, d3.max(y) + 1])
    .range([height - 100, 0]);

  var xAxis = d3.axisBottom().scale(xScale);

  var yAxis = d3.axisLeft().scale(yScale);

  svg
    .append("g")
    .attr("class", "x axis")
    .attr("transform", "translate(50," + (height - 75) + ")")
    .call(xAxis);

  svg
    .append("g")
    .attr("class", "y axis")
    .call(yAxis)
    .attr("transform", "translate(50,25)");

  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("text-anchor", "middle")
    .attr("transform", "translate(" + 17 + "," + height / 2 + ")rotate(-90)")
    .style("font", "16px times")
    .style("font-family", "Verdana, sans-serif")
    .text("MDS 2");
  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("text-anchor", "middle")
    .attr(
      "transform",
      "translate(" + (width / 2 - 40) + "," + (height - 20) + ")"
    )
    .style("font", "16px times")
    .style("font-family", "Verdana, sans-serif")
    .text("MDS 1");

  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("x", 460)
    .attr("y", 10)
    .text("0- subscribers")
    .style("fill", "black")
    .style("font-size", "13px")
    .style("font-family", "Verdana, sans-serif")
    .attr("alignment-baseline", "middle");
  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("x", 460)
    .attr("y", 30)
    .text("1- video views")
    .style("font-size", "13px")
    .style("font-family", "Verdana, sans-serif")
    .attr("alignment-baseline", "middle")
    .style("fill", "black");
  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("x", 460)
    .attr("y", 50)
    .text("2- uploads")
    .style("font-size", "13px")
    .style("font-family", "Verdana, sans-serif")
    .attr("alignment-baseline", "middle")
    .style("fill", "black");
  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("x", 460)
    .attr("y", 70)
    .text("3- video_views_for_the_last_30_days")
    .style("font-size", "13px")
    .style("font-family", "Verdana, sans-serif")
    .attr("alignment-baseline", "middle")
    .style("fill", "black");
  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("x", 460)
    .attr("y", 90)
    .text("4- lowest_yearly_earnings")
    .style("font-size", "13px")
    .style("font-family", "Verdana, sans-serif")
    .attr("alignment-baseline", "middle")
    .style("fill", "black");
  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("x", 460)
    .attr("y", 110)
    .text("5- highest_yearly_earnings")
    .style("font-size", "13px")
    .style("font-family", "Verdana, sans-serif")
    .attr("alignment-baseline", "middle")
    .style("fill", "black");
  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("x", 460)
    .attr("y", 130)
    .text("6- subscribers_for_last_30_days")
    .style("font-size", "13px")
    .style("font-family", "Verdana, sans-serif")
    .attr("alignment-baseline", "middle")
    .style("fill", "black");
  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("x", 460)
    .attr("y", 150)
    .text("7- created_year")
    .style("font-size", "13px")
    .style("font-family", "Verdana, sans-serif")
    .attr("alignment-baseline", "middle")
    .style("fill", "black");

  svg
    .selectAll("circle")
    .data(data)
    .enter()
    .append("circle")
    .attr("r", 8)
    .attr("id", function (d) {
      return "id" + d.Attr;
    })
    .attr("cx", function (d) {
      return xScale(d.x);
    })
    .attr("cy", function (d) {
      return yScale(d.y);
    })
    .style("fill", function (d, i) {
      if (dimen.includes(d.Attr)) {
        return "gray";
      }
      return BAR_COLOR;
    })
    .on("click", function (event, d) {
      const data1 = d;

      if (!dimen.includes(data[data1]?.Attr)) {
        changeData([...dimen, data[data1]?.Attr]);
      } else {
        const updatedDimen = dimen.filter((item) => item !== data[data1]?.Attr);
        changeData(updatedDimen);
        d3.select(this).style("fill", "#2CA02C"); // 'this' refers to the clicked circle
      }
    });

  for (var i = 0; i < data.length; i++) {
    svg
      .append("g")
      .append("text")
      .transition()
      .duration(1000)
      .attr(
        "transform",
        "translate(" +
          (xScale(data[i]["x"]) + 12) +
          "," +
          (yScale(data[i]["y"]) + 3) +
          ")"
      )
      .text(i);
  }
}

export function biplot_svg_func(data, data2, kValue) {
  d3.select("#svg_id3").html("");
  var padding = { top: 60, right: 60, bottom: 1, left: 60 };
  var width = 1000;
  var height = 800;
  var x = [];
  var y = [];
  for (var i = 0; i < data.length; i++) {
    x.push(data[i].x);
    y.push(data[i].y);
  }

  var svg = d3
    .select("#svg_id3")
    .attr("width", width + 100)
    .attr("height", height + 100)
    .attr("transform", "translate(30," + padding.top + ")");

  var xScale = d3
    .scaleLinear()
    .domain([-9, 9])
    .range([0, width - 100]);

  var yScale = d3
    .scaleLinear()
    .domain([-5, 13])
    .range([height - 100, 0]);

  var xAxis = d3.axisBottom().scale(xScale);

  var yAxis = d3.axisLeft().scale(yScale);

  var newClusterNames = [
    "Cluster-1",
    "Cluster-2",
    "Cluster-3",
    "Cluster-4",
    "Cluster-5",
    "Cluster-6",
    "Cluster-7",
    "Cluster-8",
    "Cluster-9"
  ];
  var newClusterColors = [
    "#ff6666",
    "#66ccff",
    "#99ff99",
    "#ffcc99",
    "#cc99ff",
    "#ff9966",
    "#99ccff",
    "#ffccff",
    "#66ff99"
  ];
  var color = d3.scaleOrdinal(newClusterColors);

  svg
    .append("g")
    .transition()
    .duration(1000)
    .attr("class", "x axis")
    .attr("transform", "translate(50," + (height - 75) + ")")
    .call(xAxis);

  svg
    .append("line")
    .style("stroke", "black")
    .attr("x1", "50")
    .attr("y1", "530")
    .attr("x2", "1200")
    .attr("y2", "530");

  svg
    .append("g")
    .transition()
    .duration(1000)
    .attr("class", "y axis")
    .call(yAxis)
    .attr("transform", "translate(50,25)");

  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("text-anchor", "middle")
    .attr("transform", "translate(" + 70 + "," + height / 2 + ")rotate(-90)")
    .style("font", "16px times")
    .style("font-family", "Verdana, sans-serif")
    .text("Principal Component 2");
  svg
    .append("text")
    .transition()
    .duration(1000)
    .attr("text-anchor", "middle")
    .attr(
      "transform",
      "translate(" + (width / 2 - 10) + "," + (height - 80) + ")"
    )
    .style("font", "16px times")
    .style("font-family", "Verdana, sans-serif")
    .text("Principal Component 1");
  for (let i = 0; i < kValue; i++) {
    const yPosition = 40 + i * 20; // Adjust y position based on index

    svg
      .append("circle")
      .transition()
      .duration(1000)
      .attr("cx", 960)
      .attr("cy", yPosition)
      .attr("r", 3.5)
      .style("fill", newClusterColors[i]);

    svg
      .append("text")
      .transition()
      .duration(1000)
      .attr("x", 970)
      .attr("y", yPosition)
      .text(newClusterNames[i])
      .style("font-size", "15px")
      .style("font-family", "Verdana, sans-serif")
      .attr("alignment-baseline", "middle");
  }
  svg
    .selectAll(".dot")
    .data(data)
    .enter()
    .append("circle")
    .transition()
    .duration(1000)
    .attr("class", "dot")
    .attr("r", 3.5)
    .attr("cx", function (d) {
      return xScale(d.x);
    })
    .attr("cy", function (d) {
      return yScale(d.y);
    })
    .style("fill", function (d) {
      return color(d.cluster);
    });

  var xScale = d3
    .scaleLinear()
    .domain([-1, +1])
    .range([0, width - 100]);

  var yScale = d3
    .scaleLinear()
    .domain([-0.5, +1.3])
    .range([height - 100, 0]);

  var color = d3.scaleOrdinal(d3.schemeCategory10);

  var xAxis = d3.axisTop().scale(xScale);

  var yAxis = d3.axisRight().scale(yScale);

  svg
    .append("g")
    .transition()
    .duration(1000)
    .attr("class", "x axis")
    .attr("transform", "translate(50,25)")
    .call(xAxis);

  svg
    .append("line")
    .style("stroke", "black")
    .attr("x1", "500")
    .attr("y1", "25")
    .attr("x2", "500")
    .attr("y2", "700");

  svg
    .append("g")
    .transition()
    .duration(1000)
    .attr("class", "y axis")
    .call(yAxis)
    .attr("transform", "translate(1350,25)");

  for (var i = 0; i < data2.length; i++) {
    svg
      .append("line")
      .style("stroke", "red")
      .style("stroke-width", 2)
      .attr("x1", xScale(0) + 50)
      .attr("y1", yScale(0) + 22)
      .attr("x2", xScale(data2[i]["PC1"]))
      .attr("y2", yScale(data2[i]["PC2"]));
    svg
      .append("text")
      .transition()
      .duration(1000)
      .attr("text-anchor", "middle")
      .attr(
        "transform",
        "translate(" +
          xScale(data2[i]["PC1"]) +
          "," +
          yScale(data2[i]["PC2"]) +
          ")"
      )
      .style("font", "16px times")
      .text(data2[i]["Attr"]);
  }
}

export function elbow_svg_func(data, kValue, changeKValue) {
  d3.select("#svg_id4").html("");
  var x_axis = [],
    y_axis = [];
  for (let i = 0; i < data.length; i++) {
    x_axis.push(data[i].x);
    y_axis.push(data[i].y);
  }

  var padding = { top: 80, right: 50, bottom: 0, left: 50 };
  var width = 800;
  var height = 400;
  var maximumH = 400;

  var svg = d3
    .select("#svg_id4")
    .attr("width", width)
    .attr("height", height)
    .attr("transform", "translate(" + padding.left + "," + padding.top + ")");

  var paddingXScale = width - padding.left - padding.right;
  var paddingYScale = maximumH - padding.top - padding.bottom;
  var xscale = d3.scaleBand().rangeRound([0, paddingXScale]);
  var yscale = d3.scaleLinear().range([paddingYScale, 0]);

  xscale.domain(x_axis);
  yscale.domain([0, d3.max(y_axis)]);

  var xaxis = d3.axisBottom().scale(xscale);
  svg
    .append("g")
    .transition()
    .duration(1000)
    .attr("class", "axis")
    .attr("transform", "translate(50," + paddingYScale + ")")
    .call(xaxis);
  var yaxis = d3.axisLeft().scale(yscale);
  svg
    .append("g")
    .transition()
    .duration(1000)
    .attr("class", "axis")
    .attr("transform", "translate(50,0)")
    .call(yaxis);

  svg
    .append("text")
    .attr("text-anchor", "middle")
    .attr(
      "transform",
      "translate(" + 12 + "," + (height / 2 - 80) + ")rotate(-90)"
    )
    .style("font", "16px times")
    .style("font-family", "Verdana, sans-serif")
    .text("Eigen Values");
  svg
    .append("text")
    .attr("text-anchor", "middle")
    .attr("transform", "translate(" + width / 2 + "," + (maximumH - 45) + ")")
    .style("font", "16px times")
    .style("font-family", "Verdana, sans-serif")
    .text("Number of Clusters");

  var cum = 0;
  var valueline = d3
    .line()
    .x(function (d) {
      return xscale(d.x) + 75;
    })
    .y(function (d) {
      return yscale(d.y);
    });

  svg
    .append("path")
    .attr("fill", "none")
    .attr("stroke", "black")
    .attr("stroke-width", 2.5)
    .attr("d", valueline(data));
  svg
    .append("line")
    .style("stroke", "black")
    .attr("x2", 51)
    .attr("y2", 205)
    .attr("x1", 940)
    .attr("y1", 205);

  svg
    .append("line")
    .style("stroke", "black")
    .attr("x1", 165)
    .attr("y1", 5)
    .attr("x2", 165)
    .attr("y2", 621);
  cum = 0;
  svg
    .selectAll(".dot")
    .data(data)
    .enter()
    .append("circle")
    .attr("class", "dot")
    .style("cursor", "pointer")
    .attr("cx", function (d) {
      return xscale(d.x) + 94;
    })
    .attr("id", function (d) {
      return "id" + d.x;
    })
    .attr("cy", function (d) {
      cum = cum + d.y;
      return yscale(d.y);
    })
    .attr("r", 15)
    .attr("transform", "translate(-20,0)")
    .attr("fill", function (d, i) {
      if (kValue - 1 === i) {
        return LIGHT_RED;
      }
      return BAR_COLOR;
    })
    .on("mouseover", function (d) {
      svg
        .append("text")
        .text(Math.round(d.y * 100000) / 100000)
        .attr("id", "text_number_elbow2")
        .attr("x", xscale(d.x) + 83)
        .attr("y", yscale(d.y) - 90)
        .attr("dy", 70)
        .attr("text-anchor", "middle")
        .attr("fill", BAR_COLOR)
        .style("font", "18px times");
    })
    .on("click", function (d) {
      changeKValue(d.x);
    })
    .on("mouseout", function () {
      d3.select("#text_number_elbow2").remove();
    });
}

function calculations(a, b) {
  var c = [],
    n = a.length,
    m = b.length,
    i,
    j;
  for (i = -1; ++i < n; )
    for (j = -1; ++j < m; ) c.push({ x: a[i], i: i, y: b[j], j: j });
  return c;
}

export function scatterplot_svg_func(data, columns, idi) {
  d3.select("#svg_id2").html("");
  var columnsDomain = {};
  if (typeof columns === "undefined") {
    columns = [];
  }
  columns.forEach(function (feature) {
    columnsDomain[feature] = d3.extent(data, function (d) {
      return d[feature];
    });
  });

  const size = 250;
  const padding = 10;
  var xScale = d3.scaleLinear().range([padding / 2, size - padding / 2]);
  var yScale = d3.scaleLinear().range([size - padding / 2, padding / 2]);

  var xAxis = d3
    .axisBottom()
    .scale(xScale)
    .ticks(6)
    .tickSize(size * 4);
  var yAxis = d3
    .axisLeft()
    .scale(yScale)
    .ticks(6)
    .tickSize(-size * 4);

  var colors = ["#FF7F0E", "#2CA02C", "steelblue", "violet"];
  var color = d3.scaleOrdinal(colors);

  var svg = d3
    .select("#svg_id2")
    .attr("width", size * 4 + padding + 130)
    .attr("height", size * 4 + padding + 30)
    .attr("transform", "translate(90," + padding + ")");

  svg
    .selectAll(".x.axis")
    .data(columns)
    .enter()
    .append("g")
    .transition()
    .duration(1000)
    .attr("class", "x axis1")
    .attr("transform", function (d, i) {
      return "translate(" + ((4 - i - 1) * size + 40) + ",0)";
    })
    .each(function (d) {
      xScale.domain(columnsDomain[d]);
      d3.select(this).call(xAxis);
    });

  svg
    .selectAll(".y.axis")
    .data(columns)
    .enter()
    .append("g")
    .transition()
    .duration(1000)
    .attr("class", "y axis1")
    .attr("transform", function (d, i) {
      return "translate(40," + i * size + ")";
    })
    .each(function (d) {
      yScale.domain(columnsDomain[d]);
      d3.select(this).call(yAxis);
    });

  svg
    .append("circle")
    .attr("cx", 968)
    .attr("cy", 39)
    .attr("r", 3.5)
    .style("fill", "#FF7F0E");
  svg
    .append("circle")
    .attr("cx", 968)
    .attr("cy", 59)
    .attr("r", 3.5)
    .style("fill", "#2CA02C");
  svg
    .append("circle")
    .attr("cx", 968)
    .attr("cy", 79)
    .attr("r", 3.5)
    .style("fill", "steelblue");
  svg
    .append("circle")
    .attr("cx", 968)
    .attr("cy", 99)
    .attr("r", 3.5)
    .style("fill", "violet");
  svg
    .append("text")
    .attr("x", 975)
    .attr("y", 40)
    .text("Cluster-1")
    .style("font-size", "15px")
    .style("font-family", "Verdana, sans-serif")
    .attr("alignment-baseline", "middle");
  svg
    .append("text")
    .attr("x", 975)
    .attr("y", 60)
    .text("Cluster-2")
    .style("font-size", "15px")
    .style("font-family", "Verdana, sans-serif")
    .attr("alignment-baseline", "middle");
  svg
    .append("text")
    .attr("x", 975)
    .attr("y", 80)
    .text("Cluster-3")
    .style("font-size", "15px")
    .style("font-family", "Verdana, sans-serif")
    .attr("alignment-baseline", "middle");
  svg
    .append("text")
    .attr("x", 975)
    .attr("y", 100)
    .text("Cluster-4")
    .style("font-size", "15px")
    .style("font-family", "Verdana, sans-serif")
    .attr("alignment-baseline", "middle");

  var cell = svg
    .selectAll(".cell")
    .data(calculations(columns, columns))
    .enter()
    .append("g")
    .attr("class", "cell")
    .attr("transform", function (d) {
      return (
        "translate(" + ((4 - d.i - 1) * size + 40) + "," + d.j * size + ")"
      );
    })
    .each(draw);

  cell
    .filter(function (d) {
      return d.i === d.j;
    })
    .append("text")
    .transition()
    .duration(1000)
    .attr("x", padding + 40)
    .attr("y", padding)
    .style("font", "15px times")
    .style("font-family", "Verdana, sans-serif")
    .style("font-weight", "bold")
    .attr("dy", ".71em")
    .attr("transform", "translate(" + 0 + "," + 190 + ")rotate(-45)")
    .text(function (d) {
      return d.x;
    });

  function draw(p) {
    var cell = d3.select(this);

    xScale.domain(columnsDomain[p.x]);
    yScale.domain(columnsDomain[p.y]);

    cell
      .append("rect")
      .attr("class", "frame")
      .attr("fill", "none")
      .attr("x", padding / 2)
      .attr("y", padding / 2)
      .attr("width", size - padding)
      .attr("height", size - padding);

    cell
      .selectAll("circle")
      .data(data)
      .enter()
      .append("circle")
      .attr("cx", function (d) {
        return xScale(d[p.x]);
      })
      .attr("cy", function (d) {
        return yScale(d[p.y]);
      })
      .attr("r", 4)
      .style("fill", function (d) {
        return color(d.clusters);
      });
  }
}

export function scree_svg_func(data, cumData, idi, changeIdiValue) {
  d3.select("#svg_id").html("");
  var x_axis = [],
    y_axis = [];
  var tempcum = 0;
  for (let i = 0; i < data.length; i++) {
    tempcum = tempcum + cumData[i].y;
    cumData[i].y = tempcum;
    x_axis.push(data[i].x);
    y_axis.push(data[i].y);
  }
  var padding = { top: 30, right: 30, bottom: 30, left: 50 };
  var width = 1000;
  var height = 500;
  var maximumH = 500;
  var svg = d3
    .select("#svg_id")
    .attr("width", width)
    .attr("height", height)
    .attr("transform", "translate(" + padding.left + "," + padding.top + ")");

  var paddingXScale = width - padding.left - padding.right;
  var paddingYScale = maximumH - padding.top - padding.bottom;
  var xscale = d3.scaleBand().rangeRound([0, paddingXScale]);
  var yscale = d3.scaleLinear().range([paddingYScale, 0]);

  xscale.domain(x_axis);
  yscale.domain([0, 1.1]);

  var xaxis = d3.axisBottom().scale(xscale);
  svg
    .append("g")
    .attr("class", "axis")
    .transition()
    .duration(1000)
    .attr("transform", "translate(50," + paddingYScale + ")")
    .style("font", "16px times")
    .call(xaxis);
  var yaxis = d3.axisLeft().scale(yscale);
  svg
    .append("g")
    .attr("class", "axis")
    .transition()
    .duration(1000)
    .attr("transform", "translate(50,0)")
    .style("font", "16px times")
    .call(yaxis);

  svg
    .append("text")
    .attr("text-anchor", "middle")
    .attr(
      "transform",
      "translate(" + 11 + "," + (maximumH - 80) / 2 + ")rotate(-90)"
    )
    .style("font-size", "17px")
    // .style("fill", "#FCFAF9")
    .text("Explained Variance Ratio");
  svg
    .append("text")
    .attr("text-anchor", "middle")
    .attr("transform", "translate(" + width / 2 + "," + (maximumH - 20) + ")")
    .style("font-size", "17px")
    // .style("fill", "#FCFAF9")
    .text("Principal Component");

  svg
    .selectAll(".rect")
    .data(y_axis)
    .enter()
    .append("rect")
    .attr("class", "bar")
    .attr("x", function (a, b) {
      return xscale(x_axis[b]) + 50;
    })
    .attr("y", function (a) {
      return yscale(a);
    })
    .attr("width", xscale.bandwidth() - 10)
    .attr("height", function (a) {
      return paddingYScale - yscale(a);
    })
    .attr("id", function (a, b) {
      return "idr" + (b + 1);
    })
    .attr("fill", BAR_COLOR)
    .on("mouseover", function (a, b) {
      d3.select(this).attr("fill", LIGHT_RED);
      console.log(a, b);
      svg
        .append("text")
        .text(Math.round(b * 100000) / 100000)
        .attr("id", "text_number")
        .attr("x", 63)
        .attr("y", yscale(b) - 90)
        .attr("dy", 70)
        .attr("text-anchor", "middle")
        .attr("fill", OPTION_COLOR)
        .style("font", "18px times");
    })
    .on("mouseout", function (a) {
      d3.select(this).attr("fill", BAR_COLOR);
      d3.select("#text_number").remove();
    });

  var cum = 0;
  var valueline = d3
    .line()
    .x(function (d) {
      return xscale(d.x) + 83;
    })
    .y(function (d) {
      cum = cum + d.y;
      return yscale(cum);
    });

  svg
    .append("path")
    .attr("fill", "none")
    .attr("stroke", LINE_COLOR)
    .attr("stroke-width", 3.5)
    .attr("d", valueline(data));

  cum = 0;
  svg
    .selectAll(".dot")
    .data(cumData)
    .enter()
    .append("circle")
    .attr("class", "dot")
    .style("cursor", "pointer")
    .attr("cx", function (d) {
      return xscale(d.x) + 80;
    })
    .attr("id", function (d) {
      return "id" + d.x;
    })
    .attr("cy", function (d) {
      cum = cum + d.y;
      return yscale(d.y);
    })
    .attr("r", 5)
    .attr("transform", "translate(0,0)")
    .attr("fill", OPTION_COLOR)
    .on("mouseover", function (a, b) {
      var countCircle = 1;
      while (countCircle <= b.x) {
        d3.select("#id" + countCircle).attr("fill", LIGHT_RED);
        d3.select("#idr" + countCircle).attr("fill", LIGHT_RED);
        countCircle++;
      }

      svg
        .append("text")
        .text(Math.round(b.y * 100000) / 100000)
        .attr("id", "text_number2")
        .attr("x", xscale(b.x) + 83)
        .attr("y", yscale(b.y) - 90)
        .attr("dy", 70)
        .attr("text-anchor", "middle")
        .attr("fill", OPTION_COLOR)
        .style("font", "18px times");
    })
    .on("click", function (a, b) {
      // Add your onclick event logic here
      changeIdiValue(b.x);
    })
    .on("mouseout", function (a) {
      var countCircle = 1;
      while (countCircle <= 19) {
        d3.select("#id" + countCircle).attr("fill", OPTION_COLOR);
        d3.select("#idr" + countCircle).attr("fill", BAR_COLOR);
        countCircle++;
      }
      d3.select("#text_number2").remove();
    });
}
