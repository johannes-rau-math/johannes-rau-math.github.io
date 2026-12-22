// warning: gluing (and hence the computation of number of ovals) onyl works
// for RP^2

// TODO
// * Save-Button
// * List of saved signs
// * Last-Button
// * Output Viro-polynomial (human-readable, Sage, Mathlab)



// The following code is a modification of a script of Christopher O'Neill:
// https://www.math.ucdavis.edu/~coneill/viro/triangulations/triangulations.html



function findAdjacentEdgeVertex(graph,vertex) {
	// if adjacent edge exists, return edgeindex and next vertex
	for (var i = 0; i < graph.length; i++) {
		if (vertex === graph[i][0]) {
			return [i, graph[i][1]];
			break;
		} else if (vertex === graph[i][1]) {
			return [i, graph[i][0]];
			break;			
		}
	}
	
	// if no adjacent edge exists, return -1
	return [-1, vertex];
}

// tries to extend path in graph. If maximal, returns false.
function extendPath(graph,path) {
	var edgeAdded = false;
	// try at the end
	var next = findAdjacentEdgeVertex(graph,path[path.length-1]);
	if (next[0] != -1) {
		graph.splice(next[0], 1);
		// add new edge, taking care of orientation
		path.push(next[1]);
		edgeAdded = true;
	}
	
	next = findAdjacentEdgeVertex(graph,path[0]);
	if (next[0] != -1) {
		graph.splice(next[0], 1);
		// add new edge, taking care of orientation
		path.splice(0,0,next[1]);
		edgeAdded = true;
	}
	return edgeAdded;
}


// takes graph and returns a list of paths which are the connected components
function connectedComponents(graph) {
	var copyGraph = [];
	for (var i = 0; i < graph.length; i++) {
		copyGraph.push([graph[i][0], graph[i][1]]);
	}
	var componentsList = [];

	while (copyGraph.length > 0) {
		// start at last edge
		var component = copyGraph.pop();
	
		// extend component till it is maximal
		while (extendPath(copyGraph,component)) {}
		componentsList.push(component);
	}
	return componentsList;
}




function findIndexInVertexList(x,y,vertexList) {
	var index = -1;
	for (var i=0; i<vertexList.length; i++) {
		if (x === vertexList[i].x && y === vertexList[i].y) {
			return i;
			break;
		}
	}
}





function affineComponentsToProjComponents(vertexList,componentList,degree) {
	var endpointList = [];
	var projComponentList = [];
	var gluingVerticesList = [];
	
	// move closed components to projComponentList and turn open components into edges
	for (var i=0; i<componentList.length; i++) {
		var endpoints = [componentList[i][0], componentList[i][componentList[i].length-1]];
		if (endpoints[0] === endpoints[1]) {
			projComponentList.push(endpoints);
		} else {
			endpointList.push([endpoints[0], endpoints[1]]);
			gluingVerticesList.push(endpoints[0], endpoints[1]);
		}
	}
	
	// add edges for gluing
	while (gluingVerticesList.length > 0) {
		var index0 = gluingVerticesList.pop();
		var index1 = findIndexInVertexList(-vertexList[index0].x,-vertexList[index0].y,vertexList);
		endpointList.push([index0,index1]);
		var delindex = gluingVerticesList.indexOf(index1);
		gluingVerticesList.splice(delindex,1);
	}
		
	while (endpointList.length > 0) {
		// start at last edge
		var component = endpointList.pop();
		
		// extend component till it is maximal
		while (extendPath(endpointList,component)) {}
		projComponentList.push(component);
	}
	return projComponentList;
}





function addVertexToList (list,vertex) {
	// if vertex is already there, just return its index
	for (var i = 0; i < list.length; i++) {
		if (list[i].x == vertex.x && list[i].y == vertex.y) {
			return i;
			break;
		}
	}
	
	// if vertex is new, add it and reurn its index
	return list.push(vertex)-1;
}


function convertTriangleListToTriangulation(triangleList) {
	var vertexList = [];
	var triangleIndexList = [];
	for (var i = 0; i < TriangleList.length; i++) {
		var newTriangle = [addVertexToList(vertexList,triangleList[i][0]),addVertexToList(vertexList,triangleList[i][1]),addVertexToList(vertexList,triangleList[i][2])];
		triangleIndexList.push(newtriangle);		
	}
	return [vertexList,triangleIndexList];
}





