/**
 * Format Permissions
 *
 * @param {Array} permissions Array of Permissions
 *
 * @returns {Object} Formatted Permissions
 */
module.exports.formatPermissions = (permissions) => {
	const list = [];
	for (let ele of permissions) {
		// Split the hierarchy path
		let perAry = ele.hierarchyPath.split("/");
		// Remove empty permissions
		perAry = perAry.filter(e => e != "");
		// Add the data to the permission object
		list.push({
			name: ele.displayName ? ele.displayName : ele.name,
			applicationHierarchyId: ele.applicationHierarchyId,
			hierarchyPath: perAry,
			keyValue: ele.keyValue,
			apiUrl: ele.apiUrl,
			apiMethod: ele.apiMethod,
			routeUrl: ele.routeUrl,
			showSideBar: ele.showSideBar,
			isActive: ele.isActive || null,
			"fa-icon": ele["fa-icon"],
			filter: ele.filter ? JSON.parse(ele.filter)["filter"]: null,
			others: ele.others ? JSON.parse(ele.others) : null,
			orientation: ele.orientation,
			child: []
		});
	}
	// Format the permissions
	const data = permissionFormaterWorker(list);
	return data;
};

/**
 * Permission Manager
 *
 * @param {Array} polist Formatted Array of Permission
 * @param {Number} lvl Level = 0
 *
 * @returns {Object} Permission's Tree
 */
const permissionFormaterWorker = (polist, lvl = 1) => {
	// Variable polist will be same as the permissions fetched from the database
	// Except the two differences:
	// 1. Only limited data would be there in the permission object
	// 2. Hierarchy path would be in array format as from string i.e. /1/1/ to ['1', '1']
	// lvl = 1 means the permissions would be formatted after Back Office - Operations
	const itrList = [];
	const nxtr = {};
	// Iterate through the permissions list
	for (let index = 0; index < polist.length; index++) {
		const item = polist[index];
		// If hierarchy path is after or equal to Back Office - Operations then add
		if (item.hierarchyPath.length >= (lvl + 1)) {
			// Create a new array for child array
			nxtr[item.hierarchyPath[lvl]] = [];
		}
	}
	// Iterating through the current level of permission (hierarchy path > level + 1 then go to next iteration)
	for (let index = 0; index < polist.length; index++) {
		const item = polist[index];
		if (item.hierarchyPath.length >= lvl + 1) {
			// Forming list for next level
			nxtr[item.hierarchyPath[lvl]].push(item);
		}
		if (item.hierarchyPath.length == lvl + 1) {
			// Forming list for current level
			itrList.push(item);
		}
	}
	// Generate final children of a single hierarchy
	const core = [];
	for (const key in nxtr) {
		for (let index = 0; index < itrList.length; index++) {
			const element = itrList[index];
			// Checking for boundary condition whether current level has next level or not
			if ((element.hierarchyPath[lvl] == key)) {
				// Recurssively call permissions
				const resp = permissionFormaterWorker(nxtr[key], lvl + 1);
				// Assigning child to the current level
				element.child = resp;
				core.push(element);
			}
		}
	}
	return core;
};

/**
 * Format All Permissions
 *
 * @param {Array} permissions Array of Permissions
 * @param {Array} applicationHierarchyIDs Array of applicationHierarchyIDs
 *
 * @returns {Object} Formatted Permissions
 */
module.exports.formatAllPermissions = (permissions, applicationHierarchyIDs) => {
	const list = [];
	for (let ele of permissions) {
		// Split the hierarchy path
		let perAry = ele.hierarchyPath.split("/");
		// Remove empty permissions
		perAry = perAry.filter(e => e != "");
		// Identify whether the access is true/false
		const access = !applicationHierarchyIDs.includes(ele.applicationHierarchyId);
		// Add the data to the permission object
		list.push({
			access,
			name: ele.name,
			applicationHierarchyId: ele.applicationHierarchyId,
			hierarchyPath: perAry,
			keyValue: ele.keyValue,
			apiUrl: ele.apiUrl,
			apiMethod: ele.apiMethod,
			routeUrl: ele.routeUrl,
			showSideBar: ele.showSideBar,
			"fa-icon": ele["fa-icon"],
			filter: ele.filter ? JSON.parse(ele.filter)["filter"]: null,
			others: ele.others ? JSON.parse(ele.others) : null,
			orientation: ele.orientation,
			child: []
		});
	}
	// Format the permissions
	const data = fullPermissionFormaterWorker(list);
	return data;
};


/**
 * Format Permissions
 *
 * @param {Array} permissions Array of Permissions
 *
 * @returns {Object} Formatted Permissions
 */
module.exports.formatPermissionsForAllHierarchies = (permissions) => {
	const list = [];
	for (let ele of permissions) {
		// Split the hierarchy path
		let perAry = ele.hierarchyPath.split("/");
		// Remove empty permissions
		perAry = perAry.filter(e => e != "");
		// Add the data to the permission object
		list.push({
			name: ele.name,
			applicationHierarchyId: ele.applicationHierarchyId,
			hierarchyPath: perAry,
			keyValue: ele.keyValue,
			apiUrl: ele.apiUrl,
			apiMethod: ele.apiMethod,
			routeUrl: ele.routeUrl,
			showSideBar: ele.showSideBar,
			isActive: ele.isActive || null,
			"fa-icon": ele["fa-icon"],
			filter: ele.filter ? JSON.parse(ele.filter)["filter"]: null,
			others: ele.others ? JSON.parse(ele.others) : null,
			orientation: ele.orientation,
			child: []
		});
	}
	// Format the permissions
	const data = fullPermissionFormaterWorker(list);
	return data;
};

/**
 * Permission Manager
 *
 * @param {Array} polist Formatted Array of Permission
 * @param {Number} lvl Level = 0
 *
 * @returns {Object} Permission's Tree
 */
const fullPermissionFormaterWorker = (polist, lvl = 0) => {
	// Variable polist will be same as the permissions fetched from the database
	// Except the two differences:
	// 1. Only limited data would be there in the permission object
	// 2. Hierarchy path would be in array format as from string i.e. /1/1/ to ['1', '1']
	// lvl = 0 means the permissions would be formatted from Back Office - Operations
	const itrList = [];
	const nxtr = {};
	// Iterate through the permissions list
	for (let index = 0; index < polist.length; index++) {
		const item = polist[index];
		// If hierarchy path is after or equal to Back Office - Operations then add
		if (item.hierarchyPath.length >= (lvl + 1)) {
			// Create a new array for child array
			nxtr[item.hierarchyPath[lvl]] = [];
		}
	}
	// Iterating through the current level of permission (hierarchy path > level + 1 then go to next iteration)
	for (let index = 0; index < polist.length; index++) {
		const item = polist[index];
		if (item.hierarchyPath.length >= lvl + 1) {
			// Forming list for next level
			nxtr[item.hierarchyPath[lvl]].push(item);
		}
		if (item.hierarchyPath.length == lvl + 1) {
			// Forming list for current level
			itrList.push(item);
		}
	}
	// Generate final children of a single hierarchy
	const core = [];
	for (const key in nxtr) {
		for (let index = 0; index < itrList.length; index++) {
			const element = itrList[index];
			// Checking for boundary condition whether current level has next level or not
			if ((element.hierarchyPath[lvl] == key)) {
				// Recurssively call permissions
				const resp = permissionFormaterWorker(nxtr[key], lvl + 1);
				// Assigning child to the current level
				element.child = resp;
				core.push(element);
			}
		}
	}
	return core;
};
