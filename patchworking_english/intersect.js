// modified from original source
// https://github.com/pgkelley4/line-segments-intersect/blob/master/js/line-segments-intersect.js

/**
 * @author Peter Kelley
 * @author pgkelley4@gmail.com
 */


function doTrianglesIntersectProperly(t1, t2) {
	// check if there are 4 distinct points
	if (equalTriangles(t1, t2)) {
		return false;
	}
	
	// check if each vertex of t1 lies in the interior of a positive dimensional face
	return checkLineSegments(t1[0], t1[1], t2[0], t2[1]) && checkLineSegments(t1[1], t1[2], t2[0], t2[1]) && checkLineSegments(t1[0], t1[2], t2[0], t2[1]) && 
			checkLineSegments(t1[0], t1[1], t2[1], t2[2]) && checkLineSegments(t1[1], t1[2], t2[1], t2[2]) && checkLineSegments(t1[0], t1[2], t2[1], t2[2]) && 
			checkLineSegments(t1[0], t1[1], t2[0], t2[2]) && checkLineSegments(t1[1], t1[2], t2[0], t2[2]) && checkLineSegments(t1[0], t1[2], t2[0], t2[2]) && 
			!isInsideTriangle(t1, t2[0]) && !isInsideTriangle(t1, t2[1]) && !isInsideTriangle(t1, t2[2]) && 
			!isInsideTriangle(t2, t1[0]) && !isInsideTriangle(t2, t1[1]) && !isInsideTriangle(t2, t1[2]);
}

function checkLineSegments(p, p2, q, q2) {
	return (equalPoints(p, q) && equalPoints(p2, q2)) || 
			(equalPoints(p, q2) && equalPoints(p2, q)) || 
			!doLineSegmentsIntersectAsNonChain(p, p2, q, q2);
}

// checks if p lies in the interior of t
function isInsideTriangle(t, p) {
	return areOnSameSideOfLine(t[0], t[1], t[2], p) && 
			areOnSameSideOfLine(t[1], t[2], t[0], p) && 
			areOnSameSideOfLine(t[0], t[2], t[1], p);
}

function areOnSameSideOfLine(l1, l2, p, p2) {
	// line is vertical
	if (l1.x == l2.x) {
		return (p.x != l1.x) && (p2.x != l1.x) && 
				((p.x - l1.x < 0) == (p2.x - l1.x < 0));
	}
	
	var m = (l2.y - l1.y)/(l2.x - l1.x);
	var b = l2.y - m*l2.x;
	
	return (m*p.x + b != p.y) && (m*p2.x + b != p2.y) && 
			((m*p.x + b < p.y) == (m*p2.x + b < p2.y));
}

function equalTriangles(t1, t2) {
	return equalPoints(t1[0], t2[0]) && equalPoints(t1[1], t2[1]) && equalPoints(t1[2], t2[2]);
}

function doLineSegmentsIntersectAsNonChain(p, p2, q, q2) {
	var r = subtractPoints(p2, p);
	var s = subtractPoints(q2, q);

	var uNumerator = crossProduct(subtractPoints(q, p), r);
	var denominator = crossProduct(r, s);

	// They are colinear
	if (uNumerator == 0 && denominator == 0) {
		// Do they touch? (Are any of the points equal?)
		if (equalPoints(p, q) || equalPoints(p, q2) || equalPoints(p2, q) || equalPoints(p2, q2)) {
			return (equalPoints(p, q)    && (ltePoints(p2,p) != ltePoints(q,q2))) || 
					(equalPoints(p, q2)  && (ltePoints(p2,p) != ltePoints(q2,q))) || 
					(equalPoints(p2, q)  && (ltePoints(p,p2) != ltePoints(q,q2))) || 
					(equalPoints(p2, q2) && (ltePoints(p,p2) != ltePoints(q2,q)));
		}
		
		// Do they overlap? (Are all the point differences in either direction the same sign)
		// Using != as exclusive or
		return ((q.x - p.x < 0) != (q.x - p2.x < 0) != (q2.x - p.x < 0) != (q2.x - p2.x < 0)) || 
				((q.y - p.y < 0) != (q.y - p2.y < 0) != (q2.y - p.y < 0) != (q2.y - p2.y < 0));
	}

	// lines are parallel and non-intersecting
	if (denominator == 0) {
		return false;
	}

	var u = uNumerator / denominator;
	var t = crossProduct(subtractPoints(q, p), s) / denominator;

	return ((t >= 0) && (t <= 1) && (u >= 0) && (u <= 1)) && 
			((t > 0) ? 1 : 0) + ((t < 1) ? 1 : 0) + ((u > 0) ? 1 : 0) + ((u < 1) ? 1 : 0) > 2;
}

/**
 * Calculate the cross product of the two points.
 * 
 * @param {Object} point1 point object with x and y coordinates
 * @param {Object} point2 point object with x and y coordinates
 * 
 * @return the cross product result as a float
 */
function crossProduct(point1, point2) {
	return point1.x * point2.y - point1.y * point2.x;
}

/**
 * Subtract the second point from the first.
 * 
 * @param {Object} point1 point object with x and y coordinates
 * @param {Object} point2 point object with x and y coordinates
 * 
 * @return the subtraction result as a point object
 */ 
function subtractPoints(point1, point2) {
	var result = {};
	result.x = point1.x - point2.x;
	result.y = point1.y - point2.y;

	return result;
}

/**
 * See if the points are equal.
 *
 * @param {Object} point1 point object with x and y coordinates
 * @param {Object} point2 point object with x and y coordinates
 *
 * @return if the points are equal
 */
function equalPoints(point1, point2) {
	return (point1.x == point2.x) && (point1.y == point2.y);
}

/**
 * See if the points are lexicographically ordered.
 *
 * @param {Object} point1 point object with x and y coordinates
 * @param {Object} point2 point object with x and y coordinates
 *
 * @return if the point1 <= point2 under the lexicographic order
 */
function ltePoints(point1, point2) {
	return ((point1.x < point2.x) || (point1.x == point2.x && point1.y <= point2.y));
}

/**
 * See if the points are lexicographically ordered with flipped y direction.
 *
 * @param {Object} point1 point object with x and y coordinates
 * @param {Object} point2 point object with x and y coordinates
 *
 * @return if the point1 <= point2 under the lexicographic order with flipped y direction
 */
function lteFlippedPoints(point1, point2) {
	return ((point1.x < point2.x) || (point1.x == point2.x && point1.y >= point2.y));
}