function getEdgeFromSignedTriangle(p0,p1,p2,sign0,sign1,sign2) {
	var edge = [];
	
	if (sign0 != sign1) {
		edge.push(midpoint(p0,p1));
	}
	if (sign1 != sign2) {
		edge.push(midpoint(p1,p2));
	}
	if (sign0 != sign2) {
		edge.push(midpoint(p0,p2));
	}
	return edge;
}




function reflectAtX(point,sign) {
	point.y *= -1;
	return Math.pow(-1, point.y);
}

function reflectAtY(point,sign) {
	point.x *= -1;
	return Math.pow(-1, point.x);
}



function convertTriangleListToPatchworkGraph(triangleList,signGrid) {
	var vertexList = [];
	var edgeList = [];
	for (var i = 0; i < triangleList.length; i++) {
		// first quadrant
		var p0 = {"x":triangleList[i][0].x, "y":triangleList[i][0].y};
		var p1 = {"x":triangleList[i][1].x, "y":triangleList[i][1].y};
		var p2 = {"x":triangleList[i][2].x, "y":triangleList[i][2].y};
		
		var sign0 = signGrid[p0.x][p0.y];
		var sign1 = signGrid[p1.x][p1.y];
		var sign2 = signGrid[p2.x][p2.y];
		
		var edge = getEdgeFromSignedTriangle(p0,p1,p2,sign0,sign1,sign2);
		if (edge.length != 0) {
			edgeList.push([addVertexToList(vertexList,edge[0]),addVertexToList(vertexList,edge[1])]);
		}
		

		// second quadrant
		sign0 *= reflectAtX(p0,sign0);
		sign1 *= reflectAtX(p1,sign1);
		sign2 *= reflectAtX(p2,sign2);
		
		var edge = getEdgeFromSignedTriangle(p0,p1,p2,sign0,sign1,sign2);
		if (edge.length != 0) {
			edgeList.push([addVertexToList(vertexList,edge[0]),addVertexToList(vertexList,edge[1])]);
		}

		
		// third quadrant
		sign0 *= reflectAtY(p0,sign0);
		sign1 *= reflectAtY(p1,sign1);
		sign2 *= reflectAtY(p2,sign2);
		
		var edge = getEdgeFromSignedTriangle(p0,p1,p2,sign0,sign1,sign2);
		if (edge.length != 0) {
			edgeList.push([addVertexToList(vertexList,edge[0]),addVertexToList(vertexList,edge[1])]);
		}

		
		// fourth quadrant
		sign0 *= reflectAtX(p0,sign0);
		sign1 *= reflectAtX(p1,sign1);
		sign2 *= reflectAtX(p2,sign2);
		
		var edge = getEdgeFromSignedTriangle(p0,p1,p2,sign0,sign1,sign2);
		if (edge.length != 0) {
			edgeList.push([addVertexToList(vertexList,edge[0]),addVertexToList(vertexList,edge[1])]);
		}
	}
	return [vertexList,edgeList];
}


// Drawing functions...


function updateCanvas() {
	var context = canvas.getContext('2d');
	
	context.clearRect(0,0,width,height);
	drawAxes();
	drawTriangles();
	
	if (removeTriangle == -1) {
		drawBuildTriangle();
	}
	else {
		drawDeleteTriangle();
	}
}

function updatePatchwork() {
	var context = patchwork.getContext('2d');
	context.clearRect(0,0,pwwidth,pwheight);
	
	var integerTriangleList = transform(triangleList);
	var pwGraph = convertTriangleListToPatchworkGraph(integerTriangleList,signGrid);

	var affineComponents = connectedComponents(pwGraph[1]);
	outputArea.innerHTML = "<p>Anzahl der affinen Komponenten: "+affineComponents.length+"</p>";
	
	if (projcurve) {
		drawBoundary(context,'#ffddbb');
		var projComponents = affineComponentsToProjComponents(pwGraph[0], affineComponents, xcoord/2);
		outputArea.innerHTML += "<p>Anzahl der projektiven Komponenten: "+projComponents.length+"</p>";
	}

	var xcoord = 0;
	var ycoord = 0;
	for (var i = 0; i < pwGraph[0].length; i++) {
		if (pwGraph[0][i].x > xcoord) {xcoord = pwGraph[0][i].x}
		if (pwGraph[0][i].y > ycoord) {ycoord = pwGraph[0][i].y}
	}
	xcoord += 1;
	ycoord += 1;	
	drawGraph(pwGraph,context,xcoord,ycoord);
	return projComponents.length;
}



function transform(triangleList) {
	var integerTriangleList = [];
	for (var i = 0; i < triangleList.length; i++) {
		var p0 = getGridLocation(triangleList[i][0]);
		var p1 = getGridLocation(triangleList[i][1]);
		var p2 = getGridLocation(triangleList[i][2]);
		integerTriangleList.push([p0,p1,p2]);
	}
	return integerTriangleList;
}





function drawGraph(graph,canvas,xcoord,ycoord) {
	for (var i = 0; i < graph[1].length; i++) {
		p0 = pwgetPixelLocation(graph[0][graph[1][i][0]],pwwidth,pwheight,xcoord,ycoord);
		p1 = pwgetPixelLocation(graph[0][graph[1][i][1]],pwwidth,pwheight,xcoord,ycoord);
		pwdrawEdge(canvas,p0,p1,'#ff0000');
	}
}



	
function pwdrawVertex(context, center, color) {	
	context.fillStyle = color;
	
	context.beginPath();
	context.arc(center.x, center.y, 2, 0, 2*Math.PI);
	context.fill();
}

function pwdrawEdge(context, p1, p2, edgeColor) {	
	context.lineWidth = 4;
	context.strokeStyle = edgeColor;

	context.beginPath();
	context.lineCap="round";
	context.moveTo(p1.x, p1.y);
	context.lineTo(p2.x, p2.y);
	context.stroke();
}

function drawBoundary(context,color) {	
	context.lineWidth = 4;
	context.strokeStyle = color;
	context.fillStyle = color;

	var p1 = pwgetPixelLocation({"x":0,"y":1}, pwwidth,pwheight,1,1);
	var p2 = pwgetPixelLocation({"x":1,"y":0}, pwwidth,pwheight,1,1);
	var p3 = pwgetPixelLocation({"x":0,"y":-1}, pwwidth,pwheight,1,1);
	var p4 = pwgetPixelLocation({"x":-1,"y":0}, pwwidth,pwheight,1,1);

	context.beginPath();
	context.lineCap="round";
	context.moveTo(p1.x, p1.y);
	context.lineTo(p2.x, p2.y);
	context.lineTo(p3.x, p3.y);
	context.lineTo(p4.x, p4.y);
	context.lineTo(p1.x, p1.y);
	context.fill();
}




function pwgetPixelLocation(gridPos,width,height,xmax,ymax) {
	return {
		x: Math.round(gridPos.x*(width - 2*startx)/(2*xmax) + width/2),
		y: Math.round((-gridPos.y)*(height - 2*starty)/(2*ymax) + height/2)
	};
}



function adjustCanvasContextForRetina(inCanvas) {
	var context = inCanvas.getContext('2d');
	devicePixelRatio = window.devicePixelRatio || 1;

	inCanvas.width = inCanvas.width*devicePixelRatio;
	inCanvas.height = inCanvas.height*devicePixelRatio;
	context.scale(devicePixelRatio, devicePixelRatio);
}

function getMousePos(evt) {
	var rect = canvas.getBoundingClientRect();
	return {
		x: evt.clientX - rect.left,
		y: evt.clientY - rect.top
	};
}

function getGridLocation(mousePos) {
	return {
		x: Math.round(xmax*(mousePos.x - startx)/(width - 2*startx)),
		y: ymax - Math.round(ymax*(mousePos.y - starty)/(height - 2*starty))
	};
}

function getPixelLocation(gridPos) {
	return {
		x: Math.round(gridPos.x*(width - 2*startx)/xmax + startx),
		y: Math.round((ymax - gridPos.y)*(height - 2*starty)/ymax + starty)
	};
}


function getTriangleAtPoint(mousePos) {
	for (var i = 0; i < triangleList.length; i++) {
		if (isInsideTriangle(triangleList[i], mousePos)) {
			for (var j = 0; j < 3; j++) {
				if (Math.abs(triangleList[i][j].x - mousePos.x) <= 10 && Math.abs(triangleList[i][j].y - mousePos.y) <= 10) {
					return -1;
				}
			}
		
			return i;
		}
	}
	
	return -1;
}

function addTriangle(tr) {
	// ensure distinct vertices
	if (equalPoints(tr[0], tr[1]) || 
		equalPoints(tr[1], tr[2]) || 
		equalPoints(tr[0], tr[2])) {
		return;
	}
	
	// ensure nonempty interior
	if ((tr[0].x == tr[1].x && tr[1].x == tr[2].x) || 
		(tr[1].y - tr[0].y)/(tr[1].x - tr[0].x) == (tr[2].y - tr[0].y)/(tr[2].x - tr[0].x)) {
		return;
	}
	
	// ensure the points are added in lexicographic order
	// bubble sort!
	if (!lteFlippedPoints(tr[0], tr[1])) {
		var temp = tr[0];
		tr[0] = tr[1];
		tr[1] = temp;
	}
	
	if (!lteFlippedPoints(tr[1], tr[2])) {
		var temp = tr[1];
		tr[1] = tr[2];
		tr[2] = temp;
	}
	
	if (!lteFlippedPoints(tr[0], tr[1])) {
		var temp = tr[0];
		tr[0] = tr[1];
		tr[1] = temp;
	}
	
	// check for ugly overlap with existing triangles
	for (var i = 0; i < triangleList.length; i++) {
		if (!doTrianglesIntersectProperly(tr, triangleList[i])) {
			return;
		}
	}
	
	triangleList.push(tr);
	
	//outputCode();
}

function addTriangleWithoutChecks(tr) {	
	// ensure the points are added in lexicographic order
	// bubble sort!
	if (!lteFlippedPoints(tr[0], tr[1])) {
		var temp = tr[0];
		tr[0] = tr[1];
		tr[1] = temp;
	}
	
	if (!lteFlippedPoints(tr[1], tr[2])) {
		var temp = tr[1];
		tr[1] = tr[2];
		tr[2] = temp;
	}
	
	if (!lteFlippedPoints(tr[0], tr[1])) {
		var temp = tr[0];
		tr[0] = tr[1];
		tr[1] = temp;
	}
		
	triangleList.push(tr);
}

function deleteTriangle() {
	if (removeTriangle == -1) {
		return;
	}
	
	setSign(triangleList[removeTriangle][0], 1);
	setSign(triangleList[removeTriangle][1], 1);
	setSign(triangleList[removeTriangle][2], 1);
	
	for(var i = removeTriangle; i < triangleList.length-1; i++) {
		triangleList[i] = triangleList[i+1];
	}
	
	triangleList = triangleList.splice(0, triangleList.length-1);
	
	// outputCode();
}

function getSign(pixelPos) {
	var gridPos = getGridLocation(pixelPos);
	return signGrid[gridPos.x][gridPos.y];
}

function setSign(pixelPos, sign) {
	var gridPos = getGridLocation(pixelPos);
	signGrid[gridPos.x][gridPos.y] = sign;
}

function swapSign(pixelPos) {
	var gridPos = getGridLocation(pixelPos);
	signGrid[gridPos.x][gridPos.y] = 0 - signGrid[gridPos.x][gridPos.y];
	
	// outputCode();
}

function drawVertex(center, color) {
	var context = canvas.getContext('2d');
	
	context.fillStyle = color;
	
	context.beginPath();
	context.arc(center.x, center.y, 10, 0, 2*Math.PI);
	context.fill();
	
	if (getSign(center) == -1) {
		context.fillStyle = '#ffffff';
		
		context.beginPath();
		context.arc(center.x, center.y, 7, 0, 2*Math.PI);
		context.fill();
	}
}

function drawEdge(p1, p2, edgeColor) {
	var context = canvas.getContext('2d');
	
	context.lineWidth = 4;
	context.strokeStyle = edgeColor;
	
	context.beginPath();
	context.moveTo(p1.x, p1.y);
	context.lineTo(p2.x, p2.y);
	context.stroke();
}

function drawTriangle(t, edgeColor, fillColor) {
	var context = canvas.getContext('2d');
	
	p1 = t[0];
	p2 = t[1];
	p3 = t[2];
	
	// draw inside
	context.lineWidth = 1;
	context.fillStyle = fillColor;
	
	context.beginPath();
	context.moveTo(p1.x, p1.y);
	context.lineTo(p2.x, p2.y);
	context.lineTo(p3.x, p3.y);
	context.lineTo(p1.x, p1.y);
	context.fill();
	
	// draw edges
	drawEdge(p1, p2, edgeColor);
	drawEdge(p2, p3, edgeColor);
	drawEdge(p1, p3, edgeColor);
	
	// draw vertices
	drawVertex(p1, edgeColor);
	drawVertex(p2, edgeColor);
	drawVertex(p3, edgeColor);
}


// midpoint streched by factor 2 
function midpoint(p,q) {
	return {
		x: p.x + q.x,
		y: p.y + q.y
	};
}


function drawAxes() {
	var context = canvas.getContext('2d');
	
	context.lineWidth = 2;
	context.strokeStyle = '#000000';
	
	context.beginPath();
	
	context.moveTo(startx, 0);
	context.lineTo(startx, height);
	
	context.moveTo(0,     height - starty);
	context.lineTo(width, height - starty);
	
	for (var i = 0; i <= xmax; i++) {
		pixelLoc = getPixelLocation({x:i, y:0});
		context.moveTo(pixelLoc.x, pixelLoc.y - 5);
		context.lineTo(pixelLoc.x, pixelLoc.y + 5);
	};
	
	for (var i = 0; i <= ymax; i++) {
		pixelLoc = getPixelLocation({x:0, y:i});
		context.moveTo(pixelLoc.x - 5, pixelLoc.y);
		context.lineTo(pixelLoc.x + 5, pixelLoc.y);
	};
	
	context.stroke();
	
	context.lineWidth = 4;
	context.strokeStyle = '#000000';
	
	context.beginPath();
	
	for (var i = 0; i <= xmax; i += 5) {
		pixelLoc = getPixelLocation({x:i, y:0});
		context.moveTo(pixelLoc.x, pixelLoc.y - 8);
		context.lineTo(pixelLoc.x, pixelLoc.y + 8);
	};
	
	for (var i = 0; i <= ymax; i += 5) {
		pixelLoc = getPixelLocation({x:0, y:i});
		context.moveTo(pixelLoc.x - 8, pixelLoc.y);
		context.lineTo(pixelLoc.x + 8, pixelLoc.y);
	};
	
	context.stroke();
	
	// draw guides
	context.lineWidth = 0.5;
	context.strokeStyle = '#606060';
	
	context.beginPath();
	
	for (var i = 0; i <= xmax; i++) {
		pixelLoc = getPixelLocation({x:i, y:0});
		context.moveTo(pixelLoc.x, 0 + starty);
		context.lineTo(pixelLoc.x, pixelLoc.y);
	};
	
	for (var i = 0; i <= ymax; i++) {
		pixelLoc = getPixelLocation({x:0, y:i});
		context.moveTo(pixelLoc.x, pixelLoc.y);
		context.lineTo(width - startx, pixelLoc.y);
	};
	
	context.stroke();
}


function drawTriangles() {
	for (var i = 0; i < triangleList.length; i++) {
		drawTriangle(triangleList[i], '#000000', '#88ff88')
	}
}

function drawBuildTriangle() {
	if (activePoint == null) {
		// do nothing
	}
	else if (buildPosition == -1) {
		drawVertex(activePoint, '#888888');
	}
	else if (buildPosition == 0) {
		p1 = buildTriangle[0];
		p2 = activePoint;
		drawEdge(p1, p2, '#888888');
		drawVertex(p1, '#888888');
		drawVertex(p2, '#888888');
	}
	else {
		buildTriangle[2] = activePoint;
		drawTriangle(buildTriangle, '#888888', '#ccffcc');
	}
}

function drawDeleteTriangle() {
	drawTriangle(triangleList[removeTriangle], '#BBBBBB', '#ffdddd');
}

function exportTriangleList(List) {
	var IntegerList = new Array();
	for (var i=0; i < List.length; i++) {
		var tri = [];
		for (var j=0; j < 3; j++) {
			tri.push(getGridLocation(List[i][j]));
		}
		IntegerList.push(tri);
	}	
    outputArea.textContent = JSON.stringify(IntegerList);
}

function importTriangleList(List) {
	var PixelList = new Array();
	for (var i=0; i < List.length; i++) {
		var tri = [];
		for (var j=0; j < 3; j++) {
			tri.push(getPixelLocation(List[i][j]));
		}
		PixelList.push(tri);
	}
    return PixelList;
}



function getInput(inputId,defaultInput) {
	var inputField = document.getElementById(inputId);
	var input = parseInt(inputField.value);
	if (isNaN(input)) {
		input = defaultInput;
		inputField.value = defaultInput;
	}
	return input;
}





var canvas = document.getElementById('virocanvas');
var patchwork = document.getElementById('patchwork');

var width = canvas.width;
var height = canvas.height;
var pwwidth = patchwork.width;
var pwheight = patchwork.height;

adjustCanvasContextForRetina(canvas);
adjustCanvasContextForRetina(patchwork);

document.getElementById('width').value = width;
document.getElementById('height').value = height;
document.getElementById('pwwidth').value = pwwidth;
document.getElementById('pwheight').value = pwheight;

var startx = 10;
var starty = 10;

var xmax = parseInt(document.getElementById('xmax').value);
var ymax = parseInt(document.getElementById('ymax').value);

var honeycombSize = parseInt(document.getElementById('honeycombSize').value);

var outputArea = document.getElementById('outputArea');

var triangleList = new Array();
var redVertices = [];
var redEdges = [];

var initSubdivision = document.getElementById('honeycomb1');
triangleList = importTriangleList(JSON.parse(initSubdivision.textContent));
var projcurve = true;

var signGrid = new Array(xmax + 1);
for (var i = 0; i < signGrid.length; i++) {
	signGrid[i] = new Array(ymax + 1);
	for (var j = 0; j < signGrid[i].length; j++) {
		if (i%2 === 0 && j%2 === 0) {
			signGrid[i][j] = -1;
		} else {
			signGrid[i][j] = 1;
		}
	}
}

var activePoint = null;
var buildPosition = -1;
var buildTriangle = new Array();
buildTriangle.push({x:-5, y:-5});
buildTriangle.push({x:-5, y:-5});
buildTriangle.push({x:-5, y:-5});
var removeTriangle = -1;

canvas.width = width;
canvas.height = height;

var mousehoverButton = document.getElementById('mousehoverButton');

updateCanvas();
updatePatchwork();





// setup mouse listeners
canvas.addEventListener('mousedown', function(evt) {
	var mousePos = getMousePos(evt);
	var gridPos = getGridLocation(mousePos);
	var pixelPos = getPixelLocation(gridPos);
	
	// delete highlighted triangle
	if (buildPosition == -1) {
		removeTriangle = getTriangleAtPoint(mousePos);
		
		if (removeTriangle >= 0) {
			deleteTriangle();
			
			removeTriangle = -1;
			activePoint = pixelPos;
			updateCanvas();
			
			return false;
		}
	}
	
	// add click location to triangle
	buildPosition++;
	buildTriangle[buildPosition] = pixelPos;
	
	// need to change sign
	if (buildPosition == 1 && equalPoints(buildTriangle[0], buildTriangle[1])) {
		swapSign(pixelPos);
		
		buildPosition = -1;
		
		buildTriangle = new Array();
		buildTriangle.push({x:-5, y:-5});
		buildTriangle.push({x:-5, y:-5});
		buildTriangle.push({x:-5, y:-5});
	}
	
	// triangle is done
	if (buildPosition == 2) {
		addTriangle(buildTriangle);
		
		buildPosition = -1;
		
		buildTriangle = new Array();
		buildTriangle.push({x:-5, y:-5});
		buildTriangle.push({x:-5, y:-5});
		buildTriangle.push({x:-5, y:-5});
	}
	
	updateCanvas();
	updatePatchwork();	
	return false;
}, false);

canvas.addEventListener('mousemove', function(evt) {
	if (mousehoverButton.checked) {
		var mousePos = getMousePos(evt);
		var gridPos = getGridLocation(mousePos);
		var pixelPos = getPixelLocation(gridPos);
		var needsRedraw = false;
		
		if (buildPosition == -1) {
			newRemoveTriangle = getTriangleAtPoint(mousePos);
			
			if (newRemoveTriangle != removeTriangle) {
				removeTriangle = newRemoveTriangle;
				needsRedraw = true;
			}
		}
		
		if (removeTriangle == -1) {
			// update dragging location
			if (activePoint == null || !equalPoints(activePoint, pixelPos)) {
				activePoint = pixelPos;
				needsRedraw = true;
			}
		}
		
		if (needsRedraw) {
			updateCanvas();
		}
	}
}, false);

canvas.addEventListener('mouseout', function(evt) {
	activePoint = null;
	updateCanvas();
}, false);

// ensures ugly text selection does not happen
canvas.onselectstart = function () {
	return false;
}



document.getElementById('button1').addEventListener("click", function(evt) {
	var store = document.getElementById('honeycomb1');
	triangleList = importTriangleList(JSON.parse(store.textContent));
	updateCanvas();
	updatePatchwork();
}, false);

document.getElementById('button2').addEventListener("click", function(evt) {
	var store = document.getElementById('honeycomb2');
	triangleList = importTriangleList(JSON.parse(store.textContent));
	updateCanvas();
	updatePatchwork();
}, false);

document.getElementById('button3').addEventListener("click", function(evt) {
	var store = document.getElementById('honeycomb3');
	triangleList = importTriangleList(JSON.parse(store.textContent));
	updateCanvas();
	updatePatchwork();
}, false);

document.getElementById('button4').addEventListener("click", function(evt) {
	var store = document.getElementById('honeycomb4');
	triangleList = importTriangleList(JSON.parse(store.textContent));
	updateCanvas();
	updatePatchwork();
}, false);

document.getElementById('button5').addEventListener("click", function(evt) {
	var store = document.getElementById('honeycomb5');
	triangleList = importTriangleList(JSON.parse(store.textContent));
	updateCanvas();
	updatePatchwork();
}, false);

document.getElementById('button6').addEventListener("click", function(evt) {
	var store = document.getElementById('honeycomb6');
	triangleList = importTriangleList(JSON.parse(store.textContent));
	updateCanvas();
	updatePatchwork();
}, false);

document.getElementById('button7').addEventListener("click", function(evt) {
	var store = document.getElementById('Gsextic');
	triangleList = importTriangleList(JSON.parse(store.textContent));
	updateCanvas();
	updatePatchwork();
}, false);






document.getElementById('signbutton1').addEventListener("click", function(evt) {
	signGrid = new Array(xmax + 1);
	for (var i = 0; i < signGrid.length; i++) {
		signGrid[i] = new Array(ymax + 1);
		for (var j = 0; j < signGrid[i].length; j++) {
			signGrid[i][j] = 1;
		}
	}
	updateCanvas();
	updatePatchwork();
}, false);

// document.getElementById('signbutton2').addEventListener("click", function(evt) {
	// signGrid = new Array(xmax + 1);
	// for (var i = 0; i < signGrid.length; i++) {
		// signGrid[i] = new Array(ymax + 1);
		// for (var j = 0; j < signGrid[i].length; j++) {
			// signGrid[i][j] = Math.pow(-1,i+j);
		// }
	// }
	// updateCanvas();
// }, false);

document.getElementById('signbutton3').addEventListener("click", function(evt) {
	signGrid = new Array(xmax + 1);
	for (var i = 0; i < signGrid.length; i++) {
		signGrid[i] = new Array(ymax + 1);
		for (var j = 0; j < signGrid[i].length; j++) {
			if (i%2 === 0 && j%2 === 0) {
				signGrid[i][j] = -1;
			} else {
				signGrid[i][j] = 1;
			}
		}
	}
	updateCanvas();
	updatePatchwork();
}, false);

document.getElementById('signbutton4').addEventListener("click", function(evt) {
	signGrid = new Array(xmax + 1);
	for (var i = 0; i < signGrid.length; i++) {
		signGrid[i] = new Array(ymax + 1);
		for (var j = 0; j < signGrid[i].length; j++) {
			if (Math.random() < 0.5) {
				signGrid[i][j] = -1;
			} else {
				signGrid[i][j] = 1;
			}
		}
	}
	updateCanvas();
	updatePatchwork();
}, false);

document.getElementById('signbutton5').addEventListener("click", function(evt) {
	signGrid = new Array(xmax + 1);
	for (var i = 0; i < signGrid.length; i++) {
		signGrid[i] = new Array(ymax + 1);
		for (var j = 0; j < signGrid[i].length; j++) {
			if (Math.random() < 0.25) {
				signGrid[i][j] = -1;
			} else {
				signGrid[i][j] = 1;
			}
		}
	}
	updateCanvas();
	updatePatchwork();
}, false);

document.getElementById('signbutton6').addEventListener("click", function(evt) {
	// signGrid = new Array(xmax + 1);
	// for (var i = 0; i < signGrid.length; i++) {
		// signGrid[i] = new Array(ymax + 1);
		// for (var j = 0; j < signGrid[i].length; j++) {
			// signGrid[i][j] = 1;
		// }
	// }
	var integerTriangleList = transform(triangleList);
	var pwGraph = convertTriangleListToPatchworkGraph(integerTriangleList,signGrid);
	
	var xcoord = 0;
	for (var i = 0; i < pwGraph[0].length; i++) {
		if (pwGraph[0][i].x > xcoord) {xcoord = pwGraph[0][i].x}
	}
	xcoord += 1;
	xcoord = xcoord/2;
	
	var num = 0;
	while (num!=((xcoord-1)*(xcoord-2))/2+1) {	
		for (var i = 0; i < signGrid.length; i++) {
			signGrid[i] = new Array(ymax + 1);
			for (var j = 0; j < signGrid[i].length; j++) {
				if (Math.random() < 0.5) {
					signGrid[i][j] = -1;
				} else {
					signGrid[i][j] = 1;
				}
			}
		}
		pwGraph = convertTriangleListToPatchworkGraph(integerTriangleList,signGrid);
		var affineComponents = connectedComponents(pwGraph[1]);
		var projComponents = affineComponentsToProjComponents(pwGraph[0], affineComponents, xcoord/2);
		num = projComponents.length;
	}
	updateCanvas();
	updatePatchwork();
}, false);

document.getElementById('buildHoneycombButton').addEventListener("click", function(evt) {
	triangleList = new Array();
	honeycombSize = getInput("honeycombSize",honeycombSize);
	
	if (honeycombSize > Math.min(xmax,ymax)) {
		honeycombSize = Math.min(xmax,ymax);
		document.getElementById('honeycombSize').value = honeycombSize;
	}
	
	for (var i=0; i<honeycombSize; i++) {
		for (var j=0; j < honeycombSize - i; j++) {
			addTriangleWithoutChecks([{x:i,y:j},{x:i+1,y:j},{x:i,y:j+1}]);
			addTriangleWithoutChecks([{x:i+1,y:j+1},{x:i,y:j+1},{x:i+1,y:j}]);
		}
		triangleList.pop(); 
	}
	triangleList = importTriangleList(triangleList);
	updateCanvas();
	updatePatchwork();
}, false);

document.getElementById('toggleMoreOptions').addEventListener("click", function(evt) {
    var x = document.getElementById('moreOptions');
    if (x.style.display === 'none') {
        x.style.display = 'block';
    } else {
        x.style.display = 'none';
    }
	window.scrollTo(0,document.body.scrollHeight);
}, false);

document.getElementById('updateButton').addEventListener("click", function(evt) {
	var xmaxOld = xmax;
	var ymaxOld = ymax;
	xmax = getInput('xmax',xmax);
	ymax = getInput('ymax',ymax);
	var gridChanged = (xmax != xmaxOld || ymax != ymaxOld);

	var IntegerList = new Array();
	if (gridChanged) {
		signGrid = new Array(xmax + 1);
		for (var i = 0; i < signGrid.length; i++) {
			signGrid[i] = new Array(ymax + 1);
			for (var j = 0; j < signGrid[i].length; j++) {
				if (i%2 === 0 && j%2 === 0) {
					signGrid[i][j] = -1;
				} else {
					signGrid[i][j] = 1;
				}
			}
		}
	} else {
		for (var i=0; i < triangleList.length; i++) {
			var tri = [];
			for (var j=0; j < 3; j++) {
				tri.push(getGridLocation(triangleList[i][j]));
			}
			IntegerList.push(tri);
		}		
	}


	var widthOld = width;
	var heightOld = height;
	var pwwidthOld = pwwidth;
	var pwheightOld = pwheight;

	width = getInput('width',width);
	height = getInput('height',height);
	pwwidth = getInput('pwwidth',pwwidth);
	pwheight = getInput('pwheight',pwheight);

	var canvasChanged = (width != widthOld || height != heightOld);
	var patchworkChanged = (pwwidth != pwwidthOld || pwheight != pwheightOld);

	if (canvasChanged || gridChanged) {
		canvas.width = width;
		canvas.height = height;
		adjustCanvasContextForRetina(canvas);

		triangleList = importTriangleList(JSON.parse(initSubdivision.textContent));
		
		activePoint = null;

		buildPosition = -1;
		buildTriangle = new Array();
		buildTriangle.push({x:-5, y:-5});
		buildTriangle.push({x:-5, y:-5});
		buildTriangle.push({x:-5, y:-5});

		removeTriangle = -1;
		updateCanvas();
	}

	if (canvasChanged && !gridChanged) {
		triangleList = importTriangleList(IntegerList);
	}

	if (patchworkChanged) {
		patchwork.width = pwwidth;
		patchwork.height = pwheight;
		adjustCanvasContextForRetina(patchwork);
		updatePatchwork();
	}

}, false);

document.getElementById('buildFloorsubdivisionButton').addEventListener("click", function(evt) {
	triangleList = new Array();
	floorSize = getInput("floorSize",floorSize);
	
	if (floorSize > Math.min(xmax,ymax)) {
		floorSize = Math.min(xmax,ymax);
		document.getElementById('floorSize').value = floorSize;
	}
	
	for (var j=0; j<floorSize; j++) {
		for (var i=0; i < floorSize - j; i++) {
			addTriangleWithoutChecks([{x:i,y:j},{x:i+1,y:j},{x:0,y:j+1}]);};
		}
	for (var j=0; j<floorSize; j++) {
		for (var i=0; i < floorSize - j; i++) {
			addTriangleWithoutChecks([{x:i,y:j+1},{x:i+1,y:j+1},{x:floorSize-j,y:j}]);
		}
		triangleList.pop(); 
	}
	triangleList = importTriangleList(triangleList);
	updateCanvas();
	updatePatchwork();
}, false);



